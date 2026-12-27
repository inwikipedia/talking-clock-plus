const params = new URLSearchParams(location.search);
const screen = params.get('screen') || 'popup-active';
document.body.dataset.screen = screen;
const app = document.getElementById('app');
if (TEMPLATES[screen]) app.innerHTML = TEMPLATES[screen]();
else app.textContent = 'Unknown screen: ' + screen;
