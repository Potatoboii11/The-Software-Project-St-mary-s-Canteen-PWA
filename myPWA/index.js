/*
node /workspaces/The-Software-Project-St-mary-s-Canteen-PWA/myPWA/index.js
https://YOUR-CODESPACE-NAME-8000.app.github.dev
*/
// importing modules
const {error} = require("console");
const express = require("express"); //Express server for https requests
const path = require("path"); //node module for file paths
const sqlite3 = require('sqlite3').verbose(); //driver to 'query'(request) data
const app = express(); //creates an instance for the exrpess server
const bcrypt = require('bcrypt');//for hashing

app.use(express.static(path.join(__dirname, "public"))); //tells express to work for every static file inside /public
app.use(express.json()); //makes incomming data to be parsed https://office10am.medium.com/why-your-node-js-app-needs-express-json-a-crucial-middleware-explained-a51ffdcc015d

const dbPath = path.join(__dirname, '.database', 'datasource.db'); //builds a path to my database
const db = new sqlite3.Database(dbPath, (err) => { //starts the database connection.
  if (err) {
    console.error('failed to open database:', err.message);
  } else {
    console.log('connected to SQLite database at', dbPath);
  }
});

app.get("/", function (request, response) {
  response.sendFile(path.join(__dirname, "public/login.html")); //whenever sombody visits the root url (base address), login.html is run first
});

app.post('/api/signup', (req, res) => { //handles user sign up
  const {username, password} = req.body; //unpacking values from arrays (destructuring) to get username and password from the request body https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment

  if (!username || !password) { //checking if a username or password was even inputted, ! can be interperated as not, it returns true if the value is false: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_NOT
    return res.status(400).json({ error: 'Please input a username and password' }); 
  }

  db.get('SELECT username FROM accounts WHERE username = ?',[username], (_, existing) => { //checking if the username already exists in the database, if it does, existing will be an object with the username, if not, it will be undefined, using _ for the error paramaeter beacsue its not used
    if (existing) { //if existing true, add this error to errorList
      return res.status(400).json({ error:'Username already exists'}); //now replaced so doesnt matter: push is the js equivilent of append, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push
    }
    //replaced the loop with this because erits much quicker and cleaner, it uses regex and test to sether anything in that password fits that range: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test
    const upper = /[A-Z]/.test(password);
    const lower = /[a-z]/.test(password);
    const number = /[0-9]/.test(password);
    const special = /[^A-Za-z0-9]/.test(password); // '^' means not, to make the code cleear its saying, not A-Z or a-z or 0-9 https://www.geeksforgeeks.org/javascript/javascript-regexp-abc-expression-2/
    if (!upper || !lower || !number|| !special || password.length < 8 ||password.length > 16) { //this line was changed as upper and lower no longer needed to be counted, js doesnt support chained comparisons like 8 < [num] < 16 because it strictly reads left to right
      return res.status(400).json({ error: 'Password must be 8-16 chars long and have Upper, Lower, number and Special characters' });
    }
    bcrypt.hash(password, 10, (err, hashedPassword) => { //this is how u hash something https://www.npmjs.com/package/bcrypt, 10 is the salt rounds and is how secure and slow the encryption process is
      db.run('INSERT INTO accounts (username, password) VALUES (?, ?)', [username, hashedPassword], function() { 
        res.json({ user: { accountID: this.lastID, username, role: 'user' } }); //the data being inserted into acocutns database
      });
    });
  });
});

app.post('/api/login', (req, res) => { //login code 
  const {username, password} = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Please input a username and password' }); 
  }
  db.get('SELECT * FROM accounts WHERE username = ?', [username], (_, existing) => {
    if (!existing) { 
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    bcrypt.compare(password, existing.password, (err, isMatch) => {
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
    res.json({ user: { accountID: existing.accountID, username: existing.username, role: existing.role } }); //get all the details from the account if login works
    }); 
  });
});

app.post('/api/order/pay', (req, res) => {
  const {username, order, pickupDay, pickupTime} = req.body; 
  if (!username || !order || !pickupDay || !pickupTime) { // || is or operator
    return res.status(400).json({error: 'Please fill in all the fields'});
  }

  const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']; //all the options in the drop down box
  const validTimes = ['08:00','08:15','08:30','08:45','09:00','09:15','09:30','09:45',
    '10:00','10:15','10:30','10:45','11:00','11:15','11:30','11:45',
    '12:00','12:15','12:30','12:45','13:00','13:15','13:30'];

  db.get('SELECT current_order FROM accounts WHERE username = ?', [username], (_, row) => {
    if (row.current_order) { //if they already have an order, reject it
        return res.status(400).json({ error: 'You already have a pending order. Wait for it to be served first.' });
    }
    const counts = {};
    for (const id of order) { counts[id] = (counts[id] || 0) + 1; }
    const uniqueIDs = [...new Set(order)];
    const itemIDs = JSON.stringify(uniqueIDs);
    const quantities = JSON.stringify(uniqueIDs.map(id => counts[id]));

    db.run(
        'INSERT INTO pending_orders (username, itemIDs, quantities, pickup_day, pickup_time) VALUES (?, ?, ?, ?, ?)',
        [username, itemIDs, quantities, pickupDay, pickupTime],
        function(_) {
            const orderID = this.lastID;
            db.run('UPDATE accounts SET current_order = ? WHERE username = ?', [orderID, username], (_) => {
                res.json({ success: true, orderID });
            });
        }
    );
});
});

app.delete('/api/pending-orders/:orderID', (req, res) => {
  const orderID = req.params.orderID; //from url gets orderId
  db.run('UPDATE accounts SET current_order = NULL WHERE current_order = ?',[orderID], (_) => { //changes the accounts order back to null so they can order again
    db.run('DELETE FROM pending_orders WHERE orderID = ?', [orderID], (_) => { 
      res.json({ success: true }); //response
    });
  });
});

app.get('/api/food', (req, res) => {
  const role = req.query.role;
  const sql = role === 'admin' //admin can see all foods
    ? 'SELECT * FROM food ORDER BY name'
    : 'SELECT * FROM food WHERE appear_on_menu = 1 ORDER BY name';
  db.all(sql, (_, rows) => { //runs sql query to get all the foods, I decided to do it in order of title since this is for home page
    res.json(rows);
  });
});

app.get('/api/food/:itemID', (req, res) => {//gets only one game using the gameID of the game through the URL
  const itemID = req.params.itemID;
  const role = req.query.role;
  const sql = role === 'admin'
    ? 'SELECT * FROM food WHERE itemID = ?'
    : 'SELECT * FROM food WHERE itemID = ? AND appear_on_menu = 1';
  db.get(sql, [itemID], (_, row) => {
    res.json(row);
  });
});

app.post('/api/food/:itemID/visibility', (req, res) => { //updates the visibility of the item
  const itemID = req.params.itemID;
  const {appear_on_menu} = req.body;
  db.run('UPDATE food SET appear_on_menu = ? WHERE itemID = ?',[appear_on_menu, itemID], (_) => {
    res.json({ success: true });
  });
});

app.get('/api/order/receipt/:username', (req, res) => {
  const username = req.params.username;
  db.get('SELECT current_order FROM accounts WHERE username = ?', [username], (_, row) => {
    if (!row.current_order) return res.json({ order: null });
    db.get('SELECT * FROM pending_orders WHERE orderID = ?',[row.current_order], (_, order) => {
      res.json({ order});
    });
  });
});

app.get('/api/pending-orders', (req, res) => {
  const sql = `SELECT * FROM pending_orders ORDER BY 
    CASE pickup_day
      WHEN 'Monday' THEN 1
      WHEN 'Tuesday' THEN 2
      WHEN 'Wednesday' THEN 3
      WHEN 'Thursday' THEN 4
      WHEN 'Friday' THEN 5
    END, pickup_time ASC`;
  db.all(sql, (_, rows) => {
    res.json(rows);
  });
});

app.listen(8000, () => console.log("Server is running on Port 8000, visit http://localhost:8000/ or http://127.0.0.1:8000 to access your website") ); //starts the express server 