<div align="center">🏗️ BUILDMART
Smart Construction Material Ordering Platform
Build Smarter. Order Faster.

A full-stack web application for browsing construction materials, managing a shopping cart, placing Cash on Delivery orders, and administering orders.




</div>✨ About BuildMart
BuildMart is a construction-material ordering platform designed to make purchasing building materials simple and convenient. Customers can explore available materials, register or log in, add products to their cart, and place orders. Administrators can view dashboard statistics and manage order statuses.
🚀 Main Features
Feature	Description
🏠 Home page	BuildMart landing page and navigation to materials
🧱 Material catalogue	Loads materials from the backend API
🛒 Shopping cart	Add items and manage cart quantities
👤 Customer account	Registration and login
🔐 Authentication	JWT-based login with protected API requests
📦 Checkout	Place orders using Cash on Delivery
📋 My Orders	View the signed-in customer's orders
📊 Admin dashboard	View user, material, order and revenue statistics
🚚 Order management	Admin can update order status
📱 Responsive UI	React interface with shared CSS styling


🧰 Technology Stack
Frontend
- React 19
- Vite
- React Router
- Axios
- CSS
Backend
- Node.js
- Express.js
- MySQL2
- JSON Web Token (JWT)
- bcryptjs
- Multer (dependency included)
Database
- MySQL
📁 Project Structure
smart-construction-materials/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── CartContext.jsx
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Materials.jsx
│       │   ├── Cart.jsx
│       │   ├── Checkout.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── MyOrders.jsx
│       │   ├── AdminDashboard.jsx
│       │   └── ManageMaterials.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── materialRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── adminRoutes.js
│   │   └── uploadRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── database/
│   └── scheme.sql
│
└── README.md
⚙️ Requirements
Install these before running the project:
- Node.js (includes npm)
- MySQL Server
- Visual Studio Code
🖥️ Installation & Setup
1. Download and open the project
Extract the project ZIP file and open the smart-construction-materials folder in VS Code.
2. Set up the MySQL database
Open MySQL Workbench or the MySQL command line and create the database:
CREATE DATABASE buildmart;
USE buildmart;
The backend expects these tables and columns:
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer'
);

CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    image TEXT
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(30) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Placed',
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    material_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (material_id) REFERENCES materials(id)
);
Important: The included database/scheme.sql file is currently empty. The SQL above provides the table structure expected by the backend routes. Run it in the buildmart database before starting the application. Add your construction materials to the materials table to populate the catalogue.

3. Configure the backend
Open a terminal in VS Code:
cd server
npm install
Open server/.env and enter your own MySQL details:
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=buildmart
JWT_SECRET=replace_with_a_long_random_secret
Do not share your real .env values or upload them to GitHub.
4. Start the backend
From the server folder:
npm run dev
The API runs at:
http://localhost:5000
5. Install and start the frontend
Open a second terminal in VS Code:
cd client
npm install
npm run dev
Open the local URL printed by Vite, usually:
http://localhost:5173
Keep both terminal windows running while using the application.
🔌 API Routes
The Express server mounts these route groups:
Method	Endpoint	Purpose
POST	/api/auth/register	Register a customer
POST	/api/auth/login	Log in
GET	/api/materials	Get all materials
POST	/api/orders	Place an authenticated order
GET	/api/orders/my	Get the logged-in customer's orders
GET	/api/admin/stats	Get admin dashboard statistics
GET	/api/admin/orders	Get recent orders for admin
PUT	/api/admin/orders/:id/status	Update an order status


Protected routes require a valid JWT token in the request's Authorization: Bearer <token> header. Admin routes also require an administrator account.
👑 Admin Account
New registrations use the default customer role. To grant administrator access for local development, update the intended account directly in MySQL after registering:
UPDATE users
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
Replace the email with the account you registered. Sign in again after changing the role so a new token is issued.
🧪 Useful Commands
Run these commands from the relevant folder:
Command	Purpose
npm install	Install dependencies
npm run dev	Start Vite frontend / nodemon backend
npm start	Start backend normally
npm run build	Create the frontend production build
npm run lint	Run frontend ESLint checks
npm run preview	Preview the production frontend build


🛠️ Troubleshooting
Backend connection failed
- Confirm the backend terminal is running.
- Check that the backend uses port 5000.
- Check the database settings in server/.env.
Database connection error
- Confirm MySQL Server is running.
- Confirm the buildmart database and required tables exist.
- Check DB_USER, DB_PASSWORD, and DB_NAME.
401 Unauthorized
- Log in again to obtain a valid token.
- Confirm the frontend sends the token in the Authorization header.
- For admin pages, confirm the account has the admin role and sign in again.
Materials are not displayed
- Open http://localhost:5000/api/materials and check the API response.
- Confirm the materials table contains records.
- Check the browser console and backend terminal for errors.
Port 5000 is already in use
- Stop the other process using port 5000, or configure a different backend port and update the frontend API origin in client/src/services/api.js.
🔒 Security Notes
- Keep .env private and never commit database passwords or JWT secrets.
- Use a strong, unique JWT secret.
- Use HTTPS and secure deployment environment variables before deploying publicly.
- Review and validate user input and order quantities before production use.
- The included setup is intended as a development starting point; test authentication, authorization, and database operations before production deployment.
🌱 Future Improvements
- Product search, sorting and category filters
- Wishlist and product reviews
- Online payment gateway integration
- Live order tracking
- Vendor portal and inventory management
- Product image upload and cloud storage
- Email and SMS order notifications
- Automated tests and production deployment
👩‍💻 Developer
BuildMart – Smart Construction Material Ordering Platform

Created as a full-stack web development project using React, Node.js, Express and MySQL.
<div align="center">🏗️ Build Smarter. Order Faster.
Thank you for checking out BuildMart!
</div>


# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
