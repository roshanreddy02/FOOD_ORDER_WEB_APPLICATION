import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "../../styles/modal.css";

export default function Modal({ children, open, onClose, className = "" }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      try {
        dialog.showModal?.();
      } catch {
        dialog.setAttribute("open", "");
      }
    } else {
      try {
        dialog.close?.();
      } catch {
        dialog.removeAttribute("open");
      }
    }
  }, [open]);

  return createPortal(
    <dialog ref={dialogRef} className={`modal ${className}`} onClose={onClose}>
      {children}
    </dialog>,
    document.getElementById("modal") || document.body
  );
}
