// frontend/Components/CartItem.jsx
import React, { useContext } from "react";
import { CartContext } from "../Store/CartContext.jsx";
import "../styles/cartItem.css";

export default function CartItem({ item }) {
  const { addItem, removeItem } = useContext(CartContext);

  return (
    <div className="cart-item">
      <img src={item.image_url} alt={item.name} className="cart-item-image" />
      <div className="cart-item-info">
        <h4>{item.name}</h4>
        <p>${item.price.toFixed(2)}</p>
        <p>Qty: {item.quantity}</p>
      </div>
      <div className="cart-item-actions">
        <button onClick={() => addItem(item)}>+</button>
        <button onClick={() => removeItem(item.id)}>-</button>
      </div>
    </div>
  );
}
