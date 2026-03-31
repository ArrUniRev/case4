const authForm = document.getElementById("authForm");
const registerBtn = document.getElementById("registerBtn");
const authMessage = document.getElementById("authMessage");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function showMessage(text, isError = true) {
  authMessage.textContent = text;
  authMessage.style.color = isError ? "#a14c4c" : "#46603e";
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    showMessage("Заполни логин и пароль");
    return;
  }

  const users = getUsers();
  const user = users.find(
    (item) => item.username === username && item.password === password
  );

  if (!user) {
    showMessage("Неверный логин или пароль");
    return;
  }

  localStorage.setItem("currentUser", username);
  showMessage("Вход выполнен", false);

  setTimeout(() => {
    window.location.href = "index.html";
  }, 500);
});

registerBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    showMessage("Сначала введи логин и пароль");
    return;
  }

  const users = getUsers();
  const existingUser = users.find((item) => item.username === username);

  if (existingUser) {
    showMessage("Такой пользователь уже существует");
    return;
  }

  users.push({ username, password });
  saveUsers(users);
  showMessage("Аккаунт создан. Теперь можно войти.", false);
});