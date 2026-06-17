/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/
const detailsContainer = document.querySelector('#food-details'); //points to my food details container in the html file so food.js can input stuff into it
const user = JSON.parse(sessionStorage.getItem('user')); //gets the user info from db and parses into object
const role = user.role; //admin, staff or user, used for access control

function getItemId() { //function to get the item id from the url, used to know which food item to render
  const params = new URLSearchParams(window.location.search); //gets id from url https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
  return params.get('id');
}

const searchNavButton = document.querySelector('#search-nav-button');

function renderFood(food) { //similair to rendercard but different format
  const {name, cover_image, price, description, occasional, vegetarian, glutenfree, appear_on_menu, category, itemID} = food;
  const coverImage = document.querySelector('#food-cover');
  coverImage.src = `/images/${cover_image}`;
  coverImage.alt = `Cover for ${name}`;
  
  //made diferently to renderCard because its format.
  detailsContainer.innerHTML = `
    <h2>${name}</h2>
    <p><strong>Price:</strong> ${price}</p>
    <p><strong>Category:</strong> ${category}</p>
    <p><strong>Description:</strong> ${description ?? 'N/A'}</p> <!-- Returns right value when left is Null, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment -->
    <p><strong>Type:</strong> ${occasional=== 1 ? 'Occasional' : 'Everyday'}</p> </p> <!--this is a ternary operator, a good replacement for if statments https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator -->
    <p><strong>Vegeterian:</strong> ${vegetarian=== 1 ? 'Yes': 'No'}</p>
    <p><strong>Gluten Free:</strong> ${glutenfree ===1 ? 'Yes': 'No'}</p>
    <button class="order-btn large" id="add-order-btn">+ Add to Order</button>
  `;
  document.getElementById('add-order-btn').addEventListener('click', () => addToOrder(itemID)); //Since Content Security Policy does not allow inline scripts, button event listeners are used to bypass it.
}

function loadFoods() { //function to load the food item details, called when the page loads
  const id = getItemId();
  fetch(`/api/food/${id}?role=${role}`) //accessing the backend
    .then(res => res.json())
    .then(food => renderFood(food)) //waits for the food item details to be ready before rendering the food item details
}

document.addEventListener('DOMContentLoaded', loadFoods);
searchNavButton.addEventListener('click', () => {
  window.location.href = '/search.html';
});