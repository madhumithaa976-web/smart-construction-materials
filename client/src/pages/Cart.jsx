import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQty, removeFromCart, total } = useCart();

  if (!cart.length) {
    return (
      <div className="p-12 text-center text-gray-600">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link to="/materials" className="bg-brand-yellow text-brand-dark px-6 py-3 rounded-md font-bold hover:bg-yellow-500 transition">
          Shop Materials
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 mt-8">
      <h1 className="text-3xl font-black text-brand-dark mb-6">Your Cart</h1>
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {cart.map((i) => (
          <div key={i.id} className="flex items-center justify-between p-5 border-b border-gray-100 last:border-0">
            <div>
              <p className="font-bold text-lg text-brand-dark">{i.name}</p>
              <p className="text-gray-500 text-sm">₹{i.price} / {i.unit}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-md">
                <button onClick={() => updateQty(i.id, i.quantity - 1)} className="px-3 py-1 text-gray-600 hover:bg-gray-100">-</button>
                <span className="px-3 font-semibold">{i.quantity}</span>
                <button onClick={() => updateQty(i.id, i.quantity + 1)} className="px-3 py-1 text-gray-600 hover:bg-gray-100">+</button>
              </div>
              <button onClick={() => removeFromCart(i.id)} className="text-red-500 text-sm font-semibold hover:text-red-700">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-between items-center bg-white p-6 rounded-xl shadow-md">
        <p className="text-2xl font-black text-brand-dark">Total: ₹{total.toFixed(2)}</p>
        <Link to="/checkout" className="bg-brand-orange text-white px-8 py-3 rounded-md font-bold hover:bg-orange-700 transition">
          Checkout →
        </Link>
      </div>
    </div>
  );
}