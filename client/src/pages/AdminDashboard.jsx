import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  
  const [stats, setStats] = useState({ users: 0, materials: 0, orders: 0, revenue: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // 1. Ensure the user is an admin
    if (!user || user.role !== 'admin') {
      nav('/login');
      return;
    }

    // 2. Fetch dashboard data
    const loadData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/orders')
        ]);
        setStats(statsRes.data);
        setOrders(ordersRes.data.data || ordersRes.data || []);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.response?.data?.message || "Failed to load dashboard. Are you an admin?");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, nav]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/orders/${id}/status`, { status });
      // Update local state instantly
      setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-green-500 font-bold text-xl bg-[#f8f9fa]">Loading Dashboard...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8f9fa]">
        <h2 className="text-2xl font-bold text-red-600 mb-4">{error}</h2>
        <p className="text-gray-600 mb-6">Please log in with an admin account (admin@buildmart.com)</p>
        <Link to="/login" className="bg-[#0f172a] text-white px-6 py-2 rounded">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#f8f9fa] font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0f172a] text-gray-300 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="h-16 flex items-center px-6 text-xl font-bold text-white border-b border-gray-800">
            <span className="text-green-500 mr-2 text-2xl">🛒</span> Store Admin
          </div>
          <nav className="p-4 space-y-2 mt-4">
            <Link to="/admin" className="flex items-center gap-3 bg-green-500 text-white px-4 py-3 rounded-lg font-medium">
              <span>📊</span> Dashboard
            </Link>
            <Link to="/admin/materials" className="flex items-center gap-3 hover:bg-gray-800 px-4 py-3 rounded-lg transition">
              <span>🏭</span> Inventory
            </Link>
          </nav>
        </div>
        <div className="p-4 border-t border-gray-800">
          <button onClick={() => { logout(); nav('/'); }} className="flex items-center gap-3 text-red-400 hover:text-red-300 px-4 py-3 w-full text-left">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="relative w-96">
            <input type="text" placeholder="Search keywords..." className="w-full bg-gray-100 rounded-full py-2 px-4 pl-10 text-sm focus:outline-none" />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold">AD</div>
            <span className="text-sm font-medium text-gray-700">Admin</span>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

          {/* KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-[#f3e8ff] p-6 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Sales</p>
                <h3 className="text-2xl font-bold text-gray-900">₹{Number(stats.revenue).toFixed(2)}</h3>
              </div>
              <div className="text-purple-400 text-3xl">📊</div>
            </div>
            <div className="bg-[#e0f2fe] p-6 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Orders</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.orders}</h3>
              </div>
              <div className="text-blue-400 text-3xl">🛍️</div>
            </div>
            <div className="bg-[#ffedd5] p-6 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Total Users</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.users}</h3>
              </div>
              <div className="text-orange-400 text-3xl">👥</div>
            </div>
            <div className="bg-[#e5e7eb] p-6 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Materials</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.materials}</h3>
              </div>
              <div className="text-gray-500 text-3xl">📦</div>
            </div>
          </div>

          {/* RECENT ORDERS TABLE */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Recent Orders</h2>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-500">No orders yet.</td></tr>
                ) : (
                  orders.map(o => (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-800">#{o.id}</td>
                      <td className="p-4">{o.customer}</td>
                      <td className="p-4 font-semibold">₹{Number(o.total_amount).toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          o.status === 'Delivered' ? 'bg-green-100 text-green-700' : 
                          o.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <select 
                          value={o.status} 
                          onChange={(e) => updateStatus(o.id, e.target.value)}
                          className="border border-gray-300 p-1.5 rounded-md text-sm bg-white focus:ring-2 focus:ring-green-500 outline-none"
                        >
                          {['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}