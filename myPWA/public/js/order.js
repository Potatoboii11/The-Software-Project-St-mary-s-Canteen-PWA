/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/
function getOrder() { //made this function because its easier then repeating this line many times
    return JSON.parse(sessionStorage.getItem('order') || '[]'); //gets the order from session storage, if there is no order it returns an empty array
}

function addToOrder(itemID) {
    const order = getOrder();
    order.push(Number(itemID)); //changing format so === works later
    sessionStorage.setItem('order', JSON.stringify(order)); //saves the order back to session storage after adding the new item
    showPopup();
}

function removeFromOrder(itemID) {
    const order = getOrder();
    const index = order.indexOf(Number(itemID));
    if (index !== -1) order.splice(index, 1); //removes one instance of the item from the order array, if there are multiples it will only remove one, indexOf finds the first instance of the item in the array and splice removes it. https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice
    sessionStorage.setItem('order', JSON.stringify(order)); //saves the order back to session storage after adding the new item
    loadOrderPage(); //refreshes the page after removing so the item gets removed
}

function showPopup() { //when an item is added to the order, a small popup (a toast) shows for a few seconds https://harrisonbroadbent.com/blog/native-js-toast-notifications/
    const popUp = document.getElementById('order-toast');
    popUp.classList.add('show');
    setTimeout(() => popUp.classList.remove('show'), 2000); //setTimeout runs the code after 2000seconjds, in this case, the pop up is removed after 2 seconds by removing 'show' 
}

function renderCard(food, role) { //builds a food card, role param controls whether admin visibility button shows, it is used in both app.js and search.js but it is in order.js so
    const {name, cover_image, price, itemID, appear_on_menu} = food;
    return ` 
        <div class="card" data-id="${itemID}">   <img class="card-image" src="/images/${cover_image}"/>
        ${role === 'admin' ? `<div class="card-visibility ${appear_on_menu ? 'visible' : 'hidden'}" data-item-id="${itemID}">     <img src="/images/${appear_on_menu ? 'PWA - Visible.png' : 'PWA - Hidden.png'}" class="visibility-icon"/>
        </div>` : ''} <div class="card-overlay">
            <div class="card-content">
            <h1 class="card-name">${name}</h1>
            <p class="card-price">$${Number(price).toFixed(2)}</p> <button class="order-btn" data-item-id="${itemID}">+ Add to Order</button>
            </div>
        </div>
        </div>
    `;
}

function renderOrderCard(food, count) { //its like render card but it displays the quantiity of the item.
    const {name, cover_image, price, itemID} = food;
    return `
        <div class="card" data-id="${itemID}">
            <img class="card-image" src="/images/${cover_image}"/>
            <div class="card-count">x${count}</div> <div class="card-overlay">
                <div class="card-content">
                    <h1 class="card-name">${name}</h1>
                    <p class="card-price">$${Number(price).toFixed(2)}</p>
                <button class="order-remove-btn" data-item-id="${itemID}">Remove</button>
            </div>
        </div>
        </div>
    `;
}

function loadOrderPage() {
    const orderContainer = document.getElementById('order-container');
    const order = getOrder();
    const paySection = document.getElementById('pay-section');
    

    if (order.length ===0) { //hides payment section if nothing in cart to stop people from buying with 0 items
        orderContainer.innerHTML = '<p class="empty-order">Your order is empty.</p>';
        if (paySection) paySection.style.display = 'none';
        return;
    }

    fetch('/api/food')
        .then(res => res.json())
        .then(foods => {
            //counting quantity of each item to display x2 or x3 etc.
            const counts = {};
            for (const id of order) {
                counts[id] = (counts[id] || 0) + 1; //dictionary where, if undefined, starts at 0 and adds 1
            }

            const uniqueIDs = [...new Set(order)]; //turns order array into set. Sets store only unique values, so the list will be only unique itemIds,then it is turned back into array with ...new Set() https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set
            const orderFoods = uniqueIDs 
                .map(id => foods.find(f => f.itemID === id)) //matches the ids to the actual food objects in the database
            
            const total = orderFoods.reduce((sum, food) => sum + (food.price * counts[food.itemID]), 0); //multiplies price by quantity for each item and adds them all together
            document.getElementById('order-total').textContent = `Total: $${total.toFixed(2)}`;

            orderContainer.innerHTML = orderFoods.map(food => renderOrderCard(food, counts[food.itemID])).join(''); //applies renderOrderCard to each food item by looping, and then joins them together into one string to be displayed
            paySection.style.display = 'block'; //shows pay section when items are in cart. style.display: https://www.w3schools.com/jsref/prop_style_display.asp
            attachCardHandlers(); //makes cards clickable and wires up order buttons after render

            const removeBtns = document.querySelectorAll('.order-remove-btn');
            for (const btn of removeBtns) { 
                btn.addEventListener('click', (event) => {
                    event.stopPropagation(); //propagation stops the card click from happening as well https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation
                    removeFromOrder(Number(btn.getAttribute('data-item-id'))); //it is converted into number because array is stored as numbers, but data attributes gives a string.
                });
            }
        })
}

document.addEventListener('DOMContentLoaded', () => { //checks if the user already has an order pending or not, if they do, they can only see receipt, that way they can't create multiple orders
    const user = JSON.parse(sessionStorage.getItem('user'));
    const orderContainer = document.getElementById('order-container');
    const paySection = document.getElementById('pay-section');
    if (!orderContainer) return;

    fetch(`/api/order/receipt/${user.username}`)
    .then(res => res.json())
    .then(data => {
        if (data.order) { //checks if there is an order pending
        //show receipt, hide cart
        const o = data.order;
        orderContainer.innerHTML = `
            <div class="pending-row">
            <div class="pending-info">
                <p><strong>Order #${o.orderID} — Pending</strong></p> 
                <p><strong>Items:</strong> ${JSON.parse(o.itemIDs).join(', ')}</p>
                <p><strong>Quantities:</strong> ${JSON.parse(o.quantities).join(', ')}</p>
                <p><strong>Pickup:</strong> ${o.pickup_day} at ${o.pickup_time}</p>
                <p style="color:#14E6DD; margin-top:0.5rem;">Your order is being prepared.Please wait for staff to mark it as served.</p>
            </div>
            </div>
        `;
        paySection.style.display = 'none'; //hides payment section if order is pending so multiple orders cant be created
        } else { //if no order pending, order page is loaded like normal
        loadOrderPage(); 
        setupPayButton();
        }
    })
});

function setupPayButton() {
    const payBtn = document.getElementById('pay-btn'); 
    const errorEl = document.getElementById('pay-error');
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!payBtn) return; 

    payBtn.addEventListener('click', () => { 
        const orderContainer = document.getElementById('order-container'); //when button is clicked, all the requried info is gathered
        const paySection = document.getElementById('pay-section');
        const pickupDay = document.getElementById('pickup-day').value;
        const pickupTime = document.getElementById('pickup-time').value;
        const cardNumber = document.getElementById('card-number').value;
        if (cardNumber.length !== 16) { //basic check on whether card number is valid
        errorEl.textContent = 'Card number must be 16 digits';
        return;
        }
        fetch('/api/order/pay', { //fetch request to create the order in the database
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            username: user.username, 
            order: getOrder(),
            pickupDay,
            pickupTime
        })
        })
        .then(res => res.json()) 
        .then(data => { //waits for response from server
            if (data.error) {
            errorEl.textContent = data.error; 
            } else {
            sessionStorage.removeItem('order'); //clears the order from session storage after successful payment
            orderContainer.innerHTML = ` <div class="pending-row">
                <div class="pending-info">
                    <p><strong>Order #${data.orderID} placed!</strong></p>
                    <p><strong>Pickup:</strong> ${pickupDay} at ${pickupTime}</p>
                    <p class="order-status-msg">Your order is being prepared. please wait for staff to mark it as served.</p>
                </div>
                </div>
            `;
            paySection.style.display = 'none'; //hides the payment section after successful order so another order cant be created
            }
        })
    });
}

function attachCardHandlers() { //makes cards clickable and wires up order buttons after render
    const cards = document.querySelectorAll('.card');
    for (const card of cards) {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            if (id) window.location.href = `/food.html?id=${id}`; //redirects to this url (food.js)
        });
    }
    const orderBtns = document.querySelectorAll('.order-btn');
    for (const btn of orderBtns) {
        btn.addEventListener('click', (event) => {
            event.stopPropagation(); //propagation stops the card click from happening as well
            const id = btn.getAttribute('data-item-id'); //gets the id of item
            addToOrder(id); //sends the item id in the addto order function so it can be added to order
        });
    }
}