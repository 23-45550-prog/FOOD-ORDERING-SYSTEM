
const sampleMenu = [
    { id: 1, name: "Chickenjoy", category: "Chicken", price: 199.00, description: "Crispylicious, Juicylicious Chickenjoy", image: "chickenjoy.svg" },
    { id: 2, name: "Jolly Spaghetti", category: "Pasta", price: 149.00, description: "Sweet-style spaghetti with ground meat and hotdog", image: "spaghetti.svg" },
    { id: 3, name: "Yumburger", category: "Burger", price: 49.00, description: "100% pure beef patty with special dressing", image: "yumburger.svg" },
    { id: 4, name: "Burger Steak", category: "Beef", price: 169.00, description: "Beef patty with mushroom gravy", image: "burgersteak.svg" },
    { id: 5, name: "Jolly Crispy Fries", category: "Sides", price: 59.00, description: "Crispy cut french fries", image: "fries.svg" },
    { id: 6, name: "Jolly Hotdog", category: "Burger", price: 75.00, description: "Hotdog sandwich with cheese and ketchup", image: "hotdog.svg" },
    { id: 7, name: "Jolly Burger Deluxe", category: "Burger", price: 89.00, description: "Yumburger with lettuce, tomato, and cheese", image: "burgerdeluxe.svg" },
    { id: 8, name: "Jolly Cheesy Classic", category: "Burger", price: 69.00, description: "Cheesy beef burger with signature sauce", image: "cheesyburger.svg" },
    { id: 9, name: "Jolly Hotdog Classic", category: "Sides", price: 65.00, description: "Classic hotdog with cheese and ketchup", image: "hotdogclassic.svg" },
    { id: 10, name: "Palabok Fiesta", category: "Pasta", price: 120.00, description: "Filipino-style noodles with garlic sauce, pork, shrimp, and egg", image: "palabok.svg" },
    { id: 11, name: "Jolly Macaroni Soup", category: "Sides", price: 55.00, description: "Creamy chicken macaroni soup", image: "macaronisoup.svg" },
    { id: 12, name: "Jolly Sundae", category: "Sides", price: 45.00, description: "Vanilla soft serve with chocolate syrup", image: "sundae.svg" },
    { id: 13, name: "Jolly Twirl", category: "Sides", price: 35.00, description: "Classic vanilla soft serve cone", image: "twirl.svg" },
    { id: 14, name: "Jolly Hot Choco", category: "Sides", price: 40.00, description: "Rich hot chocolate drink", image: "hotchoco.svg" },
    { id: 15, name: "Jolly Float", category: "Sides", price: 55.00, description: "Iced soft drink with vanilla soft serve", image: "float.svg" },
    { id: 16, name: "Jolly Burger Steak Supreme", category: "Beef", price: 199.00, description: "Double beef patty with mushroom gravy and rice", image: "burgersteaksupreme.svg" },
    { id: 17, name: "Jolly Chicken Sandwich", category: "Chicken", price: 109.00, description: "Crispy chicken fillet sandwich with mayo", image: "chickensandwich.svg" },
    { id: 18, name: "Jolly Rice", category: "Sides", price: 30.00, description: "Steamed white rice", image: "rice.svg" },
    { id: 19, name: "Jolly Gravy", category: "Sides", price: 20.00, description: "Signature Jollibee gravy", image: "gravy.svg" },
    { id: 20, name: "Jolly Peach Mango Pie", category: "Sides", price: 39.00, description: "Crispy pie with peach and mango filling", image: "peachmangopie.svg" },
    { id: 21, name: "Jolly Chickenjoy Bucket (6pcs)", category: "Chicken", price: 599.00, description: "6 pieces of Chickenjoy in a bucket", image: "chickenbucket.svg" },
    { id: 22, name: "Jolly Spaghetti Family Pan", category: "Pasta", price: 350.00, description: "Family-size sweet-style spaghetti pan", image: "spaghettipan.svg" },
    { id: 23, name: "Jolly Hot Wings (6pcs)", category: "Chicken", price: 249.00, description: "Crispy hot wings tossed in spicy glaze", image: "hotwings.svg" },
    { id: 24, name: "Creamy Carbonara", category: "Pasta", price: 159.00, description: "Creamy carbonara with bacon and parmesan", image: "carbonara.svg" },
    { id: 25, name: "Berry Halo-Halo", category: "Dessert", price: 89.00, description: "Chilled Filipino shaved ice with mixed fruits and milk", image: "halohalo.svg" }
];

// Initialize menu in localStorage if not present
if (!localStorage.getItem('menu')) {
    localStorage.setItem('menu', JSON.stringify(sampleMenu));
}

// Function to get menu items
function getMenu() {
    return JSON.parse(localStorage.getItem('menu')) || [];
}

// Function to add menu item
function addMenuItem(item) {
    const menu = getMenu();
    item.id = menu.length ? Math.max(...menu.map(i => i.id)) + 1 : 1;
    menu.push(item);
    localStorage.setItem('menu', JSON.stringify(menu));
    return item;
}

// Function to update menu item
function updateMenuItem(item) {
    const menu = getMenu();
    const index = menu.findIndex(i => i.id === item.id);
    if (index !== -1) {
        menu[index] = item;
        localStorage.setItem('menu', JSON.stringify(menu));
        return true;
    }
    return false;
}

// Function to delete menu item
function deleteMenuItem(id) {
    const menu = getMenu();
    const index = menu.findIndex(i => i.id === id);
    if (index !== -1) {
        menu.splice(index, 1);
        localStorage.setItem('menu', JSON.stringify(menu));
        return true;
    }
    return false;
}