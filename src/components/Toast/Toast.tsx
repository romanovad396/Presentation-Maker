import { useEffect } from "react";
import styles from "./Toast.module.css";

type ToastProps = {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
};

function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3000);

    return () => {
      clearTimeout(timer);
    };
  }, [message, type, onClose]);

  return <div className={`${styles.toast} ${styles[type]}`}>{message}</div>;
}

export { Toast };
