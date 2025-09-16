//pool --> local module, rem --> libraries
import express from 'express';
//express --> popular tool for building web servers and APIs in Node.js 
import bodyParser from 'body-parser';
//body-parser --> used to parse incoming request bodies, making it easy to handle data sent from clients in formats like JSON or URL-encoded
import dotenv from 'dotenv';
//load environmnet variavles from .env file to Node.js process.env object
import pool from './db.js';
import bcrypt from 'bcrypt';
//bcrypt --> tool for hashing passwords.

//tells dotenv library to load environmnet variavles from .env file to Node.js process.env object
dotenv.config();
//initializes a new Express application 
const app = express();
// app object later use to define routes, start the server, and handle requests

//adds body-parser middleware to Express application
app.use(bodyParser.json());

/* CORS (cross-origin Resource sharing)
  browser security mechanism that allows a web server to 
  specify which external origins(domains, protocols, or ports)
  are permitted to access its resources using HTTP requests.
*/
/*
  app.use() = register a middleware that always runs for incoming requests.
  res.setHeader() --> It lets you set a custom header in the HTTP response before sending it back to the client.
  next() --> It tells Express: “Okay, move to the next middleware or route
*/
// CORS middleware
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  // allow all origins
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); //preflight req using options
  // header (Access-Control-Allow-Methods) tells the browser: “Yes, I accept requests with these methods: GET, POST, and OPTIONS.”
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); 
  // allow clients who have header Content-Type in their requests.

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200); // respond to preflight immediately
  }
  /*
  method is OPTIONS "that means the browser is doing a CORS preflight request (not the actual data request yet).
  200 = OK
  quick confirmation
  */

  next();
  //tells Express to move on to the next middleware or route handler
});

// Health checks
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', now: result.rows[0].now });
  } catch (err) {
    console.error('DB health check failed:', err);
    res.status(500).json({ status: 'error', message: err.message });
  }
});


// ----------- USERS -----------
// Register a new user
app.post('/users/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    // Check if user with this email already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, hashedPassword]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error registering user:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Login existing user
app.post('/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user by email
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Login Failed Register First' });
    }

    const user = userResult.rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Successful login
    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    console.error('Error logging in:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});



// ----------- MEALS -----------
app.get('/meals', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu_items');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

app.post('/meals', async (req, res) => {
  try {
    const { name, description, price, image_url } = req.body;
    const result = await pool.query(
      'INSERT INTO menu_items (name, description, price, image_url) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description, price, image_url]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// ----------- ORDERS -----------
// POST /orders - save order in PostgreSQL
app.post('/orders', async (req, res) => {
  console.log('--- Incoming order ---');
  console.log(req.body);

  try {
    const order = req.body?.order;

    // Validate order object
    if (!order || !order.customer || !order.items || order.items.length === 0) {
      console.log('Invalid order data:', req.body);
      return res.status(400).json({ message: 'Missing or invalid order data.' });
    }

    const { customer, items } = order;

    // Validate customer fields
    if (
      !customer.name ||
      !customer.email ||
      !customer.street ||
      !customer['postal-code'] ||
      !customer.city
    ) {
      return res.status(400).json({ message: 'Missing customer info.' });
    }

    // Ensure customer is a registered user
    try {
      const userCheck = await pool.query('SELECT id FROM users WHERE email = $1', [customer.email]);
      if (userCheck.rows.length === 0) {
        return res.status(401).json({ message: 'Only registered users can place orders. Please register or login first.' });
      }
    } catch (err) {
      console.error('User check failed:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    // Compute total price
    const total_price = items.reduce((sum, item) => {
      const amount = item.amount ?? 1; // fallback to 1 if undefined
      return sum + item.price * amount;
    }, 0);

    // Insert into orders table
    const orderResult = await pool.query(
      'INSERT INTO orders (total_price, customer_name, email, street, postal_code, city) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [total_price, customer.name, customer.email, customer.street, customer['postal-code'], customer.city]
    );

    const orderId = orderResult.rows[0].id;

    // Insert each item into order_items table
    for (let item of items) {
      const amount = item.amount ?? 1; // fallback to 1 if missing
      await pool.query(
        'INSERT INTO order_items (order_id, meal_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, item.id, amount, item.price]
      );
    }

    res.status(201).json({ message: 'Order created!', orderId });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



app.get('/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

app.get("/orders/check", async (req, res) => {
  try {
    // Get all orders
    const ordersResult = await pool.query(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );

    const orders = [];

    for (let order of ordersResult.rows) {
      // Get items for this order
      const itemsResult = await pool.query(
        "SELECT oi.*, mi.name FROM order_items oi JOIN menu_items mi ON oi.meal_id = mi.id WHERE oi.order_id = $1",
        [order.id]
      );

      orders.push({
        ...order,
        items: itemsResult.rows.map((item) => ({
          meal_id: item.meal_id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
      });
    }

    res.json({ count: orders.length, sample: orders });
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ message: "Server error" });
  }
});



// 404
app.use((req, res) => res.status(404).json({ message: 'Not found' }));

const PORT = process.env.PORT || 3000; // align with frontend calls
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
