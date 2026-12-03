import { createContext, useContext, useState, useEffect } from 'react';
const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem('cart') || '[]'));
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  
  const addToCart = (item) => setCart(p => {
    const f = p.find(x => x.id === item.id);
    return f ? p.map(x => x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x) : [...p, { ...item, quantity: 1 }];
  });
  const updateQty = (id, q) => q <= 0 ? setCart(p => p.filter(x => x.id !== id)) : setCart(p => p.map(x => x.id === id ? { ...x, quantity: q } : x));
  const clearCart = () => setCart([]);
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  return <CartContext.Provider value={{ cart, addToCart, updateQty, clearCart, total }}>{children}</CartContext.Provider>;
};
export const useCart = () => useContext(CartContext);