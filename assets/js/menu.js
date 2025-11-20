// Display menu items by category
function displayMenu() {
    const menuContainer = document.getElementById('menuCategories');
    const menu = getMenu();
    
    // Get unique categories
    const categories = [...new Set(menu.map(item => item.category))];
    
    // Display items by category
    categories.forEach(category => {
        const categoryItems = menu.filter(item => item.category === category);
        
        const section = document.createElement('section');
        section.className = 'menu-section';
        section.id = category;
        
        section.innerHTML = `
            <h2>${category}</h2>
            <div class="menu-grid">
                ${categoryItems.map(item => `
                    <div class="menu-item">
                        <img src="${(window.utils.getImageFromStorage('menuItem', item.id) || {}).data || `../../assets/images/menu/${item.image}`}" alt="${item.name}">
                        <div class="menu-item-details">
                            <h3>${item.name}</h3>
                            <p>${item.description}</p>
                            <p class="price">${formatPHP(item.price)}</p>
                            <button class="add-to-cart" onclick="handleAddToCart(${item.id})">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        menuContainer.appendChild(section);
    });
}

// Handle adding item to cart
function handleAddToCart(itemId) {
    const menu = getMenu();
    const item = menu.find(i => i.id === itemId);
    
    if (item) {
        addToCart(item);
        showNotification('Item added to cart!');
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

// Initialize menu display
displayMenu();