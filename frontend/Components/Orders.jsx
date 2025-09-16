// frontend/Components/Orders.jsx
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../Store/AuthContext.jsx";
import "../styles/orders.css";

export default function Orders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) {
      fetch(`/orders?userId=${user.id}`)
        .then((res) => res.json())
        .then((data) => setOrders(data))
        .catch((err) => console.error(err));
    }
  }, [user]);

  if (!user) return <p>Please login to see orders.</p>;
  if (!orders.length) return <p>No orders placed yet.</p>;

  return (
    <div className="orders">
      <h2>Your Orders</h2>
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            <p>Order ID: {order.id}</p>
            <p>Date: {new Date(order.date).toLocaleString()}</p>
            <p>Total: ${order.total.toFixed(2)}</p>
            <p>Items: {order.items.map((i) => i.name).join(", ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
