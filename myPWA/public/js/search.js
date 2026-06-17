/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/
const container = document.querySelector('#cards-container');
const searchInput = document.querySelector('.wide-search-box input');
const searchButton = document.querySelector('.wide-search-box button');
const sortSelect = document.querySelector('#sort-select');
const categorySelect = document.querySelector('#category-filter');
const queryTerm = document.querySelector('#query-term');
const user = JSON.parse(sessionStorage.getItem('user'));
const role = user.role;
let allfoods = [];

function applyFilters() {
  const searchTerm = searchInput.value.trim().toLowerCase(); //getting the search terms and filters from input
  const selectedCategory = categorySelect.value; 
  const sortBy = sortSelect.value; 
  let filtered = [...allfoods]; //creates a 'shallow' copy of the allFoods array that was made before, so the filters can be applied.

  if (searchTerm) { //filtering and sorting th arrays
    filtered = filtered.filter(food =>
      food.name.toLowerCase().includes(searchTerm) //filtes the food to only include ones matching the search term, case incensitive since toLowerCase(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLocaleLowerCase
    );
  }
  if (selectedCategory !== 'all') { //only filters if its not all
    filtered = filtered.filter(food =>
      food.category.toLowerCase() === selectedCategory.toLowerCase() //filters to matching category, Case sensitive, so i changed it to === to make caseinsensitive:
    );
  }
  filtered.sort((card_comp_1, card_comp_2) => { //sorts the food based on the sortby dropdown, using a custom sort function: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
    if (sortBy === 'Price') 
      return (card_comp_2.price)- (card_comp_1.price); //tripple equals because in js tripple equal checks for both the value and type
    if (sortBy === 'Alphabetical') 
      return (card_comp_2.alphabetical)- (card_comp_1.alphabtical); //old: sortby function: Js.org. (2025). sortBy() | collect.js. [online] Available at: https://collect.js.org/api/sortby.html [Accessed 26 Nov. 2025].
    return 0;
  }); //using the code to make cards clickable here so that it works on only the filtered cards.
    container.innerHTML = filtered.map(f => renderCard(f, role)).join(''); //makes foods into an array of objects and runs renderCard on each one.
    attachCardHandlers(); //makes cards clickable creates up order buttons after render
    attachVisibilityHandlers(); //makes visibility toggle buttons work after render
  queryTerm.textContent = searchTerm; //so it can show the search term used
}

function loadFoods() {
  fetch(`/api/food?role=${role}`) //adding role to fetch request to determine whether the suer can see hidden items or not, access control is done in the backend. The ? is used to add query parameters to the url, in this case the role of the user: https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/GET
    .then(response => response.json())
    .then(food => {
      allfoods = food; //stores the food in a global variable so that the filters can be applied to it without needing to fetch again, improving performance and user experience.
      applyFilters(); 
    });
}

//event listeners for all the buttons
document.addEventListener('DOMContentLoaded', loadFoods);
searchButton.addEventListener('click', applyFilters);
searchInput.addEventListener('keypress', e => { 
  if (e.key === 'Enter') applyFilters(); //having to click the search button after typing in the search box was annoying, so this allows me to just press enter to search, improving user experience. Using keypress to see when enter is pressed: https://developer.mozilla.org/en-US/docs/Web/API/Element/keypress_event
});
sortSelect.addEventListener('change', applyFilters); 
categorySelect.addEventListener('change', applyFilters);