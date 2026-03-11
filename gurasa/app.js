/**
 * GURASA FAST FOOD - MANAGEMENT SYSTEM
 * Modern 2026 JavaScript Application
 * 23 Years of Coding Experience - Best Practices Implementation
 */

// ============================================
// DATA STORE (Local Storage)
// ============================================
const DataStore = {
    KEY: 'gurasa_data',
    
    init() {
        if (!localStorage.getItem(this.KEY)) {
            const initialData = {
                production: [],
                sales: [],
                expenses: [],
                settings: {
                    businessName: 'Gurasa Fast Food',
                    currency: '₦'
                }
            };
            localStorage.setItem(this.KEY, JSON.stringify(initialData));
        }
        return this.getData();
    },
    
    getData() {
        return JSON.parse(localStorage.getItem(this.KEY) || '{}');
    },
    
    saveData(data) {
        localStorage.setItem(this.KEY, JSON.stringify(data));
    },
    
    addRecord(type, record) {
        const data = this.getData();
        record.id = Date.now();
        record.createdAt = new Date().toISOString();
        data[type].push(record);
        this.saveData(data);
        return record;
    },
    
    getRecords(type) {
        const data = this.getData();
        return data[type] || [];
    },
    
    getSummary() {
        const data = this.getData();
        const sales = data.sales || [];
        const expenses = data.expenses || [];
        const production = data.production || [];
        
        const totalSales = sales.reduce((sum, s) => sum + (s.quantity * s.unitPrice), 0);
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
        
        return {
            totalProduction: production.reduce((sum, p) => sum + p.quantity, 0),
            totalSales,
            totalExpenses,
            netProfit: totalSales - totalExpenses
        };
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    },
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    },
    
    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    getCurrentDate() {
        return new Date().toISOString().split('T')[0];
    },
    
    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    }
};

// ============================================
// UI MANAGER
// ============================================
const UIManager = {
    init() {
        this.setupNavigation();
        this.setupDateDisplay();
        this.setupForms();
        this.setupFilters();
        this.setupSettings();
        this.setupWallet();
        this.setupRoleSelector();
        this.refreshDashboard();
        this.loadAllRecords();
    },
    
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.section');
        const pageTitle = document.getElementById('pageTitle');
        
        const titles = {
            dashboard: 'Dashboard',
            production: 'Record Production',
            sales: 'Record Sales',
            expenses: 'Record Expenses',
            menu: 'Menu Gallery',
            settings: 'Settings',
            wallet: 'My Wallet',
            order: 'Order Food'
        };
        
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const sectionId = item.dataset.section;
                
                // Update active nav
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
                
                // Update active section
                sections.forEach(section => section.classList.remove('active'));
                document.getElementById(sectionId).classList.add('active');
                
                // Update page title
                pageTitle.textContent = titles[sectionId];
                
                // Refresh data when switching sections
                if (sectionId === 'dashboard') {
                    this.refreshDashboard();
                }
            });
        });
    },
    
    setupDateDisplay() {
        const dateElement = document.getElementById('currentDate');
        const now = new Date();
        dateElement.textContent = now.toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    },
    
    setupForms() {
        // Production Form
        const productionForm = document.getElementById('productionForm');
        productionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const record = {
                productName: document.getElementById('productName').value,
                quantity: parseInt(document.getElementById('quantity').value),
                productionDate: document.getElementById('productionDate').value,
                shift: document.getElementById('shift').value,
                notes: document.getElementById('productionNotes').value,
                recordedBy: 'Manager'
            };
            
            DataStore.addRecord('production', record);
            this.showToast('Production recorded successfully!');
            productionForm.reset();
            this.loadProductionRecords();
            this.refreshDashboard();
        });
        
        // Set default date for production
        document.getElementById('productionDate').value = Utils.getCurrentDate();
        
        // Sales Form
        const salesForm = document.getElementById('salesForm');
        salesForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const record = {
                product: document.getElementById('saleProduct').value,
                quantity: parseInt(document.getElementById('saleQuantity').value),
                unitPrice: parseFloat(document.getElementById('unitPrice').value),
                saleDate: document.getElementById('saleDate').value,
                paymentMethod: document.getElementById('paymentMethod').value,
                customerName: document.getElementById('customerName').value,
                notes: document.getElementById('saleNotes').value
            };
            
            DataStore.addRecord('sales', record);
            this.showToast('Sale recorded successfully!');
            salesForm.reset();
            document.getElementById('saleTotal').textContent = '₦0.00';
            this.loadSalesRecords();
            this.refreshDashboard();
        });
        
        // Sales calculation
        const saleQuantity = document.getElementById('saleQuantity');
        const unitPrice = document.getElementById('unitPrice');
        
        const calculateTotal = () => {
            const qty = parseFloat(saleQuantity.value) || 0;
            const price = parseFloat(unitPrice.value) || 0;
            document.getElementById('saleTotal').textContent = Utils.formatCurrency(qty * price);
        };
        
        saleQuantity.addEventListener('input', calculateTotal);
        unitPrice.addEventListener('input', calculateTotal);
        
        // Set default date for sales
        document.getElementById('saleDate').value = Utils.getCurrentDate();
        
        // Expenses Form
        const expensesForm = document.getElementById('expensesForm');
        expensesForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const record = {
                category: document.getElementById('expenseCategory').value,
                amount: parseFloat(document.getElementById('expenseAmount').value),
                expenseDate: document.getElementById('expenseDate').value,
                vendor: document.getElementById('vendorName').value,
                paymentMethod: document.getElementById('expensePaymentMethod').value,
                description: document.getElementById('expenseDescription').value
            };
            
            DataStore.addRecord('expenses', record);
            this.showToast('Expense recorded successfully!');
            expensesForm.reset();
            this.loadExpenseRecords();
            this.refreshDashboard();
            this.updateExpenseCategories();
        });
        
        // Set default date for expenses
        document.getElementById('expenseDate').value = Utils.getCurrentDate();
    },
    
    setupFilters() {
        document.getElementById('productionFilterDate').addEventListener('change', () => {
            this.loadProductionRecords();
        });
        
        document.getElementById('salesFilterDate').addEventListener('change', () => {
            this.loadSalesRecords();
        });
        
        document.getElementById('expensesFilterDate').addEventListener('change', () => {
            this.loadExpenseRecords();
        });
    },
    
    refreshDashboard() {
        const summary = DataStore.getSummary();
        
        // Update stat cards
        document.getElementById('totalProduction').textContent = summary.totalProduction;
        document.getElementById('totalSales').textContent = Utils.formatCurrency(summary.totalSales);
        document.getElementById('totalExpenses').textContent = Utils.formatCurrency(summary.totalExpenses);
        document.getElementById('netProfit').textContent = Utils.formatCurrency(summary.netProfit);
        
        // Load recent transactions
        this.loadRecentTransactions();
        
        // Update expense categories
        this.updateExpenseCategories();
    },
    
    loadRecentTransactions() {
        const sales = DataStore.getRecords('sales');
        const expenses = DataStore.getRecords('expenses');
        
        const transactions = [
            ...sales.slice(-5).map(s => ({
                type: 'sale',
                title: `${s.product} Sale`,
                amount: s.quantity * s.unitPrice,
                time: s.createdAt
            })),
            ...expenses.slice(-5).map(e => ({
                type: 'expense',
                title: e.category,
                amount: e.amount,
                time: e.createdAt
            }))
        ];
        
        // Sort by time and take latest 5
        transactions.sort((a, b) => new Date(b.time) - new Date(a.time));
        const latest = transactions.slice(0, 5);
        
        const container = document.getElementById('recentTransactions');
        
        if (latest.length === 0) {
            container.innerHTML = `
                <div class="transaction-item">
                    <div class="transaction-details" style="width: 100%; text-align: center; color: var(--color-text-muted);">
                        No transactions yet. Start recording!
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = latest.map(t => `
            <div class="transaction-item">
                <div class="transaction-icon ${t.type}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${t.type === 'sale' 
                            ? '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'
                            : '<path d="M12 2V22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'
                        }
                    </svg>
                </div>
                <div class="transaction-details">
                    <span class="transaction-title">${t.title}</span>
                    <span class="transaction-time">${Utils.getRelativeTime(t.time)}</span>
                </div>
                <span class="transaction-amount ${t.type === 'sale' ? 'positive' : 'negative'}">
                    ${t.type === 'sale' ? '+' : '-'}${Utils.formatCurrency(t.amount)}
                </span>
            </div>
        `).join('');
    },
    
    loadProductionRecords() {
        const filterDate = document.getElementById('productionFilterDate').value;
        let records = DataStore.getRecords('production');
        
        if (filterDate) {
            records = records.filter(r => r.productionDate === filterDate);
        }
        
        // Sort by date descending
        records.sort((a, b) => new Date(b.productionDate) - new Date(a.productionDate));
        
        const tbody = document.getElementById('productionTableBody');
        
        if (records.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--color-text-muted); padding: 40px;">
                        No production records found
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = records.map(r => `
            <tr>
                <td>${Utils.formatDate(r.productionDate)}</td>
                <td>${r.productName}</td>
                <td>${r.quantity}</td>
                <td>${r.shift}</td>
                <td>${r.recordedBy}</td>
            </tr>
        `).join('');
    },
    
    loadSalesRecords() {
        const filterDate = document.getElementById('salesFilterDate').value;
        let records = DataStore.getRecords('sales');
        
        if (filterDate) {
            records = records.filter(r => r.saleDate === filterDate);
        }
        
        // Sort by date descending
        records.sort((a, b) => new Date(b.saleDate) - new Date(a.saleDate));
        
        const tbody = document.getElementById('salesTableBody');
        
        if (records.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 40px;">
                        No sales records found
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = records.map(r => `
            <tr>
                <td>${Utils.formatDate(r.saleDate)}</td>
                <td>${r.product}</td>
                <td>${r.quantity}</td>
                <td>${Utils.formatCurrency(r.unitPrice)}</td>
                <td>${Utils.formatCurrency(r.quantity * r.unitPrice)}</td>
                <td>${r.paymentMethod}</td>
            </tr>
        `).join('');
    },
    
    loadExpenseRecords() {
        const filterDate = document.getElementById('expensesFilterDate').value;
        let records = DataStore.getRecords('expenses');
        
        if (filterDate) {
            records = records.filter(r => r.expenseDate === filterDate);
        }
        
        // Sort by date descending
        records.sort((a, b) => new Date(b.expenseDate) - new Date(a.expenseDate));
        
        const tbody = document.getElementById('expensesTableBody');
        
        if (records.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 40px;">
                        No expense records found
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = records.map(r => `
            <tr>
                <td>${Utils.formatDate(r.expenseDate)}</td>
                <td>${r.category}</td>
                <td>${r.description || '-'}</td>
                <td>${r.vendor || '-'}</td>
                <td>${Utils.formatCurrency(r.amount)}</td>
                <td>${r.paymentMethod}</td>
            </tr>
        `).join('');
    },
    
    updateExpenseCategories() {
        const expenses = DataStore.getRecords('expenses');
        
        // Group by category
        const categories = {};
        expenses.forEach(e => {
            categories[e.category] = (categories[e.category] || 0) + e.amount;
        });
        
        // Calculate total
        const total = Object.values(categories).reduce((sum, val) => sum + val, 0);
        
        // Get top categories (sorted by amount)
        const sorted = Object.entries(categories)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        
        const container = document.getElementById('expenseCategoryBars');
        
        if (sorted.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: var(--color-text-muted); padding: 20px;">
                    No expense data available
                </div>
            `;
            return;
        }
        
        container.innerHTML = sorted.map(([category, amount]) => {
            const percentage = total > 0 ? (amount / total * 100) : 0;
            return `
                <div class="category-bar-item">
                    <span class="category-bar-label">${category}</span>
                    <div class="category-bar-track">
                        <div class="category-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                    <span class="category-bar-value">${Utils.formatCurrency(amount)}</span>
                </div>
            `;
        }).join('');
    },
    
    loadAllRecords() {
        this.loadProductionRecords();
        this.loadSalesRecords();
        this.loadExpenseRecords();
    },
    
    setupSettings() {
        // Admin panel is always visible for admin role
        this.showAdminPanel();
        
        // Product form submission
        const productForm = document.getElementById('productForm');
        productForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const product = {
                name: document.getElementById('newProductName').value,
                price: parseFloat(document.getElementById('newProductPrice').value),
                category: document.getElementById('newProductCategory').value,
                image: document.getElementById('productImagePreview')?.src || null,
                createdAt: new Date().toISOString()
            };
            
            // Save to localStorage
            const data = DataStore.getData();
            if (!data.products) data.products = [];
            data.products.push(product);
            DataStore.saveData(data);
            
            this.showToast('Product added successfully!');
            productForm.reset();
            document.getElementById('imagePreview').innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                </svg>
                <span>Click to upload image</span>
            `;
            this.loadProductPriceList();
        });
        
        // Image preview
        const imageInput = document.getElementById('newProductImage');
        imageInput?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.getElementById('imagePreview');
                    preview.innerHTML = `<img src="${e.target.result}" alt="Preview" id="productImagePreview">`;
                    preview.classList.add('has-image');
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Refresh prices button
        document.getElementById('refreshPricesBtn')?.addEventListener('click', () => {
            this.loadProductPriceList();
        });
        
        // Load initial product list
        this.loadProductPriceList();
        
        // Receipt form
        const receiptForm = document.getElementById('receiptForm');
        receiptForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.printReceipt();
        });
    },
    
    loadProductPriceList() {
        const data = DataStore.getData();
        const products = data.products || [];
        const isAdmin = data.isAdminLoggedIn || false;
        
        // Default products
        const defaultProducts = [
            { name: 'Gurasa', price: 500, category: 'Food', image: null },
            { name: 'Tuwo', price: 400, category: 'Food', image: null },
            { name: 'Fried Rice', price: 1500, category: 'Food', image: null },
            { name: 'Jollof Rice', price: 1200, category: 'Food', image: null },
            { name: 'Pepper Sauce', price: 300, category: 'Sauce', image: null },
            { name: 'Suya Beef', price: 800, category: 'Protein', image: null },
            { name: 'Suya Chicken', price: 700, category: 'Protein', image: null },
            { name: 'Tea', price: 200, category: 'Drink', image: null },
            { name: 'Kunu', price: 250, category: 'Drink', image: null }
        ];
        
        const allProducts = [...defaultProducts, ...products];
        const container = document.getElementById('productPriceList');
        
        if (allProducts.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--color-text-muted); padding: 20px;">No products yet</p>';
            return;
        }
        
        container.innerHTML = allProducts.map((p, index) => `
            <div class="product-price-item">
                <div class="product-price-image">
                    ${p.image 
                        ? `<img src="${p.image}" alt="${p.name}">`
                        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 3h18v18H3z"/>
                            <path d="M3 9h18"/>
                            <path d="M9 21V9"/>
                          </svg>`
                    }
                </div>
                <div class="product-price-info">
                    <div class="product-price-name">${p.name}</div>
                    <div class="product-price-category">${p.category}</div>
                </div>
                <div class="product-price-amount">${Utils.formatCurrency(p.price)}</div>
                ${isAdmin ? `
                <button class="product-price-edit" onclick="UIManager.editProduct(${index})" title="Edit Price">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="product-price-edit" onclick="deleteProduct(${index})" title="Delete Product" style="color: var(--color-error);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
                ` : ''}
            </div>
        `).join('');
    },
    
    editProduct(index) {
        const data = DataStore.getData();
        const products = data.products || [];
        const defaultProducts = [
            { name: 'Gurasa', price: 500, category: 'Food', image: null },
            { name: 'Tuwo', price: 400, category: 'Food', image: null },
            { name: 'Fried Rice', price: 1500, category: 'Food', image: null },
            { name: 'Jollof Rice', price: 1200, category: 'Food', image: null },
            { name: 'Pepper Sauce', price: 300, category: 'Sauce', image: null },
            { name: 'Suya Beef', price: 800, category: 'Protein', image: null },
            { name: 'Suya Chicken', price: 700, category: 'Protein', image: null },
            { name: 'Tea', price: 200, category: 'Drink', image: null },
            { name: 'Kunu', price: 250, category: 'Drink', image: null }
        ];
        
        const allProducts = [...defaultProducts, ...products];
        const product = allProducts[index];
        
        if (product) {
            const newPrice = prompt(`Enter new price for ${product.name}:`, product.price);
            if (newPrice !== null && !isNaN(newPrice)) {
                if (index >= defaultProducts.length) {
                    products[index - defaultProducts.length].price = parseFloat(newPrice);
                    data.products = products;
                } else {
                    this.showToast('Default product prices cannot be changed directly. Add a new product instead.');
                    return;
                }
                DataStore.saveData(data);
                this.loadProductPriceList();
                this.showToast(`Price updated for ${product.name}`);
            }
        }
    },
    
    deleteProduct(index) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        const data = DataStore.getData();
        const products = data.products || [];
        const defaultProductsCount = 9;
        
        if (index >= defaultProductsCount) {
            products.splice(index - defaultProductsCount, 1);
            data.products = products;
            DataStore.saveData(data);
            this.loadProductPriceList();
            this.showToast('Product deleted');
        } else {
            this.showToast('Cannot delete default products');
        }
    },
    
    checkAdminLogin() {
        const data = DataStore.getData();
        if (data.isAdminLoggedIn) {
            this.showAdminPanel();
        } else {
            this.showAdminLogin();
        }
    },
    
    loginAdmin() {
        const data = DataStore.getData();
        data.isAdminLoggedIn = true;
        DataStore.saveData(data);
        this.showAdminPanel();
    },
    
    logoutAdmin() {
        const data = DataStore.getData();
        data.isAdminLoggedIn = false;
        DataStore.saveData(data);
        this.showAdminLogin();
    },
    
    showAdminPanel() {
        // Show admin panel (login section removed)
        const adminPanel = document.getElementById('adminPanel');
        if (adminPanel) {
            adminPanel.style.display = 'block';
        }
    },
    
    showAdminLogin() {
        // Show admin panel directly (no login required)
        this.showAdminPanel();
    },
    
    setupRoleSelector() {
        // Check saved role - default to customer
        const data = DataStore.getData();
        const currentRole = data.currentRole || 'customer';
        
        this.applyRole(currentRole);
        
        // Role button events
        document.getElementById('adminRoleBtn')?.addEventListener('click', () => {
            this.switchRole('admin');
        });
        
        document.getElementById('customerRoleBtn')?.addEventListener('click', () => {
            this.switchRole('customer');
        });
        
        // Setup customer ordering
        this.setupCustomerOrder();
    },
    
    switchRole(role) {
        const data = DataStore.getData();
        data.currentRole = role;
        DataStore.saveData(data);
        
        this.applyRole(role);
        
        // Reset to dashboard when switching
        document.querySelector('[data-section="dashboard"]')?.click();
    },
    
    applyRole(role) {
        const adminBtn = document.getElementById('adminRoleBtn');
        const customerBtn = document.getElementById('customerRoleBtn');
        
        if (role === 'admin') {
            adminBtn?.classList.add('active');
            customerBtn?.classList.remove('active');
            this.checkAdminLoginState();
        } else {
            customerBtn?.classList.add('active');
            adminBtn?.classList.remove('active');
            this.showCustomerFeatures();
        }
    },
    
    checkAdminLoginState() {
        // Admin features always visible for admin role (no password required)
        this.showAdminFeatures();
    },
    
    showAdminFeatures() {
        // Show admin-only nav items
        document.querySelectorAll('.admin-only').forEach(item => {
            item.style.display = 'flex';
        });
        
        // Also show customer features for admin (admin can also order)
        document.querySelectorAll('.customer-only').forEach(item => {
            item.style.display = 'flex';
        });
        
        // Hide customer nav
        document.querySelectorAll('.customer-only').forEach(item => {
            item.style.display = 'flex';
        });
    },
    
    showCustomerFeatures() {
        // Hide admin-only nav items
        document.querySelectorAll('.admin-only').forEach(item => {
            item.style.display = 'none';
        });
        
        // Show customer nav (order and wallet for deposits)
        document.querySelectorAll('.customer-only').forEach(item => {
            item.style.display = 'flex';
        });
    },
    
    setupCustomerOrder() {
        // Load products for ordering
        this.loadOrderProducts();
        this.updateOrderWalletBalance();
        
        // Order form
        document.getElementById('orderForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.placeOrder();
        });
        
        // Load order history
        this.loadOrderHistory();
    },
    
    updateOrderWalletBalance() {
        const data = DataStore.getData();
        const wallet = data.wallet || { balance: 0 };
        document.getElementById('orderWalletBalance').textContent = Utils.formatCurrency(wallet.balance);
    },
    
    placeOrder() {
        const data = DataStore.getData();
        const cart = data.cart || [];
        
        if (cart.length === 0) {
            this.showToast('Your cart is empty!');
            return;
        }
        
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const paymentMethod = document.getElementById('orderPaymentMethod').value;
        
        let subtotal = 0;
        cart.forEach(item => subtotal += item.price * item.qty);
        const total = subtotal + 100;
        
        // Check wallet balance if paying with wallet
        if (paymentMethod === 'wallet') {
            const wallet = data.wallet || { balance: 0 };
            if (wallet.balance < total) {
                this.showToast('Insufficient wallet balance! Please deposit funds.');
                return;
            }
            // Deduct from wallet
            wallet.balance -= total;
            wallet.transactions.push({
                type: 'payment',
                title: `Order Payment - ${customerName}`,
                amount: total,
                date: new Date().toISOString(),
                status: 'completed'
            });
            data.wallet = wallet;
        }
        
        // Calculate estimated time based on items
        const baseTime = 15;
        const itemTime = Math.ceil(cart.length / 3) * 5;
        const estimatedTime = baseTime + itemTime;
        
        // Create order
        if (!data.orders) data.orders = [];
        const orderId = Date.now();
        data.orders.push({
            id: orderId,
            customerName,
            customerPhone,
            items: cart,
            total,
            subtotal,
            serviceFee: 100,
            paymentMethod,
            status: 'pending',
            createdAt: new Date().toISOString(),
            estimatedTime
        });
        
        // Clear cart
        data.cart = [];
        DataStore.saveData(data);
        
        // Update displays
        this.updateCartDisplay();
        this.updateOrderWalletBalance();
        this.loadOrderHistory();
        document.getElementById('orderForm').reset();
        
        // Show waiting time
        this.showWaitingTime(estimatedTime);
        
        // Generate and print receipt
        this.printOrderReceipt(orderId, customerName, cart, subtotal, total, estimatedTime, paymentMethod);
        
        const paymentMsg = paymentMethod === 'wallet' ? 'Paid from wallet!' : 'Payment on delivery!';
        this.showToast(`Order placed! ${paymentMsg}`);
    },
    
    loadOrderProducts() {
        // Add click handlers for menu items in HTML
        const container = document.getElementById('orderProductsGrid');
        
        // Wait for DOM to be ready, then add click listeners
        setTimeout(() => {
            const menuItems = container?.querySelectorAll('.menu-item');
            menuItems?.forEach(item => {
                item.addEventListener('click', () => {
                    const name = item.dataset.product;
                    const price = parseFloat(item.dataset.price);
                    this.addToCartByName(name, price);
                });
            });
        }, 100);
    },
    
    getMenuIcon(category) {
        const icons = {
            'Sauce': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
            'Protein': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7L12 12L22 7L12 2Z"/><path d="M2 17L12 22L22 17"/><path d="M2 12L12 17L22 12"/></svg>',
            'Food': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
            'Drink': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>'
        };
        return icons[category] || icons['Food'];
    },
    
    addToCartByName(name, price) {
        const data = DataStore.getData();
        if (!data.cart) data.cart = [];
        
        const existing = data.cart.find(item => item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            data.cart.push({ name, price, qty: 1 });
        }
        
        DataStore.saveData(data);
        this.updateCartDisplay();
        this.showToast(`Added ${name} to cart!`);
    },
    
    addToCart(productIndex) {
        const data = DataStore.getData();
        if (!data.cart) data.cart = [];
        
        const products = data.products || [];
        const defaultProducts = [
            { name: 'Gurasa', price: 500, category: 'Food' },
            { name: 'Tuwo', price: 400, category: 'Food' },
            { name: 'Fried Rice', price: 1500, category: 'Food' },
            { name: 'Jollof Rice', price: 1200, category: 'Food' },
            { name: 'Pepper Sauce', price: 300, category: 'Sauce' },
            { name: 'Suya Beef', price: 800, category: 'Protein' },
            { name: 'Suya Chicken', price: 700, category: 'Protein' },
            { name: 'Tea', price: 200, category: 'Drink' },
            { name: 'Kunu', price: 250, category: 'Drink' }
        ];
        
        const allProducts = [...defaultProducts, ...products];
        const product = allProducts[productIndex];
        
        // Check if already in cart
        const existing = data.cart.find(item => item.name === product.name);
        if (existing) {
            existing.qty += 1;
        } else {
            data.cart.push({ name: product.name, price: product.price, qty: 1 });
        }
        
        DataStore.saveData(data);
        this.updateCartDisplay();
    },
    
    updateCartDisplay() {
        const data = DataStore.getData();
        const cart = data.cart || [];
        const container = document.getElementById('orderItems');
        
        if (cart.length === 0) {
            container.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            document.getElementById('cartSubtotal').textContent = '₦0';
            document.getElementById('cartTotal').textContent = '₦100';
            return;
        }
        
        let subtotal = 0;
        container.innerHTML = cart.map((item, index) => {
            subtotal += item.price * item.qty;
            return `
                <div class="cart-item">
                    <div>
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-qty">${item.qty} x ${Utils.formatCurrency(item.price)}</div>
                    </div>
                    <div class="cart-item-price">${Utils.formatCurrency(item.price * item.qty)}</div>
                </div>
            `;
        }).join('');
        
        const serviceFee = 100;
        document.getElementById('cartSubtotal').textContent = Utils.formatCurrency(subtotal);
        document.getElementById('cartTotal').textContent = Utils.formatCurrency(subtotal + serviceFee);
    },
    
    placeOrder() {
        const data = DataStore.getData();
        const cart = data.cart || [];
        
        if (cart.length === 0) {
            this.showToast('Your cart is empty!');
            return;
        }
        
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;
        
        let subtotal = 0;
        cart.forEach(item => subtotal += item.price * item.qty);
        const total = subtotal + 100;
        
        // Calculate estimated time based on items (more items = more time)
        const baseTime = 15;
        const itemTime = Math.ceil(cart.length / 3) * 5;
        const estimatedTime = baseTime + itemTime;
        
        // Create order
        if (!data.orders) data.orders = [];
        const orderId = Date.now();
        data.orders.push({
            id: orderId,
            customerName,
            customerPhone,
            items: cart,
            total,
            subtotal,
            serviceFee: 100,
            status: 'pending',
            createdAt: new Date().toISOString(),
            estimatedTime
        });
        
        // Clear cart
        data.cart = [];
        DataStore.saveData(data);
        
        // Update displays
        this.updateCartDisplay();
        this.loadOrderHistory();
        document.getElementById('orderForm').reset();
        
        // Show waiting time
        this.showWaitingTime(estimatedTime);
        
        // Generate and print receipt with waiting time
        this.printOrderReceipt(orderId, customerName, cart, subtotal, total, estimatedTime);
        
        this.showToast('Order placed successfully!');
    },
    
    showWaitingTime(estimatedTime) {
        document.getElementById('waitingTimeCard').style.display = 'flex';
        document.getElementById('estimatedTime').textContent = estimatedTime;
    },
    
    printOrderReceipt(orderId, customerName, items, subtotal, total, estimatedTime, paymentMethod = 'cash') {
        const itemsList = items.map(item => `
            <div class="item">
                <span>${item.name} x${item.qty}</span>
                <span>₦${(item.price * item.qty).toLocaleString()}</span>
            </div>
        `).join('');
        
        const paymentText = paymentMethod === 'wallet' ? 'Wallet Paid' : paymentMethod === 'cash' ? 'Cash on Delivery' : 'Bank Transfer';
        
        const receiptHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Order Receipt - Gurasa Fast Food</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Courier New', monospace; padding: 20px; }
                    .receipt { max-width: 320px; margin: 0 auto; }
                    .header { text-align: center; margin-bottom: 15px; }
                    .header h1 { font-size: 22px; color: #FF6B35; margin-bottom: 3px; }
                    .header p { font-size: 11px; color: #666; }
                    .divider { border-bottom: 1px dashed #ccc; margin: 12px 0; }
                    .info { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 11px; }
                    .order-items { margin: 15px 0; }
                    .item { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; }
                    .total { font-size: 16px; font-weight: bold; text-align: right; margin: 12px 0; }
                    .waiting-time { 
                        background: linear-gradient(135deg, #FF6B35, #E55A2B); 
                        color: white; 
                        padding: 15px; 
                        border-radius: 10px; 
                        text-align: center;
                        margin: 15px 0;
                    }
                    .waiting-time h3 { font-size: 14px; margin-bottom: 5px; }
                    .waiting-time p { font-size: 24px; font-weight: bold; }
                    .payment-status {
                        background: #10B981;
                        color: white;
                        padding: 10px;
                        border-radius: 8px;
                        text-align: center;
                        margin: 10px 0;
                        font-weight: bold;
                    }
                    .footer { text-align: center; font-size: 10px; color: #666; margin-top: 20px; }
                    @media print {
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <h1>🍔 GURASA FAST FOOD</h1>
                        <p>Rigasa, Kaduna</p>
                        <p>Tel: 080-1234-5678</p>
                    </div>
                    <div class="divider"></div>
                    <div class="info">
                        <span>Order #: ${orderId.toString().slice(-6)}</span>
                        <span>${new Date().toLocaleDateString()}</span>
                    </div>
                    <div class="info">
                        <span>Time: ${new Date().toLocaleTimeString()}</span>
                        <span>Customer: ${customerName}</span>
                    </div>
                    <div class="divider"></div>
                    <div class="order-items">
                        ${itemsList}
                    </div>
                    <div class="divider"></div>
                    <div class="item" style="justify-content: space-between;">
                        <span>Subtotal</span>
                        <span>₦${subtotal.toLocaleString()}</span>
                    </div>
                    <div class="item" style="justify-content: space-between;">
                        <span>Service Fee</span>
                        <span>₦100</span>
                    </div>
                    <div class="total">
                        TOTAL: ₦${total.toLocaleString()}
                    </div>
                    <div class="payment-status">
                        ${paymentText}
                    </div>
                    <div class="waiting-time">
                        <h3>⏱️ ESTIMATED WAITING TIME</h3>
                        <p>${estimatedTime} - ${estimatedTime + 5} minutes</p>
                    </div>
                    <div class="divider"></div>
                    <div class="footer">
                        <p>Thank you for choosing Gurasa Fast Food!</p>
                        <p>Please come again</p>
                        <p style="margin-top: 8px; font-size: 9px;">Powered by Gurasa POS System</p>
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                    };
                <\/script>
            </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
    },
    
    loadOrderHistory() {
        const data = DataStore.getData();
        const orders = data.orders || [];
        const container = document.getElementById('orderHistoryList');
        
        if (orders.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--color-text-muted); padding: 20px;">No orders yet</p>';
            return;
        }
        
        // Sort by date descending
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        container.innerHTML = orders.slice(0, 10).map(order => `
            <div class="order-history-item">
                <div class="order-history-info">
                    <h4>Order #${order.id.toString().slice(-4)}</h4>
                    <p>${order.customerName} - ${Utils.formatCurrency(order.total)}</p>
                    <p>${Utils.formatDateTime(order.createdAt)}</p>
                </div>
                <span class="order-history-status ${order.status}">${order.status}</span>
            </div>
        `).join('');
    },
    
    printReceipt() {
        const customer = document.getElementById('receiptCustomer').value || 'Walk-in Customer';
        const items = document.getElementById('receiptItems').value;
        const total = parseFloat(document.getElementById('receiptTotal').value);
        const payment = document.getElementById('receiptPayment').value;
        
        const receiptHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Receipt - Gurasa Fast Food</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Courier New', monospace; padding: 20px; }
                    .receipt { max-width: 300px; margin: 0 auto; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .header h1 { font-size: 24px; color: #FF6B35; margin-bottom: 5px; }
                    .header p { font-size: 12px; color: #666; }
                    .divider { border-bottom: 1px dashed #ccc; margin: 15px 0; }
                    .info { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 12px; }
                    .items { margin: 20px 0; }
                    .item { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 8px; }
                    .total { font-size: 18px; font-weight: bold; text-align: right; margin: 20px 0; }
                    .footer { text-align: center; font-size: 12px; color: #666; margin-top: 30px; }
                    .footer p { margin-bottom: 5px; }
                    @media print {
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <h1>🍔 GURASA</h1>
                        <p>Fast Food Restaurant</p>
                        <p>123 Main Street, Lagos</p>
                        <p>Tel: 080-1234-5678</p>
                    </div>
                    <div class="divider"></div>
                    <div class="info">
                        <span>Customer: ${customer}</span>
                        <span>${new Date().toLocaleDateString()}</span>
                    </div>
                    <div class="info">
                        <span>Time: ${new Date().toLocaleTimeString()}</span>
                        <span>Receipt #${Math.floor(Math.random() * 10000)}</span>
                    </div>
                    <div class="divider"></div>
                    <div class="items">
                        <div class="item">
                            <span>Items</span>
                            <span>${items}</span>
                        </div>
                        <div class="divider"></div>
                        <div class="item">
                            <span>Subtotal</span>
                            <span>₦${total.toLocaleString()}</span>
                        </div>
                        <div class="item">
                            <span>Tax (0%)</span>
                            <span>₦0</span>
                        </div>
                    </div>
                    <div class="total">
                        TOTAL: ₦${total.toLocaleString()}
                    </div>
                    <div class="info">
                        <span>Payment:</span>
                        <span>${payment}</span>
                    </div>
                    <div class="divider"></div>
                    <div class="footer">
                        <p>Thank you for choosing Gurasa Fast Food!</p>
                        <p>Please come again</p>
                        <p style="margin-top: 10px; font-size: 10px;">Powered by Gurasa POS System</p>
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        window.onafterprint = function() {
                            window.close();
                        };
                    };
                <\/script>
            </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        
        this.showToast('Receipt generated and printing...');
    },
    
    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },
    
    setupWallet() {
        // Initialize wallet if not exists
        this.initWallet();
        
        // Update wallet display
        this.updateWalletDisplay();
        
        // Setup modal buttons
        document.getElementById('depositBtn')?.addEventListener('click', () => {
            openModal('depositModal');
        });
        
        document.getElementById('withdrawBtn')?.addEventListener('click', () => {
            openModal('withdrawModal');
        });
        
        document.getElementById('transferBtn')?.addEventListener('click', () => {
            openModal('transferModal');
        });
        
        // Deposit form
        document.getElementById('depositForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = parseFloat(document.getElementById('depositAmount').value);
            const method = document.querySelector('input[name="payment"]:checked').value;
            
            this.processDeposit(amount, method);
            closeModal('depositModal');
            document.getElementById('depositForm').reset();
        });
        
        // Withdraw form
        document.getElementById('withdrawForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = parseFloat(document.getElementById('withdrawAmount').value);
            const bank = document.getElementById('bankName').value;
            const account = document.getElementById('accountNumber').value;
            
            this.processWithdrawal(amount, bank, account);
            closeModal('withdrawModal');
            document.getElementById('withdrawForm').reset();
        });
        
        // Transfer form
        document.getElementById('transferForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = parseFloat(document.getElementById('transferAmount').value);
            const recipient = document.getElementById('recipientWallet').value;
            const note = document.getElementById('transferNote').value;
            
            this.processTransfer(amount, recipient, note);
            closeModal('transferModal');
            document.getElementById('transferForm').reset();
        });
        
        // Filter transactions
        document.getElementById('walletFilter')?.addEventListener('change', () => {
            this.loadWalletTransactions();
        });
    },
    
    initWallet() {
        const data = DataStore.getData();
        if (!data.wallet) {
            data.wallet = {
                balance: 5000, // Initial demo balance
                accountNumber: '2084' + Math.floor(1000 + Math.random() * 9000),
                transactions: [
                    {
                        type: 'deposit',
                        title: 'Initial Deposit',
                        amount: 5000,
                        date: new Date().toISOString(),
                        status: 'completed'
                    }
                ]
            };
            DataStore.saveData(data);
        }
    },
    
    updateWalletDisplay() {
        const data = DataStore.getData();
        const wallet = data.wallet || { balance: 0 };
        
        document.getElementById('walletBalance').textContent = Utils.formatCurrency(wallet.balance);
        document.getElementById('walletAccountNumber').textContent = wallet.accountNumber ? wallet.accountNumber.substring(0, 4) + '****' + wallet.accountNumber.substring(7) : '2084****6789';
        
        this.loadWalletTransactions();
    },
    
    loadWalletTransactions() {
        const data = DataStore.getData();
        const wallet = data.wallet || { transactions: [] };
        const filter = document.getElementById('walletFilter')?.value || 'all';
        
        let transactions = wallet.transactions || [];
        if (filter !== 'all') {
            transactions = transactions.filter(t => t.type === filter);
        }
        
        // Sort by date descending
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        const container = document.getElementById('walletTransactions');
        
        if (transactions.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--color-text-muted); padding: 40px;">No transactions yet</p>';
            return;
        }
        
        container.innerHTML = transactions.map(t => `
            <div class="wallet-transaction">
                <div class="wallet-transaction-icon ${t.type}">
                    ${this.getTransactionIcon(t.type)}
                </div>
                <div class="wallet-transaction-info">
                    <div class="wallet-transaction-title">${t.title}</div>
                    <div class="wallet-transaction-date">${Utils.formatDateTime(t.date)}</div>
                </div>
                <div class="wallet-transaction-amount ${t.type === 'deposit' ? 'positive' : 'negative'}">
                    ${t.type === 'deposit' ? '+' : '-'}${Utils.formatCurrency(t.amount)}
                </div>
            </div>
        `).join('');
    },
    
    getTransactionIcon(type) {
        const icons = {
            deposit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
            withdrawal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
            payment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
            transfer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>'
        };
        return icons[type] || icons.payment;
    },
    
    processDeposit(amount, method) {
        const data = DataStore.getData();
        if (!data.wallet) data.wallet = { balance: 0, transactions: [] };
        
        // Simulate processing delay
        this.showToast('Processing deposit...');
        
        setTimeout(() => {
            data.wallet.balance += amount;
            data.wallet.transactions.push({
                type: 'deposit',
                title: `Deposit via ${method.toUpperCase()}`,
                amount: amount,
                date: new Date().toISOString(),
                status: 'completed',
                method: method
            });
            
            DataStore.saveData(data);
            this.updateWalletDisplay();
            this.showToast(`Successfully deposited ${Utils.formatCurrency(amount)}`);
        }, 1500);
    },
    
    processWithdrawal(amount, bank, account) {
        const data = DataStore.getData();
        if (!data.wallet) {
            this.showToast('Insufficient balance');
            return;
        }
        
        if (amount > data.wallet.balance) {
            this.showToast('Insufficient balance');
            return;
        }
        
        this.showToast('Processing withdrawal...');
        
        setTimeout(() => {
            data.wallet.balance -= amount;
            data.wallet.transactions.push({
                type: 'withdrawal',
                title: `Withdrawal to ${bank}`,
                amount: amount,
                date: new Date().toISOString(),
                status: 'completed',
                account: account
            });
            
            DataStore.saveData(data);
            this.updateWalletDisplay();
            this.showToast(`Successfully withdrew ${Utils.formatCurrency(amount)}`);
        }, 1500);
    },
    
    processTransfer(amount, recipient, note) {
        const data = DataStore.getData();
        if (!data.wallet) {
            this.showToast('Insufficient balance');
            return;
        }
        
        if (amount > data.wallet.balance) {
            this.showToast('Insufficient balance');
            return;
        }
        
        this.showToast('Processing transfer...');
        
        setTimeout(() => {
            data.wallet.balance -= amount;
            data.wallet.transactions.push({
                type: 'transfer',
                title: `Transfer to ${recipient}`,
                amount: amount,
                date: new Date().toISOString(),
                status: 'completed',
                recipient: recipient,
                note: note
            });
            
            DataStore.saveData(data);
            this.updateWalletDisplay();
            this.showToast(`Successfully transferred ${Utils.formatCurrency(amount)} to ${recipient}`);
        }, 1500);
    }
};

// ============================================
// EXPORT FUNCTIONALITY
// ============================================
const ExportManager = {
    init() {
        document.getElementById('exportSalesBtn')?.addEventListener('click', () => {
            this.exportToCSV('sales', DataStore.getRecords('sales'));
        });
        
        document.getElementById('exportExpensesBtn')?.addEventListener('click', () => {
            this.exportToCSV('expenses', DataStore.getRecords('expenses'));
        });
    },
    
    exportToCSV(type, data) {
        if (data.length === 0) {
            UIManager.showToast('No data to export');
            return;
        }
        
        let headers = [];
        let rows = [];
        
        if (type === 'sales') {
            headers = ['Date', 'Product', 'Quantity', 'Unit Price', 'Total', 'Payment Method', 'Customer'];
            rows = data.map(r => [
                r.saleDate,
                r.product,
                r.quantity,
                r.unitPrice,
                r.quantity * r.unitPrice,
                r.paymentMethod,
                r.customerName || ''
            ]);
        } else if (type === 'expenses') {
            headers = ['Date', 'Category', 'Description', 'Vendor', 'Amount', 'Payment Method'];
            rows = data.map(r => [
                r.expenseDate,
                r.category,
                r.description || '',
                r.vendor || '',
                r.amount,
                r.paymentMethod
            ]);
        }
        
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${type}_${Utils.getCurrentDate()}.csv`;
        link.click();
        
        UIManager.showToast(`${type} exported successfully!`);
    }
};

// ============================================
// DOM CONTENT LOADED
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize data store
    DataStore.init();
    
    // Initialize UI
    UIManager.init();
    
    // Initialize export
    ExportManager.init();
    
    // Add some sample data for demonstration
    addSampleData();
});

// ============================================
// SAMPLE DATA (For Demonstration)
// ============================================
function addSampleData() {
    const data = DataStore.getData();
    
    // Only add sample data if empty
    if (data.sales.length === 0 && data.production.length === 0 && data.expenses.length === 0) {
        const today = Utils.getCurrentDate();
        
        // Sample production
        const sampleProduction = [
            { productName: 'Gurasa', quantity: 50, productionDate: today, shift: 'Morning', notes: 'Regular production', recordedBy: 'Manager' },
            { productName: 'Tuwo', quantity: 30, productionDate: today, shift: 'Morning', notes: '', recordedBy: 'Manager' },
            { productName: 'Fried Rice', quantity: 20, productionDate: today, shift: 'Afternoon', notes: 'For weekend', recordedBy: 'Manager' },
            { productName: 'Pepper Sauce', quantity: 25, productionDate: today, shift: 'Morning', notes: 'Fresh sauce', recordedBy: 'Manager' },
            { productName: 'Suya Beef', quantity: 15, productionDate: today, shift: 'Evening', notes: 'Spicy suya', recordedBy: 'Manager' }
        ];
        
        // Sample sales
        const sampleSales = [
            { product: 'Gurasa', quantity: 15, unitPrice: 500, saleDate: today, paymentMethod: 'Cash', customerName: '', notes: '' },
            { product: 'Fried Rice', quantity: 8, unitPrice: 1500, saleDate: today, paymentMethod: 'Transfer', customerName: 'Mr. Ade', notes: '' },
            { product: 'Tuwo', quantity: 10, unitPrice: 400, saleDate: today, paymentMethod: 'POS', customerName: '', notes: '' },
            { product: 'Pepper Sauce', quantity: 5, unitPrice: 300, saleDate: today, paymentMethod: 'Cash', customerName: '', notes: '' },
            { product: 'Suya Beef', quantity: 3, unitPrice: 800, saleDate: today, paymentMethod: 'Transfer', customerName: 'Mr. Musa', notes: '' },
            { product: 'Tea', quantity: 12, unitPrice: 200, saleDate: today, paymentMethod: 'Cash', customerName: '', notes: '' }
        ];
        
        // Sample expenses
        const sampleExpenses = [
            { category: 'Raw Materials', amount: 15000, expenseDate: today, vendor: 'Market Supplier', paymentMethod: 'Cash', description: 'Rice and ingredients' },
            { category: 'Utilities', amount: 5000, expenseDate: today, vendor: 'NEPA', paymentMethod: 'Transfer', description: 'Electricity bill' },
            { category: 'Transport', amount: 2000, expenseDate: today, vendor: 'Dan Achabe', paymentMethod: 'Cash', description: 'Delivery costs' }
        ];
        
        sampleProduction.forEach(p => DataStore.addRecord('production', p));
        sampleSales.forEach(s => DataStore.addRecord('sales', s));
        sampleExpenses.forEach(e => DataStore.addRecord('expenses', e));
    }
}

// ============================================
// KEYBOARD SHORTCUTS (2026 Best Practice)
// ============================================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + 1-4 for navigation
    if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        const sections = ['dashboard', 'production', 'sales', 'expenses'];
        const index = parseInt(e.key) - 1;
        const navItem = document.querySelector(`[data-section="${sections[index]}"]`);
        navItem?.click();
    }
});

// ============================================
// SERVICE WORKER REGISTRATION (PWA Ready)
// ============================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker would be registered here in production
        console.log('Gurasa Fast Food - PWA Ready');
    });
}

// ============================================
// ERROR HANDLING
// ============================================
window.onerror = function(msg) {
    console.error('Application Error:', msg);
};

// ============================================
// GLOBAL FUNCTIONS
// ============================================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        UIManager.showToast('Copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// Make functions available globally
window.openModal = openModal;
window.closeModal = closeModal;
window.copyToClipboard = copyToClipboard;

window.deleteProduct = function(index) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    const data = DataStore.getData();
    const products = data.products || [];
    const defaultProductsCount = 9;
    
    if (index >= defaultProductsCount) {
        products.splice(index - defaultProductsCount, 1);
        data.products = products;
        DataStore.saveData(data);
        UIManager.loadProductPriceList();
        UIManager.showToast('Product deleted');
    } else {
        UIManager.showToast('Cannot delete default products');
    }
};

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled Promise Rejection:', e.reason);
});
