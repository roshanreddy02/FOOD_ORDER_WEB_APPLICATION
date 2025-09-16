// frontend/hooks/useHttp.js
import { useState } from "react";

export default function useHttp() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendRequest = async (url, method = "GET", body = null, headers = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(url, {
        method,
        body: body ? JSON.stringify(body) : null,
        headers: { "Content-Type": "application/json", ...headers },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed!");
      }

      setLoading(false);
      return data;
    } catch (err) {
      setError(err.message || "Something went wrong!");
      setLoading(false);
      throw err;
    }
  };

  return { loading, error, sendRequest };
}
