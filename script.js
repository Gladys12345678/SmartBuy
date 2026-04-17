// Initial Product Data
const initialProducts = [
    { id: 1, name: 'Phone', price: 10000 },
    { id: 2, name: 'Headphones', price: 1500 },
    { id: 3, name: 'Shoes', price: 2000 }
];

let products = JSON.parse(JSON.stringify(initialProducts));
let wishlist = [];
let selectedProductIds = new Set();
let droppedPrices = new Set(); // Track items that had price drops

// DOM Elements
const budgetInput = document.getElementById('budgetInput');
const showProductsBtn = document.getElementById('showProductsBtn');
const wishlistBtn = document.getElementById('wishlistBtn');
const priceDropBtn = document.getElementById('priceDropBtn');
const productList = document.getElementById('productList');
const wishlistList = document.getElementById('wishlistList');

// Create Alert Notification Element
const alertBox = document.createElement('div');
alertBox.className = 'alert-notification';
document.body.appendChild(alertBox);

let alertTimeout;
function showAlert(message, type = 'info') {
    alertBox.innerHTML = message;
    
    // Change border color based on type
    if (type === 'success') {
        alertBox.style.borderLeftColor = 'var(--secondary)';
    } else if (type === 'warning') {
        alertBox.style.borderLeftColor = 'var(--alert)';
    } else {
        alertBox.style.borderLeftColor = 'var(--primary)';
    }

    alertBox.classList.add('show');
    
    clearTimeout(alertTimeout);
    alertTimeout = setTimeout(() => {
        alertBox.classList.remove('show');
    }, 3500);
}

// Function to render products
function renderProducts(productsToRender) {
    productList.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productList.innerHTML = '<li style="text-align:center; color:var(--text-secondary); padding: 2rem 1rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: 12px;">No products found in this budget.</li>';
        return;
    }

    productsToRender.forEach((product, index) => {
        const li = document.createElement('li');
        li.className = `product-item ${selectedProductIds.has(product.id) ? 'selected' : ''} ${droppedPrices.has(product.id) ? 'price-dropped' : ''}`;
        li.style.animationDelay = `${index * 0.1}s`;
        
        li.innerHTML = `
            <span class="product-name">${product.name}</span>
            <span class="product-price">₹${product.price}</span>
        `;
        
        // Toggle selection on click
        li.addEventListener('click', () => {
            if (selectedProductIds.has(product.id)) {
                selectedProductIds.delete(product.id);
                li.classList.remove('selected');
            } else {
                selectedProductIds.add(product.id);
                li.classList.add('selected');
            }
        });
        
        productList.appendChild(li);
    });
}

// Function to render wishlist
function renderWishlist() {
    wishlistList.innerHTML = '';
    
    if (wishlist.length === 0) {
        wishlistList.innerHTML = '<li style="text-align:center; color:var(--text-secondary); padding: 2rem 1rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: 12px;">Your wishlist is empty.</li>';
        return;
    }

    wishlist.forEach((product, index) => {
        const li = document.createElement('li');
        li.className = 'wishlist-item';
        li.style.animationDelay = `${index * 0.1}s`;
        li.innerHTML = `
            <span class="product-name">${product.name}</span>
            <span class="product-price">₹${product.price}</span>
        `;
        wishlistList.appendChild(li);
    });
}

// Helper to filter and render current view
function refreshProductView() {
    const budget = parseFloat(budgetInput.value);
    if (!isNaN(budget) && budget > 0) {
        renderProducts(products.filter(p => p.price <= budget));
    } else {
        renderProducts(products);
    }
}

// Event Listeners

// Show Products within budget
showProductsBtn.addEventListener('click', () => {
    const budget = parseFloat(budgetInput.value);
    
    if (isNaN(budget) || budget <= 0) {
        showAlert('Please enter a valid budget amount.', 'warning');
        return;
    }
    
    const filteredProducts = products.filter(product => product.price <= budget);
    renderProducts(filteredProducts);
    
    if (filteredProducts.length > 0) {
        showAlert(`Showing products under ₹${budget}`, 'success');
    }
});

// Add to Wishlist
wishlistBtn.addEventListener('click', () => {
    if (selectedProductIds.size === 0) {
        showAlert('Select at least one product to add to wishlist.', 'warning');
        return;
    }
    
    let addedCount = 0;
    
    // Add selected items to wishlist array
    const selectedProducts = products.filter(product => selectedProductIds.has(product.id));
    
    selectedProducts.forEach(product => {
        // Prevent duplicates in wishlist
        if (!wishlist.some(item => item.id === product.id)) {
            wishlist.push({...product}); // Push a copy
            addedCount++;
        }
    });
    
    // Clear selections after adding
    selectedProductIds.clear();
    
    refreshProductView();
    renderWishlist();
    
    if (addedCount > 0) {
        showAlert(`Added ${addedCount} item(s) to your wishlist!`, 'success');
    } else {
        showAlert('Selected items are already in your wishlist.');
    }
});

// Check Price Drop
priceDropBtn.addEventListener('click', () => {
    let priceDropped = false;
    let dropMessages = [];
    
    products = products.map(product => {
        let newPrice = product.price;
        if (product.name === 'Phone' && product.price > 8500) {
            newPrice = 8500;
            priceDropped = true;
            droppedPrices.add(product.id);
            dropMessages.push(`📱 Phone dropped to <b>₹8500</b>`);
        } else if (product.name === 'Headphones' && product.price > 1200) {
            newPrice = 1200;
            priceDropped = true;
            droppedPrices.add(product.id);
            dropMessages.push(`🎧 Headphones dropped to <b>₹1200</b>`);
        }
        return { ...product, price: newPrice };
    });
    
    // Update prices in wishlist
    wishlist = wishlist.map(item => {
        const updatedProduct = products.find(p => p.id === item.id);
        return updatedProduct ? { ...item, price: updatedProduct.price } : item;
    });

    if (priceDropped) {
        showAlert(dropMessages.join('<br>'), 'success');
        refreshProductView();
        renderWishlist();
    } else {
        showAlert('No new price drops available at the moment.');
    }
});

// Allow hitting Enter in the budget input
budgetInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        showProductsBtn.click();
    }
});

// Initial render
renderProducts(products);
renderWishlist();
