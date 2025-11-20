// Set up logo synchronization
window.utils.setupLogoSync('#currentLogo');

// Display menu items
function displayMenuItems() {
    const menuGrid = document.getElementById('menuGrid');
    const menu = getMenu();
    
    menuGrid.innerHTML = '';
    menu.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        // Prefer stored image data (data URL) if available
        const storedImage = window.utils.getImageFromStorage('menuItem', item.id);
        const imgSrc = storedImage && storedImage.data ? storedImage.data : `../../assets/images/menu/${item.image}`;
        menuItem.innerHTML = `
            <img src="${imgSrc}" alt="${item.name}">
            <div class="menu-item-details">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <p class="price">${formatPHP(item.price)}</p>
                <p class="category">${item.category}</p>
                <div class="menu-actions">
                    <button class="btn btn-edit" onclick="editItem(${item.id})">Edit</button>
                    <button class="btn btn-delete" onclick="deleteItem(${item.id})">Delete</button>
                </div>
            </div>
        `;
        menuGrid.appendChild(menuItem);
    });
}

// Image handling functions
async function handleImageUpload(file, itemId = null) {
    try {
        // Save the image using the utility function
        const imageData = await window.utils.saveImageToStorage(file, 'menuItem', itemId);
        
        // Update preview
        const preview = document.getElementById('imagePreview');
        preview.innerHTML = `<img src="${imageData.data}" alt="Preview">`;
        preview.style.display = 'block';
        
        // Store the filename
        document.getElementById('itemImage').value = imageData.name;
        
        return imageData;
    } catch (error) {
        console.error('Error handling image upload:', error);
        showNotification('Error uploading image. Please try again.');
    }
}

// Modal functions
function openAddItemModal() {
    document.getElementById('modalTitle').textContent = 'Add Menu Item';
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('itemModal').style.display = 'block';
}

function closeItemModal() {
    document.getElementById('itemModal').style.display = 'none';
}

// Edit item
function editItem(id) {
    const menu = getMenu();
    const item = menu.find(i => i.id === id);
    if (item) {
        document.getElementById('modalTitle').textContent = 'Edit Menu Item';
        document.getElementById('itemId').value = item.id;
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemCategory').value = item.category;
        document.getElementById('itemPrice').value = item.price;
        document.getElementById('itemDescription').value = item.description;
        document.getElementById('itemImage').value = item.image;
        // Load stored image preview if available
        const stored = window.utils.getImageFromStorage('menuItem', item.id);
        const preview = document.getElementById('imagePreview');
        if (stored && stored.data) {
            preview.innerHTML = `<img src="${stored.data}" alt="Preview">`;
            preview.style.display = 'block';
        } else {
            preview.innerHTML = '';
            preview.style.display = 'none';
        }
        document.getElementById('itemModal').style.display = 'block';
    }
}

// Delete item
function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        if (deleteMenuItem(id)) {
            displayMenuItems();
        }
    }
}

// Handle form submission
document.getElementById('itemForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const itemData = {
        name: document.getElementById('itemName').value,
        category: document.getElementById('itemCategory').value,
        price: parseFloat(document.getElementById('itemPrice').value),
        description: document.getElementById('itemDescription').value,
        image: document.getElementById('itemImage').value
    };
    
    const itemId = document.getElementById('itemId').value;
    
    try {
        if (itemId) {
            // Update existing item
            itemData.id = parseInt(itemId);
            if (updateMenuItem(itemData)) {
                // Get the image data for the updated item
                const imageData = await window.utils.getImageFromStorage('menuItem', itemData.id);
                if (imageData) {
                    itemData.imageData = imageData.data;
                }
                closeItemModal();
                displayMenuItems();
                showNotification('Menu item updated successfully');
            }
        } else {
            // Add new item
            const newItem = addMenuItem(itemData);
            if (newItem) {
                // If an image was uploaded before creating the item, move it from tmp to the new id
                const moved = window.utils.moveTempMenuItemImageToId(newItem.id);
                if (moved) {
                    const imageData = await window.utils.getImageFromStorage('menuItem', newItem.id);
                    if (imageData) {
                        newItem.imageData = imageData.data;
                    }
                }
                closeItemModal();
                displayMenuItems();
                showNotification('Menu item added successfully');
            }
        }
    } catch (error) {
        console.error('Error saving menu item:', error);
        showNotification('Error saving menu item. Please try again.');
    }
});

// Set up image upload functionality
const dropZone = document.getElementById('imageDropZone');
const fileInput = document.getElementById('itemImageUpload');

dropZone.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        // If editing an existing item, pass its id so the image is stored under that id
        const currentId = document.getElementById('itemId').value;
        const id = currentId ? parseInt(currentId) : null;
        handleImageUpload(file, id);
    }
});

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        const currentId = document.getElementById('itemId').value;
        const id = currentId ? parseInt(currentId) : null;
        handleImageUpload(file, id);
    }
});

// Logo handling functions
function openLogoModal() {
    document.getElementById('logoModal').style.display = 'block';
    document.getElementById('logoPreview').style.display = 'none';
}

function closeLogoModal() {
    document.getElementById('logoModal').style.display = 'none';
}

async function handleLogoUpload(file) {
    try {
        // Save the logo using the utility function
        const imageData = await window.utils.saveImageToStorage(file, 'logo');
        
        // Update preview
        const preview = document.getElementById('logoPreview');
        preview.innerHTML = `<img src="${imageData.data}" alt="Logo Preview">`;
        preview.style.display = 'block';
        
        // Store the file for saving later
        window.logoToSave = file;
        
        return imageData;
    } catch (error) {
        console.error('Error handling logo upload:', error);
        showNotification('Error uploading logo. Please try again.');
    }
}

async function saveLogo() {
    if (window.logoToSave) {
        try {
            // Save the logo
            const imageData = await window.utils.saveImageToStorage(window.logoToSave, 'logo');
            
            // Close the modal
            closeLogoModal();
            showNotification('Logo updated successfully');
            
            // Clear the saved file
            window.logoToSave = null;
        } catch (error) {
            console.error('Error saving logo:', error);
            showNotification('Error saving logo. Please try again.');
        }
    }
}

// Set up logo upload functionality
const logoDropZone = document.getElementById('logoDropZone');
const logoInput = document.getElementById('logoImageUpload');

logoDropZone.addEventListener('click', () => {
    logoInput.click();
});

logoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleLogoUpload(file);
    }
});

logoDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    logoDropZone.classList.add('drag-over');
});

logoDropZone.addEventListener('dragleave', () => {
    logoDropZone.classList.remove('drag-over');
});

logoDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    logoDropZone.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleLogoUpload(file);
    }
});

// Load saved logo if it exists
window.addEventListener('load', function() {
    const savedLogo = localStorage.getItem('restaurantLogo');
    if (savedLogo) {
        try {
            const parsed = JSON.parse(savedLogo);
            if (parsed && parsed.data) {
                const el = document.getElementById('currentLogo');
                if (el) el.src = parsed.data;
            }
        } catch (err) {
            // Fallback: savedLogo might be a raw data URL string
            const el = document.getElementById('currentLogo');
            if (el) el.src = savedLogo;
        }
    }
});

// Image synchronization handler
window.addEventListener('imageUpdate', function(event) {
    const { type, id, imageData } = event.detail;
    
    if (type === 'logo') {
        // Update logo if it's displayed on this page
        const logoImg = document.getElementById('currentLogo');
        if (logoImg) {
            logoImg.src = imageData.data;
        }
    } else if (type === 'menuItem') {
        // Refresh the menu items display
        displayMenuItems();
    }
});

// Handle storage events for cross-tab synchronization
window.addEventListener('storage', function(e) {
    if (e.key === 'restaurantLogo') {
        const logoData = JSON.parse(e.newValue);
        const logoImg = document.getElementById('currentLogo');
        if (logoImg && logoData) {
            logoImg.src = logoData.data;
        }
    } else if (e.key.startsWith('menuItem_image_')) {
        // Refresh the menu items display when any menu item image changes
        displayMenuItems();
    }
});

// Initialize menu display
displayMenuItems();

// Restore sample menu into localStorage (used by admin UI)
function restoreSampleMenu() {
    if (!window.sampleMenu) {
        alert('No sample menu data available.');
        return;
    }
    if (!confirm('This will overwrite current menu items with the sample menu. Continue?')) return;
    try {
        localStorage.setItem('menu', JSON.stringify(window.sampleMenu));
        displayMenuItems();
        showNotification('Sample menu restored.');
    } catch (err) {
        console.error('Error restoring sample menu:', err);
        alert('Failed to restore sample menu. See console for details.');
    }
}