import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

import AuthContextProvider from "./Store/AuthContext.jsx";
import CartContextProvider from "./Store/CartContext.jsx";
import UserProgressContextProvider from "./Store/UserProgressContext.jsx";

import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthContextProvider>
      <CartContextProvider>
        <UserProgressContextProvider>
          <App />
        </UserProgressContextProvider>
      </CartContextProvider>
    </AuthContextProvider>
  </React.StrictMode>
);
