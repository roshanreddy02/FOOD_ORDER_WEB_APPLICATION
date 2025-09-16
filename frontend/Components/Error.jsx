import React from "react";
import "../styles/error.css";

export default function Error({ message }) {
  return <p className="error">{message}</p>;
}
