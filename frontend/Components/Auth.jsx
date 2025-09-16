// frontend/Components/Auth.jsx
import React, { useState, useContext } from "react";
import { AuthContext } from "../Store/AuthContext.jsx";
import "../styles/auth.css";

export default function Auth({ mode = "login", onAuthSuccess, onClose }) {
  const { login } = useContext(AuthContext);

  const [isRegister, setIsRegister] = useState(mode === "register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || (isRegister && !name)) {
      setError("Please fill all fields.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        const res = await fetch("/users/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Registration failed");
        }
        // Registration success; now require user to login explicitly
        setError("Registered successfully. Please login.");
        setIsRegister(false);
        setName("");
        setPassword("");
      } else {
        const res = await fetch("/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          // Ensure the specific message is shown when not registered
          throw new Error(data.message || "Login failed");
        }
        // Backend returns { id, name, email }
        login(data);
        onAuthSuccess?.();
        onClose?.();
      }
    } catch (err) {
      setError(err.message === "Login Failed Register First" ? "Login Failed Register First" : err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-backdrop" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isRegister ? "Register" : "Login"}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={submitHandler}>
          {isRegister && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="btn">
            {isRegister ? "Register" : "Login"}
          </button>
        </form>
        <button
          className="btn switch"
          onClick={() => setIsRegister((prev) => !prev)}
        >
          {isRegister ? "Switch to Login" : "Switch to Register"}
        </button>
      </div>
    </div>
  );
}
