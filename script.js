document.addEventListener("DOMContentLoaded", () => {
    // --- ЕЛЕМЕНТИ ІНТЕРФЕЙСУ ---
    const authModal = document.getElementById("auth-modal");
    const addModal = document.getElementById("modal");
    const detailModal = document.getElementById("detail-modal");
    const detailContainer = document.getElementById("detail-info");
    const servicesContainer = document.getElementById("services-container");
    
    const openAuthBtn = document.getElementById("open-auth");
    const openAddBtn = document.getElementById("open-modal");
    const userProfile = document.getElementById("user-profile");
    const userNameDisplay = document.getElementById("user-name-display");
    
    const cityInput = document.getElementById("city-input");
    const categoryButtons = document.querySelectorAll(".categories button");

    let currentCategory = "all";
    const ratingsData = {}; // База рейтингів (у реальному проекті тут був би LocalStorage або БД)

    // --- 1. АУТЕНТИФІКАЦІЯ ---
    const savedUser = JSON.parse(localStorage.getItem("taskly_user"));
    if (savedUser) showLoggedIn(savedUser.name);

    function showLoggedIn(name) {
        if (userNameDisplay) userNameDisplay.innerText = `👋 ${name}`;
        if (userProfile) userProfile.style.display = "flex";
        if (openAddBtn) openAddBtn.style.display = "block";
        if (openAuthBtn) openAuthBtn.style.display = "none";
    }

    if (openAuthBtn) openAuthBtn.onclick = () => authModal.style.display = "block";

    document.getElementById("auth-form").onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("auth-name").value;
        localStorage.setItem("taskly_user", JSON.stringify({ name }));
        showLoggedIn(name);
        authModal.style.display = "none";
    };

    if (document.getElementById("logout-btn")) {
        document.getElementById("logout-btn").onclick = () => {
            localStorage.removeItem("taskly_user");
            location.reload();
        };
    }

    // --- 2. ФІЛЬТРАЦІЯ ---
    function filterServices() {
        const cityValue = cityInput.value.toLowerCase().trim();
        const cards = document.querySelectorAll(".card");

        cards.forEach(card => {
            const cat = card.dataset.category;
            const city = card.dataset.city ? card.dataset.city.toLowerCase() : "";
            const matchCat = (currentCategory === "all" || cat === currentCategory);
            const matchCity = (cityValue === "" || city.includes(cityValue));
            card.style.display = (matchCat && matchCity) ? "block" : "none";
        });
    }

    categoryButtons.forEach(btn => {
        btn.onclick = () => {
            categoryButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentCategory = btn.dataset.filter;
            filterServices();
        };
    });

    if (cityInput) cityInput.oninput = filterServices;

    // --- 3. ДОДАВАННЯ НОВОГО ОГОЛОШЕННЯ ---
    if (openAddBtn) openAddBtn.onclick = () => addModal.style.display = "block";

    document.getElementById("add-service-form").onsubmit = function(e) {
        e.preventDefault();
        const title = document.getElementById("form-title").value;
        const author = document.getElementById("form-author").value;
        const category = document.getElementById("form-category").value;
        const city = document.getElementById("form-city").value;
        const price = document.getElementById("form-price").value;
        const image = document.getElementById("form-image").value || "https://images.unsplash.com/photo-1521737711867-e3b97375f902";

        const card = document.createElement("div");
        card.className = "card";
        card.dataset.category = category;
        card.dataset.city = city.toLowerCase();

        card.innerHTML = `
            <div class="top-badge">Top</div>
            <img src="${image}" alt="${title}">
            <div class="card-body">
                <h3>${title}</h3>
                <p class="author">👤 ${author} ✔</p>
                <div class="meta">⭐ 5.0 (1) • 📍 ${city}</div>
                <div class="bottom">
                    <div>
                        <span class="price-label">Ціна</span>
                        <p>від ${price} грн</p>
                    </div>
                    <button class="details-btn">Детальніше</button>
                </div>
            </div>
        `;

        servicesContainer.prepend(card);
        addModal.style.display = "none";
        this.reset();
        filterServices();
    };

    // --- 4. МОДАЛЬНЕ ВІКНО ДЕТАЛЕЙ ТА РЕЙТИНГ ---
    servicesContainer.addEventListener("click", (e) => {
        // Визначаємо, чи натиснута кнопка "Детальніше"
        const btn = e.target.closest('.details-btn') || (e.target.tagName === 'BUTTON' ? e.target : null);
        
        if (btn && btn.innerText.includes("Детальніше")) {
            const card = btn.closest(".card");
            if (!card) return;

            // Збираємо дані з картки
            const title = card.querySelector("h3").innerText;
            const author = card.querySelector(".author").innerText;
            const imgSrc = card.querySelector("img").src;
            const price = card.querySelector(".bottom p").innerText;
            const metaElement = card.querySelector(".meta");
            const cardId = title + author; // Тимчасовий унікальний ID

            // Ініціалізація рейтингу, якщо його ще немає в пам'яті
            if (!ratingsData[cardId]) {
                const initialRating = parseFloat(metaElement.innerText.match(/[\d.]+/)[0]) || 5.0;
                const initialVotes = parseInt(metaElement.innerText.match(/\((\d+)\)/)?.[1] || 1);
                ratingsData[cardId] = { sum: initialRating * initialVotes, count: initialVotes };
            }

            const currentAvg = (ratingsData[cardId].sum / ratingsData[cardId].count).toFixed(1);

            // Формуємо вміст з зірочками та описом
            detailContainer.innerHTML = `
                <img src="${imgSrc}" alt="${title}" style="width:100%; border-radius:10px; margin-bottom:15px;">
                <h2 style="color:var(--white);">${title}</h2>
                
                <div class="rating-section" style="background:var(--dark-bg); padding:15px; border-radius:10px; margin:15px 0; border:1px solid #30363d;">
                    <p>Середній рейтинг: <strong id="modal-rating" style="color:var(--green);">${currentAvg}</strong> ⭐ (${ratingsData[cardId].count} відгуків)</p>
                    <div class="stars" data-id="${cardId}" style="display:flex; justify-content:center; gap:10px; cursor:pointer;">
                        <span class="star" data-value="1" style="font-size:30px;">★</span>
                        <span class="star" data-value="2" style="font-size:30px;">★</span>
                        <span class="star" data-value="3" style="font-size:30px;">★</span>
                        <span class="star" data-value="4" style="font-size:30px;">★</span>
                        <span class="star" data-value="5" style="font-size:30px;">★</span>
                    </div>
                    <p id="rating-msg" style="color:var(--green); display:none; margin-top:10px;">Дякуємо за оцінку!</p>
                </div>

                <p style="color:var(--gray);"><strong>Виконавець:</strong> ${author}</p>
                <p style="font-size:22px; color:var(--green); font-weight:bold; margin-top:10px;">Ціна: ${price}</p>
                <button class="order-btn" style="width:100%; margin-top:15px;" onclick="alert('Замовлення прийнято!')">📦 Замовити послугу</button>
            `;

            detailModal.style.display = "block";
            setupStarRating(card, cardId);
        }
    });

    function setupStarRating(originalCard, cardId) {
        const stars = document.querySelectorAll(".star");
        stars.forEach(star => {
            star.onclick = function() {
                const val = parseInt(this.dataset.value);
                ratingsData[cardId].sum += val;
                ratingsData[cardId].count += 1;

                const newAvg = (ratingsData[cardId].sum / ratingsData[cardId].count).toFixed(1);
                
                // Оновлення в модалці
                document.getElementById("modal-rating").innerText = newAvg;
                document.getElementById("rating-msg").style.display = "block";

                // Оновлення на самій картці в списку
                const metaElement = originalCard.querySelector(".meta");
                const locationParts = metaElement.innerText.split('•');
                const location = locationParts[1] ? locationParts[1].trim() : "📍 Україна";
                metaElement.innerHTML = `⭐ ${newAvg} (${ratingsData[cardId].count}) • ${location}`;

                // Блокування зірок після кліку
                document.querySelector(".stars").style.pointerEvents = "none";
                document.querySelector(".stars").style.opacity = "0.5";
            };
        });
    }

    // --- 5. ЗАКРИТТЯ ВІКОН ---
    const closeButtons = document.querySelectorAll(".close-auth, .close-add, .close-detail");
    closeButtons.forEach(btn => {
        btn.onclick = () => {
            authModal.style.display = "none";
            addModal.style.display = "none";
            detailModal.style.display = "none";
        };
    });

    window.onclick = (event) => {
        if (event.target === authModal) authModal.style.display = "none";
        if (event.target === addModal) addModal.style.display = "none";
        if (event.target === detailModal) detailModal.style.display = "none";
    };
});