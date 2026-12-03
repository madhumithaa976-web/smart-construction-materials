
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';

import Home from './pages/Home';
import Materials from './pages/Materials';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import AdminDashboard from './pages/AdminDashboard';

import './App.css';

function Layout() {
    const loc = useLocation();

    // Hide Navbar on these pages
    const hideNav = [
        '/',
        '/materials',
        '/admin',
        '/admindashboard',
        '/login',
        '/register'
    ].includes(loc.pathname) || loc.pathname.startsWith('/admin');

    return (
        <>
            {!hideNav && <Navbar />}

            <Routes>
                {/* Home */}
                <Route path="/" element={<Home />} />

                {/* Customer Pages */}
                <Route path="/materials" element={<Materials />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/my-orders" element={<MyOrders />} />

                {/* Authentication Pages */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Admin Dashboard */}
                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admindashboard"
                    element={<AdminDashboard />}
                />
            </Routes>
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                    <Layout />
                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}
