document.querySelector('#enter').addEventListener('click', () => {
  if (!window.funAdmission.enter()) document.querySelector('#gate-status').textContent = 'Allow session storage in your browser to enter.';
});
document.querySelector('#leave').addEventListener('click', () => {
  window.location.replace('https://www.bbc.co.uk/weather');
});
