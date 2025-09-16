// frontend/store/UserProgressContext.jsx
import React, { createContext, useState } from "react";

const UserProgressContext = createContext({
  progress: "",
  showCart: () => {},
  hideCart: () => {},
  showCheckout: () => {},
  hideCheckout: () => {},
  showRegister: () => {},
  hideRegister: () => {},
  showLogin: () => {},
  hideLogin: () => {}
});

export function UserProgressContextProvider({ children }) {
  const [progress, setProgress] = useState("");

  const value = {
    progress,
    showCart: () => setProgress("cart"),
    hideCart: () => setProgress(""),
    showCheckout: () => setProgress("checkout"),
    hideCheckout: () => setProgress(""),
    showRegister: () => setProgress("register"),
    hideRegister: () => setProgress(""),
    showLogin: () => setProgress("login"),
    hideLogin: () => setProgress("")
  };

  return (
    <UserProgressContext.Provider value={value}>
      {children}
    </UserProgressContext.Provider>
  );
}

export default UserProgressContextProvider;
