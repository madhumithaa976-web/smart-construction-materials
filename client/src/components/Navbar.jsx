import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const nav = useNavigate();

  return (
    <nav className="bg-brand-dark px-6 py-4 flex items-center justify-between shadow-lg sticky top-0 z-50">
      <Link to="/" className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
        <span className="text-brand-yellow">🏗️</span> BuildMart
      </Link>
      <div className="flex items-center gap-6 text-sm font-medium text-gray-300">
        <Link to="/materials" className="hover:text-white transition">Materials</Link>
        <Link to="/cart" className="relative hover:text-white transition flex items-center gap-1">
          Cart 🛒
          {count > 0 && (
            <span className="absolute -top-2 -right-3 bg-brand-orange text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </Link>
        {user && <Link to="/my-orders" className="hover:text-white transition">My Orders</Link>}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin" className="text-brand-yellow hover:text-white transition">Admin</Link>
            <Link to="/admin/materials" className="text-brand-yellow hover:text-white transition">Manage</Link>
          </>
        )}
        {user ? (
          <>
            <span className="hidden md:inline text-white">Hi, {user.name}</span>
            <button
              onClick={() => { logout(); nav('/'); }}
              className="bg-brand-orange text-white px-4 py-2 rounded-md hover:bg-orange-700 transition font-semibold"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-white transition">Login</Link>
            <Link to="/register" className="bg-brand-yellow text-brand-dark px-4 py-2 rounded-md hover:bg-yellow-500 transition font-bold">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}