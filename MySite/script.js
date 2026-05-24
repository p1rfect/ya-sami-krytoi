const booksCatalog = [
    { id: 1, title: "Война и мир. Том 1", author: "Лев Толстой", price: 599, category: "Роман-эпопея", link: "book1.html" },
    { id: 2, title: "Преступление и наказание", author: "Фёдор Достоевский", price: 449, category: "Философский роман", link: "book2.html" },
    { id: 3, title: "Мастер и Маргарита", author: "Михаил Булгаков", price: 529, category: "Мистический роман", link: "book3.html" }
];

const CART_STORAGE_KEY = "cart";

let cart = loadCart();

function loadCart() {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
        return [];
    }

    try {
        const parsedCart = JSON.parse(savedCart);
        return Array.isArray(parsedCart) ? parsedCart : [];
    } catch (error) {
        localStorage.removeItem(CART_STORAGE_KEY);
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}


const calculateTotal = () => cart.reduce((sum, item) => sum + item.price, 0);

function renderCart() {
    const cartDiv = document.getElementById("cart");
    if (!cartDiv) return;

    if (cart.length === 0) {
        cartDiv.innerHTML = `<h3>🛒 Корзина (0)</h3>
                             <p>Корзина пуста</p>
                             <button id="clear-cart-btn">🗑️ Очистить корзину</button>
                             <button id="checkout-btn">💳 Оплатить</button>`;
    } else {
        let itemsHtml = "<ul>";
        cart.forEach((item, idx) => {
            itemsHtml += `<li>${item.title} - ${item.price}₽ <button class="remove-item" data-index="${idx}">✖️ Удалить</button></li>`;
        });
        itemsHtml += `</ul><p><strong>Итого: ${calculateTotal()}₽</strong></p>`;
        itemsHtml += `<button id="clear-cart-btn">🗑️ Очистить корзину</button>`;
        itemsHtml += `<button id="checkout-btn">💳 Оплатить</button>`;
        cartDiv.innerHTML = `<h3>🛒 Корзина (${cart.length})</h3>${itemsHtml}`;
        
        document.querySelectorAll(".remove-item").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idx = parseInt(btn.dataset.index);
                cart.splice(idx, 1);
                saveCart();
                renderCart();
            });
        });
    }
    
    const clearCartBtn = document.getElementById("clear-cart-btn");
    if (clearCartBtn) {
        clearCartBtn.onclick = () => {
            if (cart.length === 0) {
                alert("Корзина уже пуста");
            } else {
                cart = [];
                saveCart();
                renderCart();
                alert("Корзина очищена");
            }
        };
    }
    
    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
        checkoutBtn.onclick = () => {
            if (cart.length === 0) {
                alert("❌ Корзина пуста!");
            } else {
                alert(`✅ Оплата прошла успешно! Сумма: ${calculateTotal()}₽`);
                cart = [];
                saveCart();
                renderCart();
            }
        };
    }
}

function filterAndRenderProducts() {
    const searchValue = document.getElementById("search-input")?.value.toLowerCase() || "";
    const categoryValue = document.getElementById("category-filter")?.value || "all";
    
    const filtered = booksCatalog.filter(book => {
        const matchSearch = book.title.toLowerCase().includes(searchValue) || book.author.toLowerCase().includes(searchValue);
        const matchCategory = categoryValue === "all" || book.category === categoryValue;
        return matchSearch && matchCategory;
    });
    
    const container = document.getElementById("products-container");
    if (!container) return;
    
    container.innerHTML = "";
    filtered.forEach(book => {
        const div = document.createElement("div");
        div.className = "product-item";
        let imgSrc = "photo_2026-02-19_19-15-40.jpg";
        if (book.title === "Преступление и наказание") imgSrc = "photo_2026-02-19_19-16-59.jpg";
        if (book.title === "Мастер и Маргарита") imgSrc = "photo_2026-02-19_19-16-13.jpg";
        div.innerHTML = `
            <img src="${imgSrc}" width="120" style="border-radius: 5px;">
            <h3>${book.title}</h3>
            <p>${book.author}</p>
            <p>${book.category}</p>
            <p><strong>${book.price}₽</strong></p>
            <button class="add-btn" data-id="${book.id}">🛒 Добавить в корзину</button>
            <a href="${book.link}" class="details-link">📖 Подробнее...</a>
        `;
        container.appendChild(div);
    });
    
    document.querySelectorAll(".add-btn").forEach(btn => {
        btn.onclick = () => {
            const book = booksCatalog.find(b => b.id === parseInt(btn.dataset.id));
            cart.push({ ...book });
            saveCart();
            renderCart();
        };
    });
}

document.addEventListener("DOMContentLoaded", () => {
    filterAndRenderProducts();
    renderCart();
    
    const searchInput = document.getElementById("search-input");
    const categoryFilter = document.getElementById("category-filter");
    if (searchInput) searchInput.oninput = filterAndRenderProducts;
    if (categoryFilter) categoryFilter.onchange = filterAndRenderProducts;
});
