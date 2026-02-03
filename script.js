console.log("JS FILE LOADED ✅");

const container = document.getElementById("product-container");
const inputBox = document.getElementById("inputBox");
const btn = document.getElementById("btn");
const suggestionBox = document.getElementById("suggestions");
const paginationDiv = document.getElementById("pagination");

let allProducts = [];
let currentPage = 1;
const itemsPerPage = 8;

// ================= FETCH PRODUCTS =================
fetch("https://dummyjson.com/products")
  .then((res) => res.json())
  .then((data) => {
    allProducts = data.products || [];
    currentPage = 1;
    renderPaginatedProducts();
  })
  .catch((err) => console.error("Error fetching products:", err));

// ================= RENDER PRODUCTS =================
function renderProducts(products) {
  if (!container) return;
  container.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";

    const img = document.createElement("img");
    img.src = product.thumbnail;
    img.alt = product.title;

    const title = document.createElement("h3");
    title.textContent = product.title;

    const desc = document.createElement("p");
    desc.textContent =
      product.description.length > 60
        ? product.description.slice(0, 60) + "..."
        : product.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = "₹ " + product.price;

    card.append(img, title, desc, price);

    card.addEventListener("click", () => {
      saveVisit(product);
      window.location.href = `product.html?id=${product.id}`;
    });

    container.appendChild(card);
  });
}

// ================= SEARCH HISTORY =================
function saveSearch(query) {
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  if (!history.includes(query)) history.push(query);
  localStorage.setItem("searchHistory", JSON.stringify(history));
}

function showSuggestions(text = "") {
  if (!suggestionBox) return;

  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  suggestionBox.innerHTML = "";

  if (!text) {
    suggestionBox.style.display = "none";
    return;
  }

  const filtered = history.filter((item) =>
    item.toLowerCase().includes(text.toLowerCase())
  );

  if (!filtered.length) {
    suggestionBox.style.display = "none";
    return;
  }

  filtered.forEach((item) => {
    const div = document.createElement("div");
    div.className = "suggestion-item";
    div.textContent = item;

    div.addEventListener("click", () => {
      inputBox.value = item;
      suggestionBox.style.display = "none";
    });

    suggestionBox.appendChild(div);
  });

  suggestionBox.style.display = "block";
}

// ================= INPUT EVENTS =================
if (inputBox) {
  inputBox.addEventListener("input", () => {
    showSuggestions(inputBox.value.trim());
  });
}

if (btn) {
  btn.addEventListener("click", () => {
    const query = inputBox.value.trim();
    if (!query) return;

    saveSearch(query);
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
  });
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-box")) {
    if (suggestionBox) suggestionBox.style.display = "none";
  }
});

// ================= VISIT HISTORY =================
function saveVisit(product) {
  const visits = JSON.parse(localStorage.getItem("visitHistory")) || [];

  visits.push({
    id: product.id,
    title: product.title,
    time: new Date().toISOString(),
  });

  localStorage.setItem("visitHistory", JSON.stringify(visits));
}

// ================= PAGINATION =================
function renderPaginationButtons() {
  if (!paginationDiv) return;
  paginationDiv.innerHTML = "";

  const totalPages = Math.ceil(allProducts.length / itemsPerPage);
  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const button = document.createElement("button");
    button.textContent = i;
    if (i === currentPage) button.classList.add("active-page");

    button.addEventListener("click", () => {
      if (currentPage !== i) {
        currentPage = i;
        renderPaginatedProducts();
      }
    });

    paginationDiv.appendChild(button);
  }
}

function renderPaginatedProducts() {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;

  const paginatedProducts = allProducts.slice(start, end);
  renderProducts(paginatedProducts);
  renderPaginationButtons();
}
