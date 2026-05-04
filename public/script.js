// Global variables
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// API Base URL
const API_BASE = 'http://localhost:3001/api';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    if (authToken && currentUser) {
        showDashboard();
        loadDashboardData();
    } else {
        showLogin();
    }
    
    setupEventListeners();
});

// Setup event listeners
const setupEventListeners = () => {
    // Auth forms
    document.getElementById('loginFormSubmit').addEventListener('submit', handleLogin);
    document.getElementById('registerFormSubmit').addEventListener('submit', handleRegister);
    document.getElementById('showRegister').addEventListener('click', showRegister);
    document.getElementById('showLogin').addEventListener('click', showLogin);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Navigation
    document.getElementById('dashboardTab').addEventListener('click', () => showTab('dashboard'));
    document.getElementById('sparePartsTab').addEventListener('click', () => showTab('spareParts'));
    document.getElementById('stockInTab').addEventListener('click', () => showTab('stockIn'));
    document.getElementById('stockOutTab').addEventListener('click', () => showTab('stockOut'));
    document.getElementById('reportsTab').addEventListener('click', () => showTab('reports'));

    // Modal buttons
    document.getElementById('addSparePartBtn').addEventListener('click', showSparePartModal);
    document.getElementById('addStockInBtn').addEventListener('click', showStockInModal);
    document.getElementById('addStockOutBtn').addEventListener('click', showStockOutModal);

    // Modal close buttons
    document.getElementById('closeSparePartModal').addEventListener('click', hideSparePartModal);
    document.getElementById('closeStockInModal').addEventListener('click', hideStockInModal);
    document.getElementById('closeStockOutModal').addEventListener('click', hideStockOutModal);

    // Forms
    document.getElementById('sparePartForm').addEventListener('submit', handleAddSparePart);
    document.getElementById('stockInForm').addEventListener('submit', handleAddStockIn);
    document.getElementById('stockOutForm').addEventListener('submit', handleAddStockOut);
};

// Authentication functions
const handleLogin = async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showDashboard();
            loadDashboardData();
        } else {
            alert(data.message || 'Login failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
};

const handleRegister = async (e) => {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password, role }),
        });

        const data = await response.json();

        if (response.ok) {
            alert('Registration successful! Please login.');
            showLogin();
        } else {
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
};

const handleLogout = () => {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    showLogin();
};

// UI Functions
const showLogin = () => {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('dashboard').classList.add('hidden');
};

const showRegister = () => {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
};

const showDashboard = () => {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('userInfo').textContent = `${currentUser.username} (${currentUser.role})`;
};

const showTab = async (tabName) => {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.add('hidden'));

    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => button.classList.remove('active', 'bg-gray-700'));

    // Show selected tab content
    document.getElementById(`${tabName}Content`).classList.remove('hidden');
    document.getElementById(`${tabName}Tab`).classList.add('active', 'bg-gray-700');

    // Load data for the tab
    switch (tabName) {
        case 'dashboard':
            await loadDashboardData();
            break;
        case 'spareParts':
            await loadSpareParts();
            break;
        case 'stockIn':
            await loadStockIn();
            break;
        case 'stockOut':
            await loadStockOut();
            break;
        case 'reports':
            await loadReports();
            break;
    }
};

// Data loading functions
const loadDashboardData = async () => {
    try {
        const response = await fetch(`${API_BASE}/reports/dashboard`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const data = await response.json();
            document.getElementById('totalSpareParts').textContent = data.totalSpareParts;
            document.getElementById('totalStockIn').textContent = data.totalStockInTransactions;
            document.getElementById('totalStockOut').textContent = data.totalStockOutTransactions;
            document.getElementById('lowStockItems').textContent = data.lowStockItems;
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
};

const loadSpareParts = async () => {
    try {
        const response = await fetch(`${API_BASE}/spare-parts`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const spareParts = await response.json();
            renderSparePartsTable(spareParts);
        }
    } catch (error) {
        console.error('Error loading spare parts:', error);
    }
};

const loadStockIn = async () => {
    try {
        const response = await fetch(`${API_BASE}/stock-in`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const stockInRecords = await response.json();
            renderStockInTable(stockInRecords);
        }
    } catch (error) {
        console.error('Error loading stock in records:', error);
    }
};

const loadStockOut = async () => {
    try {
        const response = await fetch(`${API_BASE}/stock-out`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const stockOutRecords = await response.json();
            renderStockOutTable(stockOutRecords);
        }
    } catch (error) {
        console.error('Error loading stock out records:', error);
    }
};

const loadReports = async () => {
    try {
        // Load inventory summary
        const summaryResponse = await fetch(`${API_BASE}/reports/inventory-summary`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (summaryResponse.ok) {
            const summary = await summaryResponse.json();
            renderInventorySummary(summary);
        }

        // Load low stock alert
        const lowStockResponse = await fetch(`${API_BASE}/reports/low-stock`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (lowStockResponse.ok) {
            const lowStock = await lowStockResponse.json();
            renderLowStockAlert(lowStock);
        }
    } catch (error) {
        console.error('Error loading reports:', error);
    }
};

// Render functions
const renderSparePartsTable = (spareParts) => {
    const tbody = document.getElementById('sparePartsTableBody');
    tbody.innerHTML = '';

    spareParts.forEach(part => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${part.name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${part.category}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${part.quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${part.unit_price}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${part.total_price}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${currentUser.role === 'admin' ? `
                    <button onclick="editSparePart(${part.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">Edit</button>
                    <button onclick="deleteSparePart(${part.id})" class="text-red-600 hover:text-red-900">Delete</button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
};

const renderStockInTable = (stockInRecords) => {
    const tbody = document.getElementById('stockInTableBody');
    tbody.innerHTML = '';

    stockInRecords.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.spare_part_name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.category}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.stock_in_quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${record.unit_price}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${new Date(record.stock_in_date).toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
};

const renderStockOutTable = (stockOutRecords) => {
    const tbody = document.getElementById('stockOutTableBody');
    tbody.innerHTML = '';

    stockOutRecords.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.spare_part_name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.stock_out_quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${record.stock_out_unit_price}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$${record.total_price}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.username}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${new Date(record.stock_out_date).toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
};

const renderInventorySummary = (summary) => {
    const container = document.getElementById('inventorySummary');
    container.innerHTML = '';

    summary.forEach(item => {
        const div = document.createElement('div');
        div.className = 'p-3 border rounded';
        div.innerHTML = `
            <h4 class="font-semibold">${item.name}</h4>
            <p class="text-sm text-gray-600">${item.category} - Stock: ${item.current_stock}</p>
            <p class="text-sm text-gray-600">In: ${item.total_stock_in} | Out: ${item.total_stock_out}</p>
        `;
        container.appendChild(div);
    });
};

const renderLowStockAlert = (lowStock) => {
    const container = document.getElementById('lowStockAlert');
    container.innerHTML = '';

    if (lowStock.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No low stock items</p>';
        return;
    }

    lowStock.forEach(item => {
        const div = document.createElement('div');
        div.className = 'p-3 border rounded border-red-200 bg-red-50';
        div.innerHTML = `
            <h4 class="font-semibold text-red-700">${item.name}</h4>
            <p class="text-sm text-red-600">${item.category} - Only ${item.quantity} left!</p>
        `;
        container.appendChild(div);
    });
};

// Modal functions
const showSparePartModal = () => {
    document.getElementById('sparePartModal').classList.remove('hidden');
};

const hideSparePartModal = () => {
    document.getElementById('sparePartModal').classList.add('hidden');
    document.getElementById('sparePartForm').reset();
};

const showStockInModal = async () => {
    await populateSparePartsSelect('stockInSparePart');
    document.getElementById('stockInModal').classList.remove('hidden');
};

const hideStockInModal = () => {
    document.getElementById('stockInModal').classList.add('hidden');
    document.getElementById('stockInForm').reset();
};

const showStockOutModal = async () => {
    await populateSparePartsSelect('stockOutSparePart');
    await populateStockInSelect();
    document.getElementById('stockOutModal').classList.remove('hidden');
};

const hideStockOutModal = () => {
    document.getElementById('stockOutModal').classList.add('hidden');
    document.getElementById('stockOutForm').reset();
};

// Helper functions
const populateSparePartsSelect = async (selectId) => {
    try {
        const response = await fetch(`${API_BASE}/spare-parts`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const spareParts = await response.json();
            const select = document.getElementById(selectId);
            select.innerHTML = '<option value="">Select Spare Part</option>';
            
            spareParts.forEach(part => {
                const option = document.createElement('option');
                option.value = part.id;
                option.textContent = `${part.name} (Stock: ${part.quantity})`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading spare parts for select:', error);
    }
};

const populateStockInSelect = async () => {
    try {
        const response = await fetch(`${API_BASE}/stock-in`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (response.ok) {
            const stockInRecords = await response.json();
            const select = document.getElementById('stockOutStockIn');
            select.innerHTML = '<option value="">Select Stock In Record</option>';
            
            stockInRecords.forEach(record => {
                const option = document.createElement('option');
                option.value = record.id;
                option.textContent = `${record.spare_part_name} - ${new Date(record.stock_in_date).toLocaleDateString()}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading stock in records for select:', error);
    }
};

// Form handlers
const handleAddSparePart = async (e) => {
    e.preventDefault();
    const name = document.getElementById('sparePartName').value;
    const category = document.getElementById('sparePartCategory').value;
    const quantity = parseInt(document.getElementById('sparePartQuantity').value);
    const unit_price = parseFloat(document.getElementById('sparePartPrice').value);

    try {
        const response = await fetch(`${API_BASE}/spare-parts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
            },
            body: JSON.stringify({ name, category, quantity, unit_price }),
        });

        if (response.ok) {
            hideSparePartModal();
            loadSpareParts();
            alert('Spare part added successfully!');
        } else {
            const data = await response.json();
            alert(data.message || 'Failed to add spare part');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
};

const handleAddStockIn = async (e) => {
    e.preventDefault();
    const spare_part_id = parseInt(document.getElementById('stockInSparePart').value);
    const stock_in_quantity = parseInt(document.getElementById('stockInQuantity').value);

    try {
        const response = await fetch(`${API_BASE}/stock-in`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
            },
            body: JSON.stringify({ spare_part_id, stock_in_quantity }),
        });

        if (response.ok) {
            hideStockInModal();
            loadStockIn();
            loadDashboardData(); // Refresh dashboard stats
            alert('Stock in added successfully!');
        } else {
            const data = await response.json();
            alert(data.message || 'Failed to add stock in');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
};

const handleAddStockOut = async (e) => {
    e.preventDefault();
    const spare_part_id = parseInt(document.getElementById('stockOutSparePart').value);
    const stock_in_id = parseInt(document.getElementById('stockOutStockIn').value);
    const stock_out_quantity = parseInt(document.getElementById('stockOutQuantity').value);
    const stock_out_unit_price = parseFloat(document.getElementById('stockOutPrice').value);

    try {
        const response = await fetch(`${API_BASE}/stock-out`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
            },
            body: JSON.stringify({ spare_part_id, stock_in_id, stock_out_quantity, stock_out_unit_price }),
        });

        if (response.ok) {
            hideStockOutModal();
            loadStockOut();
            loadDashboardData(); // Refresh dashboard stats
            alert('Stock out added successfully!');
        } else {
            const data = await response.json();
            alert(data.message || 'Failed to add stock out');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
};

// Admin functions
const deleteSparePart = async (id) => {
    if (confirm('Are you sure you want to delete this spare part?')) {
        try {
            const response = await fetch(`${API_BASE}/spare-parts/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                },
            });

            if (response.ok) {
                loadSpareParts();
                alert('Spare part deleted successfully!');
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to delete spare part');
            }
        } catch (error) {
            alert('Network error. Please try again.');
        }
    }
};