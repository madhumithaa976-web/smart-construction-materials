import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api, { imgUrl } from '../services/api';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const nav = useNavigate();
  
  const taxes = total * 0.18;
  const finalTotal = total + taxes;

  const place = async (e) => {
    e.preventDefault();
    await api.post('/orders', { items: cart.map(c => ({ material_id: c.id, quantity: c.quantity, price: c.price })), address, phone });
    clearCart(); nav('/my-orders');
  };

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col lg:flex-row max-w-6xl mx-auto shadow-2xl">
      <div className="flex-1 p-10 border-r">
        <h2 className="text-xl font-bold mb-6">Payment</h2>
        <div className="border-2 border-[#4b7bec] bg-[#f0f4ff] p-4 rounded-md mb-8 flex justify-between">
          <span>Cash on Delivery</span> <span className="font-bold">COD</span>
        </div>
        <form onSubmit={place} className="space-y-4">
          <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
          <textarea className="w-full p-3 border rounded-md" placeholder="Full Address" value={address} onChange={e => setAddress(e.target.value)} required />
          <input className="w-full p-3 border rounded-md" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} required />
          <button className="w-full bg-[#4b7bec] text-white py-4 rounded-md font-bold text-lg hover:bg-blue-600">Pay now</button>
        </form>
      </div>
      <div className="w-full lg:w-[400px] bg-[#fafafa] p-10">
        <h3 className="font-bold mb-4">Order Summary</h3>
        {cart.map(i => (
          <div key={i.id} className="flex gap-4 mb-4 items-center">
            <img src={imgUrl(i.image_url)} className="w-16 h-16 rounded border" />
            <div className="flex-1"><p className="text-sm font-bold">{i.name}</p><p className="text-xs">Qty: {i.quantity}</p></div>
            <p className="font-semibold">₹{i.price}</p>
          </div>
        ))}
        <div className="border-t pt-4 mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span> <span>₹{total.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Taxes (18%)</span> <span>₹{taxes.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-lg pt-2"><span>Total</span> <span>₹{finalTotal.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
}