// frontend/Components/Checkout.jsx
import React, { useContext } from "react";
import { CartContext } from "../Store/CartContext.jsx";
import "../styles/checkout.css";

export default function Checkout() {
  const { cartItems, totalAmount, clearCart } = useContext(CartContext);

  const handleOrder = () => {
    alert(`Order placed! Total: $${totalAmount.toFixed(2)}`);
    clearCart();
  };

  if (cartItems.length === 0)
    return <p className="center">Your cart is empty.</p>;

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>
      <ul>
        {cartItems.map((item) => (
          <li key={item.id}>
            {item.name} x {item.quantity} = ${(
              item.price * item.quantity
            ).toFixed(2)}
          </li>
        ))}
      </ul>
      <h3>Total: ${totalAmount.toFixed(2)}</h3>
      <button className="btn" onClick={handleOrder}>
        Place Order
      </button>
    </div>
  );
}
