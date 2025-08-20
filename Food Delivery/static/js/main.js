document.addEventListener('DOMContentLoaded', () => {
    // --- Main Application Object ---
    const App = {
        API_BASE_URL: '/api',
        allMenuItems: [],

        // --- Initialization ---
        init() {
            this.router();
            this.addGlobalEventListeners();
            this.updateCartCount();
        },

        // --- Simple Router ---
        // Checks the body ID to run code only for the current page.
        router() {
            const page = document.body.id;
            if (page === 'page-home') {
                this.loadRestaurants();
            } else if (page === 'page-restaurant') {
                this.loadMenu();
            } else if (page === 'page-checkout') {
                this.loadCheckout();
            }
        },

        // --- Global Event Listeners ---
        addGlobalEventListeners() {
            document.body.addEventListener('click', (event) => {
                if (event.target.closest('.cart-icon')) this.toggleCart();
                if (event.target.closest('.close-btn')) this.toggleCart(false);
                if (event.target.closest('#clear-cart-btn')) this.clearCart();
                if (event.target.classList.contains('quantity-change')) {
                    const index = parseInt(event.target.dataset.index, 10);
                    const delta = parseInt(event.target.dataset.delta, 10);
                    this.changeQuantity(index, delta);
                }
            });
        },

        // --- Page Loaders ---
        async loadRestaurants() {
            try {
                const response = await fetch(`${this.API_BASE_URL}/restaurants`);
                const restaurants = await response.json();
                const listContainer = document.getElementById('restaurant-list');
                listContainer.innerHTML = '';
                restaurants.forEach(resto => {
                    listContainer.innerHTML += `
                        <a href="/restaurant.html?id=${resto.id}" class="card">
                            <img src="${resto.image_url}" alt="${resto.name}" class="card-img">
                            <div class="card-body">
                                <h3 class="card-title">${resto.name}</h3>
                                <p class="card-text">${resto.cuisine}</p>
                                <p class="rating">⭐ ${resto.rating}</p>
                            </div>
                        </a>`;
                });
            } catch (error) { console.error('Failed to load restaurants:', error); }
        },

        async loadMenu() {
            const params = new URLSearchParams(window.location.search);
            const restaurantId = params.get('id');
            if (!restaurantId) return;
            try {
                const response = await fetch(`${this.API_BASE_URL}/restaurants/${restaurantId}`);
                const data = await response.json();
                document.getElementById('restaurant-name').textContent = data.restaurant.name;
                document.getElementById('restaurant-cuisine').textContent = data.restaurant.cuisine;
                this.allMenuItems = data.menu;
                this.displayMenuItems();
                this.setupFilters();
                this.updateCartDisplay();
            } catch (error) { console.error('Failed to load menu:', error); }
        },

        loadCheckout() {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            const summaryContainer = document.getElementById('summary-items');
            const summarySubtotalEl = document.getElementById('summary-subtotal');
            const summaryTaxesEl = document.getElementById('summary-taxes');
            const summaryTotalEl = document.getElementById('summary-total');
            const shippingEl = document.getElementById('summary-shipping');

            if (cart.length === 0) {
                summaryContainer.innerHTML = '<p class="empty-cart-message">Your cart is empty.</p>';
                summarySubtotalEl.textContent = '$0.00';
                summaryTaxesEl.textContent = '$0.00';
                shippingEl.textContent = '$0.00';
                summaryTotalEl.textContent = '$0.00';
            } else {
                summaryContainer.innerHTML = '';
                let subtotal = 0;
                cart.forEach(item => {
                    summaryContainer.innerHTML += `<div class="summary-item"><span>${item.quantity} x ${item.name}</span><span>$${(item.price * item.quantity).toFixed(2)}</span></div>`;
                    subtotal += item.price * item.quantity;
                });
                const shipping = 5.00;
                const taxes = subtotal * 0.08;
                const total = subtotal + shipping + taxes;
                summarySubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
                shippingEl.textContent = `$${shipping.toFixed(2)}`;
                summaryTaxesEl.textContent = `$${taxes.toFixed(2)}`;
                summaryTotalEl.textContent = `$${total.toFixed(2)}`;
            }

            const checkoutForm = document.getElementById('checkout-form');
            checkoutForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
                const customerName = document.getElementById('name').value;
                if (!customerName) { alert('Please enter your name.'); return; }
                if (currentCart.length === 0) { alert('Your cart is empty.'); return; }
                try {
                    const response = await fetch(`${this.API_BASE_URL}/order`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ customerName, cart: currentCart })
                    });
                    const result = await response.json();
                    if (result.success) {
                        alert(`Order placed successfully! Your Order ID is ${result.order_id}`);
                        localStorage.removeItem('cart');
                        window.location.href = '/';
                    } else { alert(`Error: ${result.message}`); }
                } catch (error) { console.error('Failed to place order:', error); }
            });
        },
        
        // --- Filtering and Display ---
        displayMenuItems(filteredItems) {
            const menuContainer = document.getElementById('menu-list');
            menuContainer.innerHTML = '';
            const itemsToDisplay = filteredItems || this.allMenuItems;
            if (itemsToDisplay.length === 0) {
                menuContainer.innerHTML = '<p class="empty-cart-message">No menu items match your filter.</p>';
                return;
            }
            itemsToDisplay.forEach(item => {
                const cardElement = document.createElement('div');
                cardElement.className = 'card menu-item';
                cardElement.innerHTML = `
                    <img src="${item.image_url}" alt="${item.name}" class="card-img">
                    <div class="card-body">
                        <div class="card-title"><h4>${item.name}</h4><span class="price">$${item.price.toFixed(2)}</span></div>
                        <p class="card-text">${item.description}</p>
                        <div class="tags">
                            ${item.is_vegan ? '<span>Vegan</span>' : item.is_vegetarian ? '<span>Vegetarian</span>' : ''}
                            ${item.is_gluten_free ? '<span>Gluten-Free</span>' : ''}
                        </div>
                        <button class="btn btn-primary">Add to Cart</button>
                    </div>`;
                cardElement.querySelector('button').addEventListener('click', () => this.addToCart(item));
                menuContainer.appendChild(cardElement);
            });
        },

        setupFilters() {
            const checkboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
                checkbox.addEventListener('change', () => {
                    const activeFilters = {
                        vegetarian: document.getElementById('filter-vegetarian').checked,
                        vegan: document.getElementById('filter-vegan').checked,
                        glutenFree: document.getElementById('filter-gluten-free').checked
                    };
                    const filteredItems = this.allMenuItems.filter(item => 
                        (!activeFilters.vegetarian || item.is_vegetarian) &&
                        (!activeFilters.vegan || item.is_vegan) &&
                        (!activeFilters.glutenFree || item.is_gluten_free)
                    );
                    this.displayMenuItems(filteredItems);
                });
            });
        },

        // --- Cart Logic ---
        addToCart(item) {
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            const existingItem = cart.find(cartItem => cartItem.id === item.id);
            if (existingItem) existingItem.quantity++;
            else cart.push({ ...item, quantity: 1 });
            localStorage.setItem('cart', JSON.stringify(cart));
            this.updateCartCount();
            this.updateCartDisplay();
            this.toggleCart(true);
        },

        updateCartCount() {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const cartCountElement = document.getElementById('cart-count');
            if (cartCountElement) cartCountElement.textContent = totalItems;
        },

        updateCartDisplay() {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            const cartItemsContainer = document.getElementById('cart-items');
            const cartTotalElement = document.getElementById('cart-total');
            if (!cartItemsContainer || !cartTotalElement) return;
            cartItemsContainer.innerHTML = '';
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<p class="empty-cart-message">Your cart is empty.</p>';
                cartTotalElement.textContent = '$0.00';
            } else {
                let total = 0;
                cart.forEach((item, index) => {
                    cartItemsContainer.innerHTML += `
                        <div class="cart-item">
                            <div class="cart-item-details"><h4>${item.name}</h4><p>$${item.price.toFixed(2)}</p></div>
                            <div class="cart-item-actions">
                                <button class="quantity-change" data-index="${index}" data-delta="-1">-</button>
                                <span>${item.quantity}</span>
                                <button class="quantity-change" data-index="${index}" data-delta="1">+</button>
                            </div>
                        </div>`;
                    total += item.price * item.quantity;
                });
                cartTotalElement.textContent = `$${total.toFixed(2)}`;
            }
        },

        changeQuantity(index, delta) {
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            if (cart[index]) {
                cart[index].quantity += delta;
                if (cart[index].quantity <= 0) cart.splice(index, 1);
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            this.updateCartCount();
            this.updateCartDisplay();
        },

        clearCart() {
            localStorage.removeItem('cart');
            this.updateCartCount();
            this.updateCartDisplay();
        },

        toggleCart(forceOpen = false) {
            const sidebar = document.getElementById('cart-sidebar');
            if (sidebar) {
                if (forceOpen) sidebar.classList.add('open');
                else sidebar.classList.toggle('open');
            }
        }
    };

    // Start the application
    App.init();
});