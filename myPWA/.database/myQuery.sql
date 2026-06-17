/*CREATE TABLE IF NOT EXISTS food( --used this format as oppose to Rays because it looks cleaner--
	itemID INTEGER PRIMARY KEY AUTOINCREMENT, --Increments by 1 wheneevr i add my own rows,--
	name TEXT NOT NULL,
	description TEXT,
	price REAL NOT NULL,
	everyday INTERGER DEFAULT 0,  --sets it to 0 if no number inputted, from: https://www.w3schools.com/sql/sql_default.asp--
	occasional INTERGER DEFAULT 0,
	vegetarian INTERGER DEFAULT 0,
	glutenfree INTERGER DEFAULT 0,
	cover_image TEXT,
	appear_on_menu INTEGER DEFAULT 1,
	category TEXT
);

CREATE TABLE IF NOT EXISTS accounts(
	accountID INTEGER PRIMARY KEY AUTOINCREMENT, 
	username TEXT NOT NULL UNIQUE,  
	password TEXT NOT NULL,
	role TEXT NOT NULL DEFAULT 'user'
);

UPDATE food SET name = REPLACE(name, "'", '');*/
/*
CREATE TABLE IF NOT EXISTS pending_orders (
	orderID     INTEGER PRIMARY KEY AUTOINCREMENT,
	username    TEXT NOT NULL,
	itemIDs     TEXT NOT NULL,
	quantities  TEXT NOT NULL,
	pickup_day  TEXT NOT NULL,
	pickup_time TEXT NOT NULL
);*/

ALTER TABLE accounts ADD COLUMN current_order INTEGER DEFAULT NULL;

