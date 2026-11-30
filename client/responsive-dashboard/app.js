
let allProducts = [];
let selectedCategory = "all";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// LOAD PRODUCTS

async function loadProducts() {
    const errorBanner = document.getElementById("errorBanner");

    errorBanner.textContent = "";
    showLoadingSkeleton();

    try {
        allProducts = await fetchProducts();

        displayCategories();
        filterAndDisplayProducts();

    } catch (error) {
        document.getElementById("productList").innerHTML = "";
        errorBanner.textContent =
            "Unable to load products. Please try again.";
    }
}

// LOADING SKELETON

function showLoadingSkeleton() {
    const productList = document.getElementById("productList");

    productList.innerHTML = "";

    for (let i = 0; i < 8; i++) {
        productList.innerHTML += `
            <div class="skeleton-card">
                <div class="skeleton skeleton-image"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-button"></div>
            </div>
        `;
    }
}

// CATEGORY TABS

function displayCategories() {
    const categoryTabs = document.getElementById("categoryTabs");

    const categories = [
        "all",
        ...new Set(allProducts.map(product => product.category))
    ];

    categoryTabs.innerHTML = "";

    categories.forEach(category => {
        const button = document.createElement("button");

        button.textContent =
            category === "all" ? "ALL" : category.toUpperCase();

        if (selectedCategory === category) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            selectedCategory = category;
            displayCategories();
            filterAndDisplayProducts();
        });

        categoryTabs.appendChild(button);
    });
}

// DISPLAY PRODUCTS

function displayProducts(products) {
    const productList = document.getElementById("productList");

    productList.innerHTML = "";

    if (products.length === 0) {
        productList.textContent = "No products found.";
        return;
    }

    products.forEach(product => {
        const card = document.createElement("article");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p>$${product.price.toFixed(2)}</p>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        `;

        productList.appendChild(card);
    });
}

// SEARCH, CATEGORY AND SORT

function filterAndDisplayProducts() {
    const searchText =
        document.getElementById("searchInput").value.trim().toLowerCase();

    const sortValue =
        document.getElementById("sortSelect").value;

    let filteredProducts = allProducts.filter(product => {

        const matchesSearch =
            product.title.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (sortValue === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    displayProducts(filteredProducts);
}

// SEARCH EVENT

document.getElementById("searchInput")
    .addEventListener("input", filterAndDisplayProducts);

// SORT EVENT

document.getElementById("sortSelect")
    .addEventListener("change", filterAndDisplayProducts);

// ADD TO CART

function addToCart(productId) {
    const product = allProducts.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    const cartItem = cart.find(item => item.id === productId);

    alert(
        product.title +
        " added to cart! Quantity: " +
        cartItem.quantity
    );
}

// START APPLICATION

loadProducts();
