
import { useEffect, useState } from "react";
import api from "../services/api";

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get("/orders/my-orders");

            setOrders(response.data.orders || []);
        } catch (err) {
            console.error("My Orders Error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load orders"
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="orders-message">Loading orders...</div>;
    }

    if (error) {
        return <div className="orders-message">{error}</div>;
    }

    return (
        <div className="my-orders-page">
            <h1>My Orders</h1>
            <p>View your construction material orders.</p>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>No Orders Found</h2>
                    <p>You have not placed any orders yet.</p>
                </div>
            ) : (
                orders.map((order) => (
                    <div className="my-order-card" key={order.id}>
                        <div className="order-heading">
                            <h3>Order #{order.id}</h3>
                            <span>{order.status || "Placed"}</span>
                        </div>

                        <p>
                            Date: {
                                order.created_at
                                    ? new Date(order.created_at).toLocaleDateString()
                                    : "Not available"
                            }
                        </p>

                        <h4>Ordered Materials</h4>

                        {order.items?.map((item) => (
                            <div className="order-item" key={item.id}>
                                <span>
                                    Material ID: {item.material_id}
                                </span>
                                <span>Quantity: {item.quantity}</span>
                                <span>
                                    Price: ₹{Number(item.price).toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                ))
            )}
        </div>
    );
}
