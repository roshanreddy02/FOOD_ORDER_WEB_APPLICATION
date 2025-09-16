// frontend/Components/Cart.jsx
import React, { useContext, useState } from "react";
import { CartContext } from "../Store/CartContext.jsx";
import { AuthContext } from "../Store/AuthContext.jsx";
import "../styles/cart.css";

export default function Cart({ onClose }) {
  const { cartItems, removeItem, clearCart, totalAmount, increaseItem, decreaseItem } = useContext(CartContext);
  const { user, isLoggedIn } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [error, setError] = useState(null);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const orderData = {
      order: {
        customer: {
          name: e.target.name.value,
          email: e.target.email.value,
          street: e.target.street.value,
          "postal-code": e.target.postal.value,
          city: e.target.city.value,
        },
        items: cartItems.map((item) => ({
          id: item.id,
          price: Number(item.price),
          amount: item.quantity,
        })),
      },
    };

    try {
      const response = await fetch("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) throw new Error("Failed to place order");

      const result = await response.json();
      console.log("Order saved:", result);

      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !orderPlaced) {
    return (
      <section className="cart-container">
        <div className="cart-header">
          <button className="btn secondary" onClick={onClose}>← Back</button>
        </div>
        <p className="center">Your cart is empty.</p>
      </section>
    );
  }

  return (
    <section className="cart-container">
      <div className="cart-header">
        <button className="btn secondary" onClick={onClose}>← Back</button>
        <h2>Your Cart</h2>
      </div>
      <ul className="cart-items">
        {cartItems.map((item) => (
          <li key={item.id} className="cart-item">
            <img
              src={`frontend/assets/meals/${item.image_url}`}
              alt={item.name}
            />
            <div>
              <h4>{item.name}</h4>
              <p>
                ${Number(item.price).toFixed(2)} x {item.quantity}
              </p>
              <div className="qty-controls">
                <button className="btn small" onClick={() => decreaseItem(item.id)}>-</button>
                <span className="qty">{item.quantity}</span>
                <button className="btn small" onClick={() => increaseItem(item.id)}>+</button>
              </div>
            </div>
            <button className="btn small" onClick={() => removeItem(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="cart-footer">
        <strong>Total: ${Number(totalAmount).toFixed(2)}</strong>
        <button className="btn" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      {!orderPlaced && cartItems.length > 0 && (
        <>
          {isLoggedIn ? (
            <form className="checkout-form" onSubmit={handleOrderSubmit}>
              <h3>Checkout</h3>
              <label>
                Full Name
                <input type="text" name="name" defaultValue={user.name} required />
              </label>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  defaultValue={user.email}
                  required
                  readOnly
                />
              </label>
              <label>
                Street
                <input type="text" name="street" required />
              </label>
              <label>
                Postal Code
                <input type="text" name="postal" required />
              </label>
              <label>
                City
                <input type="text" name="city" required />
              </label>
              <button type="submit" className="btn checkout" disabled={loading}>
                {loading ? "Placing Order..." : "Place Order"}
              </button>
            </form>
          ) : (
            <div className="center">
              <p className="error">
                ⚠️ Please <strong>login</strong> to proceed with checkout.
              </p>
            </div>
          )}
        </>
      )}

      {orderPlaced && <p className="success">✅ Order placed successfully!</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
