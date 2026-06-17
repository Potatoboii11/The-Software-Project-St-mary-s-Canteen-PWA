/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
*/

const usernameInput = document.querySelector('#username') //username location in html
const passwordInput = document.querySelector('#password') //password location in html
const errorE1 = document.querySelector('#auth-error') //points to my error element in the html file so login.js can display errors in it

function authentication(type) {
    const username = usernameInput.value.trim() //removes hidden, leading and trailing whitespaces https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim
    const password = passwordInput.value;
    const url =type=== 'login'? '/api/login' : '/api/signup'; //change api depending on whether login or signup was clicked.

    fetch(url, {//uses url to send request to the correct place on the server
        method: 'POST', //This is required to tell the server that you are sending data not recieving https://medium.com/@douglas.rochedo/how-to-make-a-simple-server-in-express-js-4ae143cf95e5
        headers: { 'Content-Type': 'application/json'}, //Tells it that its a JSON file type
        body: JSON.stringify({username,password}) //The info that is being sent, converted into a flat json string https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify
    })
        .then(res => res.json()) 
        .then(data => { //waits for response from server (data) before continuing
            if (data.error) {
                errorE1.textContent = data.error; //displays error message if login or signup fails
            } else {
                sessionStorage.setItem('user', JSON.stringify(data.user)); //stores user data in session storage so other pages can access it https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
                window.location.href = '/index.html';
            }
    });
}