document.querySelector('#theme-dot2').addEventListener('click', () => {
  const body = document.body;
  body.dataset.theme = body.dataset.theme === 'light' ? 'dark' : 'light';
});
document.querySelector('#headerExtras').addEventListener('click', () => {
  document.querySelector('.cp-panel')?.showModal();
});
