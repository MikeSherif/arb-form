import { CustomSelect } from './custom-select.js';

const form = document.getElementById('arb-form');
const themeButtons = document.querySelectorAll('.theme-switcher__btn');
const fileInput = document.getElementById('documents');
const fileNameOutput = document.getElementById('file-name');
const nativeSelect = document.getElementById('application-type');
const selectContainer = document.querySelector('[data-select-id="application-type"]');

new CustomSelect(selectContainer, nativeSelect);

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const theme = btn.dataset.theme;

    themeButtons.forEach((b) => {
      b.classList.toggle('theme-switcher__btn--active', b === btn);
    });

    form.classList.remove('arb-form--v1', 'arb-form--v2');
    form.classList.add(`arb-form--${theme}`);

    document.body.classList.remove('page--v1', 'page--v2');
    document.body.classList.add(`page--${theme}`);

    document.querySelector('meta[name="theme-color"]').content =
      theme === 'v2' ? '#2b3888' : '#ebebeb';
  });
});

fileInput.addEventListener('change', () => {
  const files = Array.from(fileInput.files);

  if (!files.length) {
    fileNameOutput.textContent = '';
    return;
  }

  if (files.length === 1) {
    fileNameOutput.textContent = files[0].name;
    return;
  }

  fileNameOutput.textContent = `Выбрано файлов: ${files.length}`;
});

form.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  alert('Форма успешно заполнена. Отправка будет реализована на стороне сервера.');
});
