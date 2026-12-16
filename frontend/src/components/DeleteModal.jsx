import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../api/client.js";

export function DeleteModal({ open, onClose, onDeleted, onToast }) {
  const [keyInput, setKeyInput] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setKeyInput("");
      setError("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleDelete() {
    const key = keyInput.trim().toUpperCase();
    if (!key) {
      setError("Masukkan kunci penghapusan.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(`/contributions/${encodeURIComponent(key)}`, { method: "DELETE" });
      onClose();
      await onDeleted();
      onToast("Kontribusi laporan telah dihapus.");
    } catch (err) {
      setError(err.message || "Kunci tidak ditemukan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deleteTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modalbox">
        <h2 id="deleteTitle">Hapus kontribusi laporan</h2>
        <p>
          Masukkan kunci yang muncul setelah mengirim laporan. Hanya kontribusi dengan kunci
          tersebut yang akan dihapus dari basis data.
        </p>
        <label htmlFor="deleteInput" className="fieldtitle">
          Kunci penghapusan
        </label>
        <input
          ref={inputRef}
          id="deleteInput"
          type="text"
          placeholder="JK-..."
          autoComplete="off"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
        />
        {error && (
          <div className="subtle" style={{ color: "#a82c26", marginTop: 8 }} role="alert">
            {error}
          </div>
        )}
        <div className="actions">
          <button type="button" className="btn secondary" onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className="btn danger"
            disabled={submitting}
            onClick={handleDelete}
          >
            {submitting ? "Menghapus..." : "Hapus kontribusi"}
          </button>
        </div>
      </div>
    </div>
  );
}
