import React, { useContext, useEffect, useState } from "react";
import { CartContext } from "../Store/CartContext.jsx";
import logo from "../assets/logo.jpg";
import "../styles/header.css";

export default function Header({ onShowAuth, onShowCart, onGoHome }) {
  const { cartItems } = useContext(CartContext);

  // Calculate total item count safely
  const totalItems = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // Animation state
  const [highlight, setHighlight] = useState(false);

  // Bounce effect when cartItems changes
  useEffect(() => {
    if (cartItems.length === 0) return;
    setHighlight(true);

    const timer = setTimeout(() => setHighlight(false), 300);
    return () => clearTimeout(timer);
  }, [cartItems]);

  return (
    <header className="header">
      <div className="header-left" onClick={onGoHome} role="button" tabIndex={0} onKeyDown={(e)=>{ if(e.key==='Enter'){ onGoHome?.(); } }}>
        <img src={logo} alt="Logo" className="logo" />
        <h1 className="brand">Food Order App</h1>
      </div>
      <div className="header-actions inline">
        <button
          className={`cart-button ${highlight ? "bump" : ""}`}
          onClick={onShowCart}
        >
          Cart
          {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        </button>
        <button className="login-button" onClick={() => onShowAuth("login")}>
          Login
        </button>
        <button className="register-button" onClick={() => onShowAuth("register")}>
          Register
        </button>
      </div>
    </header>
  );
}
