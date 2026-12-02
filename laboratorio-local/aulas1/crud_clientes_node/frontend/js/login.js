document.getElementById('loginForm').addEventListener('submit', event => {
  event.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  if (username === 'admin' && password === 'admin') {
    window.location.href = '/pages/menuPrincipal.html';
  } else {
    document.getElementById('loginError').hidden = false;
  }
});
