/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/
function loadPendingOrders() {
    const container = document.getElementById('pending-container');

    fetch('/api/pending-orders')
        .then(res => res.json())
        .then(orders => {

        container.innerHTML = orders.map(order => ` <!--formats each pending order with details and a button to mark as served-->
            <div class="pending-row" id="order-${order.orderID}">
            <div class="pending-info">
                <p><strong>order #${order.orderID}</strong></p>
                <p><strong>Username:</strong> ${order.username}</p>
                <p><strong>Items:</strong> ${JSON.parse(order.itemIDs).join(', ')}</p>
                <p><strong>quantities:</strong> ${JSON.parse(order.quantities).join(', ')}</p>
                <p><strong>Pickup:</strong> ${order.pickup_day} at ${order.pickup_time}</p>
            </div>
            <button class="served-btn" data-order-id="${order.orderID}">Order Served</button>
            </div>
        `).join(''); //joins the array of strings into one string to be set as innerHTML

        const servedBtns = document.querySelectorAll('.served-btn'); //selects all the buttons called served-btn
        for (const btn of servedBtns) { //assigns an event listener to each button
            btn.addEventListener('click', () => {
                const orderID = btn.getAttribute('data-order-id');
                fetch(`/api/pending-orders/${orderID}`, { method: 'DELETE' }) //sends delete request to other server
                    .then(res => res.json())
                    .then(() => {
                        document.getElementById(`order-${orderID}`).remove(); //removes the order from the page after it is served
                    });
            });
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const sessionUser = sessionStorage.getItem('user');
    const user = sessionUser ? JSON.parse(sessionUser) : null;

    if (!user || user.role !== 'admin' && user.role !== 'staff') { //blocks them if not signed in or a user
        alert('Access Denied, No Permission');
        window.location.href = '/index.html'; 
        return; 
    }
    loadPendingOrders();
});