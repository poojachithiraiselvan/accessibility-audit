
let allProducts = [];
let selectedCategory = "all";

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let customProducts = JSON.parse(localStorage.getItem("customProducts")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

let editingProductId = null;

// LOAD PRODUCTS

async function loadProducts() {
    const errorBanner = document.getElementById("errorBanner");

    errorBanner.textContent = "";
    showLoadingSkeleton();

    try {
        allProducts = await fetchProducts();
        displayCategories();
        filterAndDisplayProducts();
        updateStats();
    } catch (error) {
        document.getElementById("productList").innerHTML = "";
        errorBanner.textContent = "Unable to load products. Please try again.";
    }
}

// LOADING

function showLoadingSkeleton() {
    const productList = document.getElementById("productList");
    productList.innerHTML = "";

    for (let i = 0; i < 8; i++) {
        productList.innerHTML += `
            <div class="skeleton-card">
                <div class="skeleton skeleton-image"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-button"></div>
            </div>
        `;
    }
}

// CATEGORIES

function displayCategories() {
    const categoryTabs = document.getElementById("categoryTabs");

    const categories = [
        "all",
        ...new Set([
            ...allProducts.map(p => p.category),
            ...customProducts.map(p => p.category)
        ])
    ];

    categoryTabs.innerHTML = "";

    categories.forEach(category => {
        const button = document.createElement("button");
        button.textContent = category === "all" ? "ALL" : category.toUpperCase();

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

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.title;

        image.onerror = () => {
            image.src = "https://placehold.co/200x200?text=No+Image";
        };

        const title = document.createElement("h3");
        title.textContent = product.title;

        const price = document.createElement("p");
        price.textContent = "$" + product.price.toFixed(2);

        const addButton = document.createElement("button");
        addButton.className = "add-cart-btn";
        addButton.textContent = "Add to Cart";
        addButton.addEventListener("click", () => addToCart(product.id));

        card.append(image, title, price, addButton);

        if (customProducts.some(p => p.id === product.id)) {
            const editButton = document.createElement("button");
            editButton.className = "edit-product-btn";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editProduct(product.id));

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-product-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteProduct(product.id));

            card.append(editButton, deleteButton);
        }

        productList.appendChild(card);
    });
}

// SEARCH AND SORT

function filterAndDisplayProducts() {
    const searchText = document.getElementById("searchInput").value.trim().toLowerCase();
    const sortValue = document.getElementById("sortSelect").value;

    let filteredProducts = [...allProducts, ...customProducts].filter(product => {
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

document.getElementById("searchInput").addEventListener("input", filterAndDisplayProducts);
document.getElementById("sortSelect").addEventListener("change", filterAndDisplayProducts);

// CART

function addToCart(productId) {
    const product = [...allProducts, ...customProducts].find(p => p.id === productId);

    if (!product) return;

    const existingItem = cart.find(p => p.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {
        total += item.price * item.quantity;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const price = document.createElement("p");
        price.textContent = "Price: $" + item.price.toFixed(2);

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.addEventListener("click", () => changeCartQuantity(item.id, -1));

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => changeCartQuantity(item.id, 1));

        const remove = document.createElement("button");
        remove.className = "remove";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => removeFromCart(item.id));

        div.append(title, price, quantity, minus, plus, remove);
        cartItems.appendChild(div);
    });

    document.getElementById("cartCount").textContent = count;
    document.getElementById("cartTotal").textContent = total.toFixed(2);

    updateStats();
}

function changeCartQuantity(productId, change) {
    const item = cart.find(p => p.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(p => p.id !== productId);
    saveCart();
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// PRODUCT CRUD

function saveCustomProducts() {
    localStorage.setItem("customProducts", JSON.stringify(customProducts));
}

function displayAllProducts() {
    displayCategories();
    filterAndDisplayProducts();
    updateStats();
}

document.getElementById("addProductBtn").addEventListener("click", () => {
    const title = document.getElementById("newProductTitle").value.trim();
    const price = Number(document.getElementById("newProductPrice").value);
    const image = document.getElementById("newProductImage").value.trim();
    const message = document.getElementById("productMessage");

    if (!title || !Number.isFinite(price) || price <= 0 || !image) {
        alert("Enter product name, valid price and image URL.");
        return;
    }

    try {
        const imageURL = new URL(image);

        if (!["http:", "https:"].includes(imageURL.protocol)) {
            throw new Error("Invalid URL");
        }
    } catch {
        alert("Enter a valid image URL.");
        return;
    }

    if (editingProductId !== null) {
        const product = customProducts.find(p => p.id === editingProductId);

        if (product) {
            product.title = title;
            product.price = price;
            product.image = image;

            const cartItem = cart.find(p => p.id === editingProductId);

            if (cartItem) {
                Object.assign(cartItem, { title, price, image });
                saveCart();
            }
        }

        message.textContent = "Product updated successfully!";
        editingProductId = null;
        document.getElementById("addProductBtn").textContent = "Add Product";

    } else {
        customProducts.push({
            id: Date.now(),
            title,
            price,
            category: "custom",
            image
        });

        message.textContent = "Product added successfully!";
    }

    saveCustomProducts();

    document.getElementById("newProductTitle").value = "";
    document.getElementById("newProductPrice").value = "";
    document.getElementById("newProductImage").value = "";

    displayAllProducts();
});

function editProduct(productId) {
    const product = customProducts.find(p => p.id === productId);
    if (!product) return;

    editingProductId = productId;

    document.getElementById("newProductTitle").value = product.title;
    document.getElementById("newProductPrice").value = product.price;
    document.getElementById("newProductImage").value = product.image;

    document.getElementById("addProductBtn").textContent = "Update Product";
    document.getElementById("productMessage").textContent = "Editing product...";

    document.querySelector(".admin-products").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    customProducts = customProducts.filter(p => p.id !== productId);
    cart = cart.filter(p => p.id !== productId);

    saveCustomProducts();
    saveCart();

    if (editingProductId === productId) {
        editingProductId = null;
        document.getElementById("addProductBtn").textContent = "Add Product";
    }

    document.getElementById("productMessage").textContent =
        "Product deleted successfully!";

    displayAllProducts();
}

// STATS

function updateStats() {
    document.getElementById("totalProducts").textContent =
        allProducts.length + customProducts.length;

    document.getElementById("totalCustomProducts").textContent =
        customProducts.length;

    document.getElementById("totalCartItems").textContent =
        cart.reduce((sum, item) => sum + item.quantity, 0);
}

// AUTHENTICATION

function updateAuthUI() {
    const authForms = document.getElementById("authForms");
    const userInfo = document.getElementById("userInfo");

    if (currentUser) {
        authForms.hidden = true;
        userInfo.hidden = false;
        document.getElementById("welcomeUser").textContent =
            "Welcome, " + currentUser.name;
    } else {
        authForms.hidden = false;
        userInfo.hidden = true;
    }
}

document.getElementById("signupBtn").addEventListener("click", () => {
    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const password = document.getElementById("userPassword").value;

    if (!name || !email || password.length < 6) {
        alert("Enter all details. Password must have at least 6 characters.");
        return;
    }

    localStorage.setItem("registeredUser", JSON.stringify({
        name,
        email,
        password
    }));

    alert("Signup successful! Please login.");
});

document.getElementById("loginBtn").addEventListener("click", () => {
    const email = document.getElementById("userEmail").value.trim();
    const password = document.getElementById("userPassword").value;

    const user = JSON.parse(localStorage.getItem("registeredUser"));

    if (user && user.email === email && user.password === password) {
        currentUser = user;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        updateAuthUI();
        alert("Login successful!");
    } else {
        alert("Invalid email or password.");
    }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
    currentUser = null;
    localStorage.removeItem("currentUser");
    updateAuthUI();
});

// START

renderCart();
updateAuthUI();
loadProducts();
