/**
 * Accessible custom select with search/filter.
 * Syncs value with a hidden native <select>.
 */
export class CustomSelect {
  constructor(container, nativeSelect) {
    this.container = container;
    this.nativeSelect = nativeSelect;
    this.isOpen = false;
    this.activeIndex = -1;
    this.filteredOptions = [];

    this.placeholder =
      container.dataset.placeholder ||
      nativeSelect.options[0]?.textContent ||
      'Выберите значение';

    this.build();
    this.bindEvents();
    this.syncFromNative();
  }

  build() {
    this.container.innerHTML = '';
    this.container.classList.add('custom-select');

    this.trigger = document.createElement('button');
    this.trigger.type = 'button';
    this.trigger.className = 'custom-select__trigger';
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-labelledby', this.nativeSelect.id + '-label');

    this.valueEl = document.createElement('span');
    this.valueEl.className = 'custom-select__value';
    this.valueEl.textContent = this.placeholder;

    this.arrow = document.createElement('span');
    this.arrow.className = 'custom-select__arrow';
    this.arrow.setAttribute('aria-hidden', 'true');

    this.trigger.append(this.valueEl, this.arrow);

    this.dropdown = document.createElement('div');
    this.dropdown.className = 'custom-select__dropdown';
    this.dropdown.hidden = true;

    this.searchWrap = document.createElement('div');
    this.searchWrap.className = 'custom-select__search-wrap';

    this.searchInput = document.createElement('input');
    this.searchInput.type = 'search';
    this.searchInput.className = 'custom-select__search';
    this.searchInput.placeholder = 'Поиск...';
    this.searchInput.setAttribute('aria-label', 'Поиск по списку');
    this.searchInput.autocomplete = 'off';

    this.searchWrap.appendChild(this.searchInput);

    this.list = document.createElement('ul');
    this.list.className = 'custom-select__list';
    this.list.setAttribute('role', 'listbox');
    this.list.id = this.nativeSelect.id + '-listbox';

    this.emptyMsg = document.createElement('p');
    this.emptyMsg.className = 'custom-select__empty';
    this.emptyMsg.textContent = 'Ничего не найдено';
    this.emptyMsg.hidden = true;

    this.dropdown.append(this.searchWrap, this.list, this.emptyMsg);
    this.container.append(this.trigger, this.dropdown);

    this.trigger.setAttribute('aria-controls', this.list.id);
    this.renderOptions();
  }

  getOptions() {
    return Array.from(this.nativeSelect.options).filter((opt) => opt.value !== '');
  }

  renderOptions(filter = '') {
    const query = filter.trim().toLowerCase();
    this.list.innerHTML = '';

    this.filteredOptions = this.getOptions().filter((opt) =>
      opt.textContent.toLowerCase().includes(query)
    );

    this.filteredOptions.forEach((opt, index) => {
      const item = document.createElement('li');
      item.className = 'custom-select__option';
      item.setAttribute('role', 'option');
      item.dataset.value = opt.value;
      item.textContent = opt.textContent;

      if (opt.value === this.nativeSelect.value) {
        item.classList.add('custom-select__option--selected');
        item.setAttribute('aria-selected', 'true');
        this.activeIndex = index;
      } else {
        item.setAttribute('aria-selected', 'false');
      }

      item.addEventListener('click', () => this.selectOption(opt.value));
      this.list.appendChild(item);
    });

    this.emptyMsg.hidden = this.filteredOptions.length > 0;
    this.list.hidden = this.filteredOptions.length === 0;
  }

  bindEvents() {
    this.trigger.addEventListener('click', () => this.toggle());

    this.searchInput.addEventListener('input', () => {
      this.activeIndex = -1;
      this.renderOptions(this.searchInput.value);
    });

    this.searchInput.addEventListener('keydown', (e) => this.onSearchKeydown(e));

    this.trigger.addEventListener('keydown', (e) => this.onTriggerKeydown(e));

    document.addEventListener('click', (e) => {
      if (!this.container.contains(e.target)) {
        this.close();
      }
    });

    this.nativeSelect.addEventListener('change', () => this.syncFromNative());
  }

  onTriggerKeydown(e) {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.open();
        break;
      case 'Escape':
        this.close();
        break;
      default:
        break;
    }
  }

  onSearchKeydown(e) {
    const items = this.getOptionElements();

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + 1, items.length - 1);
        this.highlightOption(items);
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - 1, 0);
        this.highlightOption(items);
        break;
      case 'Enter':
        e.preventDefault();
        if (this.activeIndex >= 0 && items[this.activeIndex]) {
          this.selectOption(items[this.activeIndex].dataset.value);
        }
        break;
      case 'Escape':
        e.preventDefault();
        this.close();
        this.trigger.focus();
        break;
      case 'Tab':
        this.close();
        break;
      default:
        break;
    }
  }

  getOptionElements() {
    return Array.from(this.list.querySelectorAll('.custom-select__option'));
  }

  highlightOption(items) {
    items.forEach((item, i) => {
      item.classList.toggle('custom-select__option--active', i === this.activeIndex);
      if (i === this.activeIndex) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    this.container.classList.add('custom-select--open');
    this.dropdown.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.searchInput.value = '';
    this.renderOptions();
    this.searchInput.focus();
  }

  close() {
    this.isOpen = false;
    this.container.classList.remove('custom-select--open');
    this.dropdown.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.activeIndex = -1;
  }

  selectOption(value) {
    this.nativeSelect.value = value;
    this.nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    this.syncFromNative();
    this.close();
    this.trigger.focus();
  }

  syncFromNative() {
    const selected = this.nativeSelect.selectedOptions[0];

    if (selected && selected.value) {
      this.valueEl.textContent = selected.textContent;
      this.valueEl.classList.remove('custom-select__value--placeholder');
      this.container.classList.add('custom-select--filled');
    } else {
      this.valueEl.textContent = this.placeholder;
      this.valueEl.classList.add('custom-select__value--placeholder');
      this.container.classList.remove('custom-select--filled');
    }

    this.renderOptions(this.searchInput?.value || '');
  }
}
