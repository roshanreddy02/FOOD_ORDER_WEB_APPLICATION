// frontend/Components/MealItem.jsx
import React, { useContext } from "react";
import { CartContext } from "../Store/CartContext.jsx";

export default function MealItem({ id, name, description, price, image }) {
  const { addItem } = useContext(CartContext);

  const handleAdd = () => {
    addItem({
      id,
      name,
      price,
      image_url: image, // ✅ consistent with Cart.jsx
    });
  };

  return (
    <div className="meal-card">
      <img
        src={`frontend/assets/meals/${image}`}
        alt={name}
        className="meal-image"
      />
      <div className="meal-content">
        <h3>{name}</h3>
        <p className="meal-desc">{description}</p>
        <div className="meal-footer">
          <span className="meal-price">${Number(price).toFixed(2)}</span>
          <button className="btn" onClick={handleAdd}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
