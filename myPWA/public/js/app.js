/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/

const container = document.querySelector('#cards-container'); //points to my cards.container in the html file so app.js can input it
const searchNavButton = document.querySelector('#search-nav-button'); //directing search button function to search button in the nav bar
const user = JSON.parse(sessionStorage.getItem('user')); //gets the user info from db and parses into object
const role = user.role; //admin, staff or user, used for access control

function loadFoods() {
  fetch(`/api/food?role=${role}`) 
    .then(response => response.json()) 
    .then(food => { //waits for a response first
      container.innerHTML = food.map(f => renderCard(f, role)).join(''); //makes games into an array of objects and runs renderCard on each one.
      attachCardHandlers(); //makes cards clickable creates up order buttons after render
      attachVisibilityHandlers(); //makes visibility toggle buttons work after render
    })
}

function attachVisibilityHandlers() { //creates the admin visibility toggle buttons after cards are rendered, before it was within load foods, but this created code that wasd too long so i added it as a seperate function and then it can implemented into search.js as well.
  if (role !== 'admin') return; 
  const visibilityBtns = document.querySelectorAll('.card-visibility'); //selects all the buttons ina list
  for (const btn of visibilityBtns) { //the button is then looped through and each time an event listiner is added.
    btn.addEventListener('click', (event) => {
      event.stopPropagation(); //propagation stops the card click code from running when only the visibility button is clicked https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation
      const itemID = btn.getAttribute('data-item-id'); //item id is recorded to know which item's database is being updated
      const newValue = btn.classList.contains('visible') ? 0 : 1; //checks whether the button is currently visible or hidden, and toggles between 0 and 1. Contains: https://www.geeksforgeeks.org/javascript/how-to-check-the-given-element-has-the-specified-class-in-javascript/
      fetch(`/api/food/${itemID}/visibility`, { //fetch request to update appear_on_menu
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appear_on_menu: newValue })
      })

      btn.classList.toggle('visible'); //if the button is currently visible, it will be hidden, and if it is currently hidden, it will be visible. toggle: https://www.geeksforgeeks.org/javascript/how-to-toggle-a-class-in-javascript/
      btn.classList.toggle('hidden');
      const img = btn.querySelector('.visibility-icon'); //gets the image inside the button
      img.src = `/images/${newValue ? 'PWA - Visible.png' : 'PWA - Hidden.png'}`; //swaps image based on new value
      img.alt = newValue ? 'Visible' : 'Hidden'; ///this is a ternary operator, a good replacement for if statments https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator
    });
  }
}

document.addEventListener('DOMContentLoaded', loadFoods); //function for button to go to search page
searchNavButton.addEventListener('click', () => { 
  window.location.href = '/search.html'; //redirects to search page
});


const pendingOrdersbtn = document.getElementById('pending-link'); //makes the pending orders button visible for staff and admin
if (user.role === 'admin' || user.role === 'staff') {
  pendingOrdersbtn.style.display = 'block'; //makes the pending orders button visible for staff and admin, block is used to make it visible, none is used to hide it.  https://www.w3schools.com/jsref/prop_style_display.asp
}