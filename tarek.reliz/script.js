document.addEventListener("DOMContentLoaded", () => {
    // Елементи
    const authModal = document.getElementById("auth-modal");
    const addModal = document.getElementById("modal");
    const openAuthBtn = document.getElementById("open-auth");
    const openAddBtn = document.getElementById("open-modal");
    const userProfile = document.getElementById("user-profile");
    const userNameDisplay = document.getElementById("user-name-display");

    let currentCategory = "all";

    // --- АУТЕНТИФІКАЦІЯ ---
    const savedUser = JSON.parse(localStorage.getItem("taskly_user"));
    if (savedUser) showLoggedIn(savedUser.name);

    function showLoggedIn(name) {
        userNameDisplay.innerText = `👋 ${name}`;
        userProfile.style.display = "flex";
        openAddBtn.style.display = "block";
        openAuthBtn.style.display = "none";
    }

    openAuthBtn.onclick = () => authModal.style.display = "block";
    document.querySelector(".close-auth").onclick = () => authModal.style.display = "none";

    document.getElementById("auth-form").onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("auth-name").value;
        localStorage.setItem("taskly_user", JSON.stringify({ name }));
        showLoggedIn(name);
        authModal.style.display = "none";
    };

    document.getElementById("logout-btn").onclick = () => {
        localStorage.removeItem("taskly_user");
        location.reload();
    };

    // --- ФІЛЬТРАЦІЯ ---
    const buttons = document.querySelectorAll(".categories button");
    const cityInput = document.getElementById("city-input");

    function filterServices() {
        const cityValue = cityInput.value.toLowerCase().trim();
        const cards = document.querySelectorAll(".card");

        cards.forEach(card => {
            const cat = card.dataset.category;
            const city = card.dataset.city.toLowerCase();
            const matchCat = (currentCategory === "all" || cat === currentCategory);
            const matchCity = (cityValue === "" || city.includes(cityValue));
            card.style.display = (matchCat && matchCity) ? "block" : "none";
        });
    }

    buttons.forEach(btn => {
        btn.onclick = () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentCategory = btn.dataset.filter;
            filterServices();
        };
    });

    cityInput.oninput = filterServices;

    // --- ДОДАВАННЯ ОГОЛОШЕНЬ ---
    openAddBtn.onclick = () => addModal.style.display = "block";
    document.querySelector(".close-add").onclick = () => addModal.style.display = "none";

    document.getElementById("add-service-form").onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById("form-title").value;
        const author = document.getElementById("form-author").value;
        const cat = document.getElementById("form-category").value;
        const city = document.getElementById("form-city").value;
        const price = document.getElementById("form-price").value;

        const card = document.createElement("div");
        card.className = "card";
        card.dataset.category = cat;
        card.dataset.city = city.toLowerCase();
        card.innerHTML = `
            <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952" alt="img">
            <div class="card-body">
                <h3>${title}</h3>
                <p class="author">👤 ${author} ✔</p>
                <div class="meta">⭐ 5.0 • 📍 ${city}</div>
                <div class="bottom">
                    <div><span class="price-label">Ціна</span><p>від ${price} грн</p></div>
                    <button>Детальніше</button>
                </div>
            </div>
        `;
        document.getElementById("services-container").prepend(card);
        addModal.style.display = "none";
        filterServices();
    };
});
// Знаходимо елементи
const addModal = document.getElementById("modal");
const authModal = document.getElementById("auth-modal");
const closeAddBtn = document.querySelector(".close-add");
const closeAuthBtn = document.querySelector(".close-auth");

// 1. Закриття при кліку на хрестик
if (closeAddBtn) {
    closeAddBtn.onclick = () => addModal.style.display = "none";
}
if (closeAuthBtn) {
    closeAuthBtn.onclick = () => authModal.style.display = "none";
}

// 2. Закриття при кліку на темний фон навколо вікна
window.onclick = (event) => {
    if (event.target === addModal) {
        addModal.style.display = "none";
    }
    if (event.target === authModal) {
        authModal.style.display = "none";
    }
};

// 3. Закриття при натисканні клавіші Escape (для зручності)
document.addEventListener('keydown', (event) => {
    if (event.key === "Escape") {
        addModal.style.display = "none";
        authModal.style.display = "none";
    }
});

document.getElementById("add-service-form").onsubmit = function(e) {
    e.preventDefault();

    // 1. Збираємо дані з полів форми
    const title = document.getElementById("form-title").value;
    const author = document.getElementById("form-author").value;
    const category = document.getElementById("form-category").value;
    const city = document.getElementById("form-city").value;
    const price = document.getElementById("form-price").value;
    const image = document.getElementById("form-image").value || "https://images.unsplash.com/photo-1581578731548-c64695cc6952";

    // 2. Створюємо елемент картки
    const newCard = document.createElement("div");
    newCard.className = "card";

    // Додаємо атрибути для фільтрації (щоб пошук працював і для нових карток)
    newCard.setAttribute("data-category", category);
    newCard.setAttribute("data-city", city.toLowerCase());

    // 3. Формуємо HTML структуру картки (таку ж, як у статичних)
    newCard.innerHTML = `
        <div class="fav">♡</div>
        <img src="${image}" alt="${title}">
        <div class="card-body">
            <h3>${title}</h3>
            <p class="author">👤 ${author} ✔</p>
            <div class="meta">⭐ 5.0 (Нове) • 📍 ${city}</div>
            <div class="bottom">
                <div>
                    <span class="price-label">Ціна</span>
                    <p>від ${price} грн</p>
                </div>
                <button>Детальніше</button>
            </div>
        </div>
    `;

    // 4. Додаємо в початок списку
    const container = document.getElementById("services-container");
    container.prepend(newCard);

    // 5. Очищуємо форму та закриваємо модалку
    this.reset();
    document.getElementById("modal").style.display = "none";

    // Повідомлення для користувача
    alert("Оголошення успішно опубліковано!");
};
document.getElementById("add-service-form").onsubmit = function(e) {
    e.preventDefault();

    // Отримуємо дані
    const title = document.getElementById("form-title").value;
    const author = document.getElementById("form-author").value;
    const category = document.getElementById("form-category").value;
    const city = document.getElementById("form-city").value;
    const price = document.getElementById("form-price").value;
    const image = document.getElementById("form-image").value || "https://images.unsplash.com/photo-1521737711867-e3b97375f902";

    // Створюємо оболонку картки
    const card = document.createElement("div");
    card.className = "card"; // Клас 'card' забезпечить стиль як на фото
    card.dataset.category = category;
    card.dataset.city = city.toLowerCase();

    // Формуємо вміст картки (копіюємо структуру зі скріншота)
    card.innerHTML = `
        <div class="fav">♡</div>
        <img src="${image}" alt="${title}">
        <div class="card-body">
            <h3>${title}</h3>
            <p class="author">👤 ${author} ✔</p>
            <div class="meta">⭐ 5.0 (Нове) • 📍 ${city}</div>
            <div class="bottom">
                <div>
                    <span class="price-label">Ціна</span>
                    <p>від ${price} грн</p>
                </div>
                <button class="details-btn">Детальніше</button>
            </div>
        </div>
    `;

    // ДОДАЄМО В ЗАГАЛЬНУ СІТКУ
    const container = document.getElementById("services-container");
    container.prepend(card); // Ставимо першою в сітці

    // Закриваємо модалку та чистимо форму
    document.getElementById("modal").style.display = "none";
    this.reset();

    // Викликаємо фільтрацію, щоб нова картка не зникла, якщо обрано категорію
    filterServices();
};
document.addEventListener("DOMContentLoaded", () => {
    const detailModal = document.getElementById("detail-modal");
    const detailContainer = document.getElementById("detail-info");
    const servicesContainer = document.getElementById("services-container");
    const closeDetail = document.querySelector(".close-detail");

    // 1. Обробка кліку на кнопку "Детальніше"
    servicesContainer.addEventListener("click", (e) => {
        // Перевіряємо, чи натиснули саме на кнопку "Детальніше"
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            const card = e.target.closest(".card");
            if (!card) return;

            // Зчитуємо дані з картки
            const title = card.querySelector("h3").innerText;
            const author = card.querySelector(".author").innerText;
            const price = card.querySelector(".bottom p").innerText;
            const imgSrc = card.querySelector("img").src;
            const meta = card.querySelector(".meta").innerText;

            // Формуємо вміст модалки
            detailContainer.innerHTML = `
                <img src="${imgSrc}" alt="${title}">
                <h2>${title}</h2>
                <div style="margin-bottom: 15px; font-size: 14px; color: #888;">${meta}</div>
                <p><strong>Виконавець:</strong> ${author}</p>
                <p style="font-size: 20px; color: #0b0f2f; font-weight: bold;">Ціна: ${price}</p>
                <p style="text-align: left; margin-top: 15px;">
                    Опис послуги: Найкраща якість виконання, гарантія на роботу та швидкі терміни. 
                    Зв'яжіться з виконавцем для уточнення деталей.
                </p>
                <button class="order-btn" onclick="alert('Замовлення надіслано! Виконавець зв\'яжеться з вами.')">
                    📦 Замовити послугу
                </button>
            `;

            detailModal.style.display = "block";
        }
    });

    // 2. Закриття вікна
    closeDetail.onclick = () => detailModal.style.display = "none";

    window.addEventListener("click", (event) => {
        if (event.target === detailModal) detailModal.style.display = "none";
    });
});