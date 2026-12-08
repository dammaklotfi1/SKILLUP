import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// Fenêtre modale réutilisable (confirmation de suppression, informations...).
// - open / onClose : contrôlés par le parent (état "levé")
// - Échap ou clic sur le fond ferme la fenêtre ; le focus va sur la fenêtre à l'ouverture
// - createPortal l'affiche à la fin de <body>, au-dessus de toute la mise en page
function Modal({ open, onClose, title, icon, tone = "primary", children, actions, wide = false }) {
  const dialogRef = useRef(null);
  // On garde la dernière version de onClose dans une ref : l'effet ne dépend que de "open".
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") closeRef.current();
    }
    document.addEventListener("keydown", onKey);
    dialogRef.current?.focus(); // le focus va dans la fenêtre à l'ouverture (accessibilité clavier)
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop-su"
          onMouseDown={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            ref={dialogRef}
            className={`modal-su ${wide ? "is-wide" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="icon-btn modal-close" onClick={onClose} aria-label="Fermer">
              <X size={18} />
            </button>
            {icon && <div className={`modal-icon tone-${tone}`}>{icon}</div>}
            <h2 id="modal-title" className="modal-title">{title}</h2>
            <div className="modal-body-su">{children}</div>
            {actions && <div className="modal-actions">{actions}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default Modal;
