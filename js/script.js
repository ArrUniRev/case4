const booksContainer = document.getElementById("booksContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const emptyMessage = document.getElementById("emptyMessage");

const currentUserDisplay = document.getElementById("currentUserDisplay");
const loginLink = document.getElementById("loginLink");
const logoutBtn = document.getElementById("logoutBtn");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const addBookBtn = document.getElementById("addBookBtn");

const bookModal = document.getElementById("bookModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalTitle = document.getElementById("modalTitle");
const bookForm = document.getElementById("bookForm");

const bookIdInput = document.getElementById("bookId");
const bookTitleInput = document.getElementById("bookTitle");
const bookAuthorInput = document.getElementById("bookAuthor");
const bookYearInput = document.getElementById("bookYear");
const bookCategoryInput = document.getElementById("bookCategory");
const bookImageInput = document.getElementById("bookImage");
const bookDescInput = document.getElementById("bookDesc");
const bookPriceInput = document.getElementById("bookPrice");
const bookRentPriceInput = document.getElementById("bookRentPrice");
const bookSaleAvailableInput = document.getElementById("bookSaleAvailable");
const bookRentAvailableInput = document.getElementById("bookRentAvailable");

function getBooks() {
  const savedBooks = localStorage.getItem("books");
  return savedBooks ? JSON.parse(savedBooks) : defaultBooks;
}

function saveBooks(booksToSave) {
  localStorage.setItem("books", JSON.stringify(booksToSave));
}

let books = getBooks();

function getCurrentUser() {
  return localStorage.getItem("currentUser");
}

function isAdmin() {
  return localStorage.getItem("isAdmin") === "true";
}

function getUserStorageKey(prefix) {
  const currentUser = getCurrentUser();
  return currentUser ? `${prefix}_${currentUser}` : null;
}

function getFavorites() {
  const key = getUserStorageKey("favorites");
  return key ? JSON.parse(localStorage.getItem(key)) || [] : [];
}

function saveFavorites(favorites) {
  const key = getUserStorageKey("favorites");
  if (key) {
    localStorage.setItem(key, JSON.stringify(favorites));
  }
}

function getPurchases() {
  const key = getUserStorageKey("purchases");
  return key ? JSON.parse(localStorage.getItem(key)) || [] : [];
}

function savePurchases(purchases) {
  const key = getUserStorageKey("purchases");
  if (key) {
    localStorage.setItem(key, JSON.stringify(purchases));
  }
}

function getRentals() {
  const key = getUserStorageKey("rentals");
  return key ? JSON.parse(localStorage.getItem(key)) || [] : [];
}

function saveRentals(rentals) {
  const key = getUserStorageKey("rentals");
  if (key) {
    localStorage.setItem(key, JSON.stringify(rentals));
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("ru-RU");
}

function isBookFavorite(bookId) {
  return getFavorites().includes(bookId);
}

function isBookPurchased(bookId) {
  return getPurchases().some(item => item.bookId === bookId);
}

function getBookRental(bookId) {
  return getRentals().find(item => item.bookId === bookId);
}

function toggleFavorite(bookId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Войдите в аккаунт, чтобы добавлять книги в избранное.");
    return;
  }

  let favorites = getFavorites();

  if (favorites.includes(bookId)) {
    favorites = favorites.filter(id => id !== bookId);
  } else {
    favorites.push(bookId);
  }

  saveFavorites(favorites);
  filterBooks();
}

function buyBook(bookId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Войдите в аккаунт, чтобы купить книгу.");
    return;
  }

  const purchases = getPurchases();
  if (purchases.some(item => item.bookId === bookId)) {
    alert("Эта книга уже куплена.");
    return;
  }

  purchases.push({
    bookId,
    purchaseDate: new Date().toISOString()
  });

  savePurchases(purchases);
  alert("Книга успешно куплена.");
  filterBooks();
}

function rentBook(bookId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    alert("Войдите в аккаунт, чтобы арендовать книгу.");
    return;
  }

  const purchases = getPurchases();
  if (purchases.some(item => item.bookId === bookId)) {
    alert("Эта книга уже куплена. Аренда не нужна.");
    return;
  }

  const rentals = getRentals();
  if (rentals.some(item => item.bookId === bookId)) {
    alert("Эта книга уже арендована.");
    return;
  }

  const input = prompt("На сколько дней арендовать книгу? Введите 14, 30 или 90");

  if (input === null) {
    return;
  }

  const days = Number(input);

  if (![14, 30, 90].includes(days)) {
    alert("Можно выбрать только 14, 30 или 90 дней.");
    return;
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(startDate.getDate() + days);

  rentals.push({
    bookId,
    days,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString()
  });

  saveRentals(rentals);
  alert(`Книга арендована на ${days} дней.`);
  filterBooks();
}

function updateHeaderUI() {
  const currentUser = getCurrentUser();

  if (currentUser) {
    currentUserDisplay.style.display = "inline-flex";
    currentUserDisplay.textContent = `Привет, ${currentUser}`;
    loginLink.style.display = "none";
    logoutBtn.style.display = "inline-flex";
  } else {
    currentUserDisplay.style.display = "none";
    loginLink.style.display = "inline-flex";
    logoutBtn.style.display = "none";
  }

  if (isAdmin()) {
    addBookBtn.style.display = "inline-flex";
    adminLoginBtn.textContent = "Админ ✓";
  } else {
    addBookBtn.style.display = "none";
    adminLoginBtn.textContent = "Админ";
  }
}

function openModal(mode = "add", book = null) {
  bookModal.style.display = "flex";

  if (mode === "edit" && book) {
    modalTitle.textContent = "Редактировать книгу";
    bookIdInput.value = book.id;
    bookTitleInput.value = book.title;
    bookAuthorInput.value = book.author;
    bookYearInput.value = book.year;
    bookCategoryInput.value = book.category;
    bookImageInput.value = book.img;
    bookDescInput.value = book.desc;
    bookPriceInput.value = book.price;
    bookRentPriceInput.value = book.rentPricePerDay;
    bookSaleAvailableInput.checked = book.availableForSale;
    bookRentAvailableInput.checked = book.availableForRent;
  } else {
    modalTitle.textContent = "Добавить книгу";
    bookForm.reset();
    bookIdInput.value = "";
    bookSaleAvailableInput.checked = true;
    bookRentAvailableInput.checked = true;
  }
}

function closeModal() {
  bookModal.style.display = "none";
}

function deleteBook(bookId) {
  if (!isAdmin()) return;

  const confirmed = confirm("Удалить эту книгу?");
  if (!confirmed) return;

  books = books.filter(book => book.id !== bookId);
  saveBooks(books);
  filterBooks();
}

function renderBooks(list) {
  booksContainer.innerHTML = "";

  if (list.length === 0) {
    emptyMessage.style.display = "block";
    return;
  }

  emptyMessage.style.display = "none";

  list.forEach(book => {
    const favorite = isBookFavorite(book.id);
    const purchased = isBookPurchased(book.id);
    const rental = getBookRental(book.id);
    const currentUser = getCurrentUser();
    const adminMode = isAdmin();

    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="card-cover">
        <img src="${book.img}" alt="${book.title}">
      </div>

      <div class="info">
        <div class="title">${book.title}</div>
        <div class="meta">${book.author} • ${book.year}</div>
        <div class="category">${book.category}</div>
        <div class="desc">${book.desc}</div>
        <div class="book-prices">
          <div class="book-price">Покупка: ${book.price} ₽</div>
          <div class="book-price">Аренда: ${book.rentPricePerDay} ₽ / день</div>
        </div>

        ${purchased ? `<div class="book-status purchased-status">Куплено</div>` : ""}
        ${rental ? `<div class="book-status rented-status">Арендовано до ${formatDate(rental.endDate)}</div>` : ""}

        <div class="card-actions">
          <button class="favorite-btn ${favorite ? "active" : ""}" data-id="${book.id}">
            ${favorite ? "♥" : "♡"}
          </button>

          <button class="rent-btn" data-id="${book.id}" ${purchased || rental || !book.availableForRent ? "disabled" : ""}>
            Арендовать
          </button>

          <button class="buy-btn" data-id="${book.id}" ${purchased || !book.availableForSale ? "disabled" : ""}>
            ${purchased ? "Куплено" : "Купить"}
          </button>
        </div>

        ${
          !currentUser
            ? `<div class="auth-hint">Войдите в аккаунт, чтобы добавить книгу в избранное, арендовать или купить её.</div>`
            : ""
        }

        ${
          adminMode
            ? `
              <div class="admin-actions">
                <button class="edit-btn" data-id="${book.id}">Редактировать</button>
                <button class="delete-btn" data-id="${book.id}">Удалить</button>
              </div>
            `
            : ""
        }
      </div>
    `;

    booksContainer.appendChild(card);
  });

  addCardEventListeners();
}

function addCardEventListeners() {
  document.querySelectorAll(".favorite-btn").forEach(button => {
    button.addEventListener("click", () => {
      toggleFavorite(Number(button.dataset.id));
    });
  });

  document.querySelectorAll(".rent-btn").forEach(button => {
    button.addEventListener("click", () => {
      rentBook(Number(button.dataset.id));
    });
  });

  document.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {
      buyBook(Number(button.dataset.id));
    });
  });

  document.querySelectorAll(".edit-btn").forEach(button => {
    button.addEventListener("click", () => {
      const bookId = Number(button.dataset.id);
      const book = books.find(item => item.id === bookId);
      if (book) {
        openModal("edit", book);
      }
    });
  });

  document.querySelectorAll(".delete-btn").forEach(button => {
    button.addEventListener("click", () => {
      deleteBook(Number(button.dataset.id));
    });
  });
}

function filterBooks() {
  const searchValue = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;
  const sortValue = sortSelect.value;

  let filtered = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchValue) ||
      book.author.toLowerCase().includes(searchValue) ||
      book.desc.toLowerCase().includes(searchValue);

    const matchesCategory =
      selectedCategory === "all" || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (sortValue === "year-asc") {
    filtered.sort((a, b) => a.year - b.year);
  }

  if (sortValue === "year-desc") {
    filtered.sort((a, b) => b.year - a.year);
  }

  if (sortValue === "author-asc") {
    filtered.sort((a, b) => a.author.localeCompare(b.author, "ru"));
  }

  if (sortValue === "author-desc") {
    filtered.sort((a, b) => b.author.localeCompare(a.author, "ru"));
  }

  renderBooks(filtered);
}

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("isAdmin");
  updateHeaderUI();
  filterBooks();
});

adminLoginBtn.addEventListener("click", () => {
  if (isAdmin()) {
    const exitAdmin = confirm("Выйти из режима администратора?");
    if (exitAdmin) {
      localStorage.removeItem("isAdmin");
      updateHeaderUI();
      filterBooks();
    }
    return;
  }

  const password = prompt("Введите пароль администратора");
  if (password === "admin123") {
    localStorage.setItem("isAdmin", "true");
    updateHeaderUI();
    filterBooks();
    alert("Режим администратора включён.");
  } else if (password !== null) {
    alert("Неверный пароль.");
  }
});

addBookBtn.addEventListener("click", () => {
  if (!isAdmin()) return;
  openModal("add");
});

closeModalBtn.addEventListener("click", closeModal);

bookModal.addEventListener("click", (event) => {
  if (event.target === bookModal) {
    closeModal();
  }
});

bookForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!isAdmin()) return;

  const idValue = bookIdInput.value.trim();

  const bookData = {
    id: idValue ? Number(idValue) : Date.now(),
    title: bookTitleInput.value.trim(),
    author: bookAuthorInput.value.trim(),
    year: Number(bookYearInput.value),
    category: bookCategoryInput.value.trim().toLowerCase(),
    img: bookImageInput.value.trim(),
    desc: bookDescInput.value.trim(),
    price: Number(bookPriceInput.value),
    rentPricePerDay: Number(bookRentPriceInput.value),
    availableForSale: bookSaleAvailableInput.checked,
    availableForRent: bookRentAvailableInput.checked
  };

  if (idValue) {
    books = books.map(book => (book.id === Number(idValue) ? bookData : book));
  } else {
    books.push(bookData);
  }

  saveBooks(books);
  closeModal();
  filterBooks();
});

searchInput.addEventListener("input", filterBooks);
categoryFilter.addEventListener("change", filterBooks);
sortSelect.addEventListener("change", filterBooks);

updateHeaderUI();
renderBooks(books);