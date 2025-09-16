// frontend/App.jsx
import { useState } from "react";
import Header from "./Components/Header.jsx";
import Meals from "./Components/Meals.jsx";
import Cart from "./Components/Cart.jsx";
import Auth from "./Components/Auth.jsx";

import AuthContextProvider from "./Store/AuthContext.jsx";
import CartContextProvider from "./Store/CartContext.jsx";

function App() {
  const [authVisible, setAuthVisible] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [cartVisible, setCartVisible] = useState(false);

  return (
    <AuthContextProvider>
      <CartContextProvider>
        <Header
          onShowAuth={(mode = "login") => {
            setAuthMode(mode);
            setAuthVisible(true);
          }}
          onShowCart={() => setCartVisible(true)}
          onGoHome={() => setCartVisible(false)}
        />

        {authVisible && (
          <Auth
            mode={authMode}
            onAuthSuccess={() => setAuthVisible(false)}
            onClose={() => setAuthVisible(false)}
          />
        )}

        <main>
          {cartVisible ? <Cart onClose={() => setCartVisible(false)} /> : <Meals />}
        </main>
      </CartContextProvider>
    </AuthContextProvider>
  );
}

export default App;
