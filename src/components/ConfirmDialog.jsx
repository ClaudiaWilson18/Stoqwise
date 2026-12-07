import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "./ui";
import "./ConfirmDialog.css";

// Confirmation box. Nothing happens until the user clicks the confirm button.
//
//   <ConfirmDialog
//     open={Boolean(toDelete)}
//     title="Delete product?"
//     message={`Delete "${toDelete?.name}"? This cannot be undone.`}
//     onConfirm={handleConfirm}
//     onCancel={() => setToDelete(null)}
//   />
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onCancel={(e) => {
        // Esc key: let our own state close it.
        e.preventDefault();
        onCancel();
      }}
    >
      <h2 id="confirm-title" className="confirm__title">
        {title}
      </h2>
      <p id="confirm-text" className="confirm__text">{message}</p>
      <div className="confirm__actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" icon={Trash2} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}