// ============================================
// GURASA FAST FOOD - JAVASCRIPT
// Northern Nigerian Cuisine - Rigasa, Kaduna
// ============================================

// Cart State
let cart = [];
let cartTotal = 0;
let wallet = JSON.parse(localStorage.getItem('wallet')) || { balance: 0, transactions: [] };
let selectedPaymentMethod = null;
let orderType = 'delivery';

// Individual Menu Item Modal
let currentModalItem = null;
let modalQuantity = 1;

function openItemModal(name, price, image, description) {
    currentModalItem = { name, price, image, description };
    modalQuantity = 1;
    
    document.getElementById('modalItemName').textContent = name;
    document.getElementById('modalItemPrice').textContent = `₦${price.toLocaleString()}`;
    document.getElementById('modalItemDescription').textContent = description || 'Delicious ' + name + ' prepared with fresh ingredients and authentic Northern Nigerian recipe.';
    document.getElementById('modalItemImage').src = image;
    document.getElementById('modalQty').textContent = '1';
    updateModalBtn();
    
    document.getElementById('itemModal').classList.add('active');
}

function closeItemModal(event) {
    if (event.target.id === 'itemModal') {
        document.getElementById('itemModal').classList.remove('active');
    }
}

function closeItemModalDirect() {
    document.getElementById('itemModal').classList.remove('active');
}

function changeModalQty(change) {
    modalQuantity += change;
    if (modalQuantity < 1) modalQuantity = 1;
    if (modalQuantity > 10) modalQuantity = 10;
    document.getElementById('modalQty').textContent = modalQuantity;
    updateModalBtn();
}

function updateModalBtn() {
    if (currentModalItem) {
        const total = currentModalItem.price * modalQuantity;
        document.getElementById('modalAddBtn').textContent = `Add to Cart - ₦${total.toLocaleString()}`;
    }
}

function addFromModal() {
    if (currentModalItem) {
        addToCart(currentModalItem.name, currentModalItem.price);
        // Update quantity if more than 1
        if (modalQuantity > 1) {
            const index = cart.findIndex(item => item.name === currentModalItem.name);
            if (index !== -1) {
                cart[index].quantity = modalQuantity;
                updateCartDisplay();
            }
        }
        closeItemModalDirect();
    }
}

// Modify addToCart to also open modal when clicking menu item
document.addEventListener('DOMContentLoaded', function() {
    initializeMenuTabs();
    initializeNavigation();
    initializeSearch();
    initializeWallet();
    loadMenuFromStorage();
    initializeItemModals();
});

function initializeItemModals() {
    // Add click event to menu items to open modal
    document.querySelectorAll('.menu-item').forEach(item => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function(e) {
            // Don't open modal if clicking the add button
            if (e.target.classList.contains('add-btn')) return;
            
            const name = item.querySelector('.menu-item-content h3').textContent;
            const price = parseInt(item.querySelector('.price').textContent.replace('₦', '').replace(',', ''));
            const image = item.querySelector('.menu-item-image img').src;
            const description = item.querySelector('.menu-item-content p').textContent;
            
            openItemModal(name, price, image, description);
        });
    });
}

// Load menu items from admin
function loadMenuFromStorage() {
    const savedMenu = localStorage.getItem('menuItems');
    if (savedMenu) {
        // Menu is managed by admin - in production this would sync with backend
    }
}

// Menu Tab Filtering
function initializeMenuTabs() {
    const menuTabs = document.querySelectorAll('.menu-tab');
    const menuItems = document.querySelectorAll('.menu-item');

    menuTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            menuTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');

            const category = this.getAttribute('data-category');

            // Filter menu items
            menuItems.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Navigation
function initializeNavigation() {
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        }
    });
}

// Mobile Menu Toggle
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenu.classList.toggle('active');
}

// Search Modal
function initializeSearch() {
    const searchBtn = document.querySelector('.search-btn');
    const searchModal = document.getElementById('searchModal');
    const searchInput = document.getElementById('searchInput');

    if (searchBtn && searchModal) {
        searchBtn.addEventListener('click', function() {
            searchModal.classList.add('active');
            if (searchInput) {
                setTimeout(() => searchInput.focus(), 100);
            }
        });

        // Close search on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                searchModal.classList.remove('active');
            }
        });
    }
}

function closeSearch() {
    const searchModal = document.getElementById('searchModal');
    searchModal.classList.remove('active');
}

// Cart Functions
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    cartSidebar.classList.toggle('active');
}

function addToCart(itemName, price) {
    const existingItem = cart.find(item => item.name === itemName);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: itemName,
            price: price,
            quantity: 1
        });
    }

    updateCartDisplay();
    showNotification(`${itemName} added to cart!`);
}

function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.querySelector('.cart-count');
    const cartTotalElement = document.getElementById('cartTotal');

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart total
    cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalElement.textContent = `₦${cartTotal.toLocaleString()}`;

    // Render cart items
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span class="price">₦${item.price.toLocaleString()}</span>
                    <div class="cart-item-actions">
                        <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                        <button class="remove-item" onclick="removeFromCart(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function updateQuantity(index, change) {
    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCartDisplay();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    showNotification('Item removed from cart');
}

// Checkout with Payment Options - Opens payment modal
function proceedToPayment() {
    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        showNotification('Please login to complete your order!');
        window.location.href = 'login.html';
        return;
    }

    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }

    // Close cart and open payment modal
    toggleCart();
    
    // Small delay to allow cart to close before opening payment modal
    setTimeout(() => {
        openPaymentModal();
    }, 300);
}

// Old checkout function kept for backward compatibility
function checkout() {
    proceedToPayment();
}

// Payment Modal Functions
function openPaymentModal() {
    const paymentModal = document.getElementById('paymentModal');
    const paymentSummary = document.getElementById('paymentSummary');
    
    // Update payment summary
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = orderType === 'delivery' ? 500 : 0;
    const total = subtotal + deliveryFee;
    
    // Update cart preview
    document.getElementById('paymentItemCount').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('paymentCartItems').innerHTML = cart.map(item => `
        <div class="cart-preview-item">
            <span>${item.quantity}x ${item.name}</span>
            <span>₦${(item.price * item.quantity).toLocaleString()}</span>
        </div>
    `).join('');
    
    // Update order type selection UI
    document.getElementById('deliveryOption').classList.toggle('active', orderType === 'delivery');
    document.getElementById('pickupOption').classList.toggle('active', orderType === 'pickup');
    
    document.getElementById('paymentSubtotal').textContent = `₦${subtotal.toLocaleString()}`;
    document.getElementById('paymentDeliveryFee').textContent = `₦${deliveryFee}`;
    document.getElementById('paymentTotal').textContent = `₦${total.toLocaleString()}`;
    
    // Update wallet balance display
    updatePaymentWalletBalance();
    
    paymentSummary.style.display = 'none';
    selectedPaymentMethod = null;
    paymentModal.classList.add('active');
}

function selectOrderTypePayment(type) {
    orderType = type;
    document.getElementById('deliveryOption').classList.toggle('active', type === 'delivery');
    document.getElementById('pickupOption').classList.toggle('active', type === 'pickup');
    
    // Update totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = type === 'delivery' ? 500 : 0;
    const total = subtotal + deliveryFee;
    
    document.getElementById('paymentDeliveryFee').textContent = `₦${deliveryFee}`;
    document.getElementById('paymentTotal').textContent = `₦${total.toLocaleString()}`;
}

function closePaymentModal() {
    const paymentModal = document.getElementById('paymentModal');
    paymentModal.classList.remove('active');
}

function updatePaymentWalletBalance() {
    const balanceEl = document.getElementById('paymentWalletBalance');
    if (balanceEl) {
        balanceEl.textContent = `₦${wallet.balance.toLocaleString()}`;
    }
}

function selectPayment(method) {
    selectedPaymentMethod = method;
    const options = document.querySelectorAll('.payment-option-card');
    options.forEach(opt => opt.style.borderColor = 'transparent');
    event.currentTarget.style.borderColor = 'var(--primary)';
    
    // Show payment summary
    const paymentSummary = document.getElementById('paymentSummary');
    paymentSummary.style.display = 'block';
}

function confirmPayment() {
    if (!selectedPaymentMethod) {
        showNotification('Please select a payment method!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = orderType === 'delivery' ? 500 : 0;
    const total = subtotal + deliveryFee;

    // Check wallet balance if wallet selected
    if (selectedPaymentMethod === 'wallet') {
        if (wallet.balance < total) {
            showNotification('Insufficient wallet balance! Please add money.');
            openAddMoneyModal();
            return;
        }
        
        // Deduct from wallet
        wallet.balance -= total;
        wallet.transactions.unshift({
            id: 'TXN' + Date.now(),
            type: 'Debit',
            amount: total,
            date: new Date().toISOString(),
            method: 'Wallet Payment'
        });
        localStorage.setItem('wallet', JSON.stringify(wallet));
        updateWalletDisplay();
    }

    // Create order
    const order = {
        id: 'ORD' + Date.now(),
        customer: 'Guest Customer',
        items: [...cart],
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        total: total,
        paymentMethod: getPaymentMethodName(selectedPaymentMethod),
        status: 'Pending',
        date: new Date().toISOString()
    };

    // Save order
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    updateCartDisplay();
    closePaymentModal();

    // Show success message
    const paymentMessages = {
        'wallet': 'Payment deducted from wallet!',
        'online': 'Redirecting to payment gateway...',
        'cash': 'Please have cash ready for delivery.',
        'delivery': 'Payment will be collected on delivery.'
    };

    alert(`Order Placed Successfully!\n\nOrder ID: ${order.id}\nTotal: ₦${total.toLocaleString()}\nPayment: ${getPaymentMethodName(selectedPaymentMethod)}\n\n${paymentMessages[selectedPaymentMethod]}\n\nThank you for choosing Gurasa Fast Food!`);
}

function getPaymentMethodName(method) {
    const methods = {
        'wallet': 'Wallet',
        'online': 'Online Payment',
        'cash': 'Cash',
        'delivery': 'Pay on Delivery'
    };
    return methods[method] || method;
}

// Order Modal
function startOrder() {
    const orderModal = document.getElementById('orderModal');
    orderModal.classList.add('active');
}

function closeOrderModal() {
    const orderModal = document.getElementById('orderModal');
    orderModal.classList.remove('active');
}

function selectOrderType(type) {
    orderType = type;
    closeOrderModal();
    toggleCart();
    showNotification(`Selected ${type}! Add items to your cart.`);
}

// Wallet Functions
function initializeWallet() {
    updateWalletDisplay();
}

function updateWalletDisplay() {
    const walletBalance = document.getElementById('walletBalance');
    if (walletBalance) {
        walletBalance.textContent = `₦${wallet.balance.toLocaleString()}`;
    }
}

function openAddMoneyModal() {
    const modal = document.getElementById('addMoneyModal');
    modal.classList.add('active');
}

function closeAddMoneyModal() {
    const modal = document.getElementById('addMoneyModal');
    modal.classList.remove('active');
    document.getElementById('addAmount').value = '';
}

function setAmount(amount) {
    document.getElementById('addAmount').value = amount;
}

function addMoneyToWallet() {
    const amount = parseInt(document.getElementById('addAmount').value);
    const method = document.getElementById('addMoneyMethod').value;
    
    if (!amount || amount < 100) {
        showNotification('Please enter a valid amount (minimum ₦100)');
        return;
    }

    // Add to wallet
    wallet.balance += amount;
    wallet.transactions.unshift({
        id: 'TXN' + Date.now(),
        type: 'Credit',
        amount: amount,
        date: new Date().toISOString(),
        method: method
    });
    
    localStorage.setItem('wallet', JSON.stringify(wallet));
    updateWalletDisplay();
    updatePaymentWalletBalance();
    closeAddMoneyModal();
    showNotification(`₦${amount.toLocaleString()} added to your wallet!`);
}

function showWalletHistory() {
    if (wallet.transactions.length === 0) {
        showNotification('No transactions yet');
        return;
    }
    
    let history = 'Wallet Transaction History:\n\n';
    wallet.transactions.slice(0, 10).forEach(t => {
        history += `${t.type}: ₦${t.amount.toLocaleString()} - ${new Date(t.date).toLocaleDateString()}\n`;
    });
    alert(history);
}

// Location Functions
function openLocation(location) {
    alert(`Opening ${location} location on Google Maps...\n\nThis would redirect to Google Maps in a production website.`);
}

// Scroll Functions
function scrollToMenu() {
    const menuSection = document.getElementById('menu');
    menuSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Form Submissions
function submitForm(e) {
    e.preventDefault();
    showNotification('Thank you! Your message has been sent.');
    e.target.reset();
}

function subscribeNewsletter(e) {
    e.preventDefault();
    showNotification('Thank you for subscribing!');
    e.target.reset();
}

// Notification
function showNotification(message) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');

    notificationText.textContent = message;
    notification.classList.add('active');

    setTimeout(() => {
        notification.classList.remove('active');
    }, 3000);
}

// Smooth Reveal on Scroll
window.addEventListener('scroll', reveal);

function reveal() {
    var reveals = document.querySelectorAll('.menu-item, .deal-card, .location-card');

    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        var elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
            reveals[i].style.opacity = '1';
            reveals[i].style.transform = 'translateY(0)';
        }
    }
}

// Initialize reveal styles
document.querySelectorAll('.menu-item, .deal-card, .location-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
});

// Trigger initial reveal check
setTimeout(reveal, 100);

// Search Functionality
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const menuItems = document.querySelectorAll('.menu-item');

        menuItems.forEach(item => {
            const name = item.querySelector('h3').textContent.toLowerCase();
            const description = item.querySelector('p').textContent.toLowerCase();

            if (name.includes(searchTerm) || description.includes(searchTerm)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// Close modals on outside click
document.addEventListener('click', function(e) {
    const searchModal = document.getElementById('searchModal');
    const orderModal = document.getElementById('orderModal');
    const cartSidebar = document.getElementById('cartSidebar');
    const paymentModal = document.getElementById('paymentModal');
    const addMoneyModal = document.getElementById('addMoneyModal');

    if (e.target === searchModal) {
        closeSearch();
    }

    if (e.target === orderModal) {
        closeOrderModal();
    }

    if (e.target === cartSidebar) {
        toggleCart();
    }

    if (e.target === paymentModal) {
        closePaymentModal();
    }

    if (e.target === addMoneyModal) {
        closeAddMoneyModal();
    }
});

// Add to cart animation
document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        this.textContent = 'Added!';
        this.style.background = '#28a745';
        
        setTimeout(() => {
            this.textContent = 'Add to Cart';
            this.style.background = '';
        }, 1000);
    });
});

// Newsletter form animation
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const button = this.querySelector('button');
        button.innerHTML = '<i class="fas fa-check"></i>';
        button.style.background = '#28a745';
        
        setTimeout(() => {
            this.reset();
            button.innerHTML = '<i class="fas fa-paper-plane"></i>';
            button.style.background = '';
        }, 2000);
    });
}

// Counter animation for stats
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = Math.floor(target) + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + '+';
        }
    }, 16);
}

// Animate stats on scroll
const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.stat-number').forEach(stat => {
                    const target = parseInt(stat.textContent);
                    animateCounter(stat, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}
