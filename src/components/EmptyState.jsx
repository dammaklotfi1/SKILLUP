import { motion } from "framer-motion";
import { Inbox } from "lucide-react";

// Affiché lorsqu'une liste est vide (aucun résultat, aucun favori, aucune tâche).
// icon : composant d'icône Lucide · children : bouton ou lien sous le message.
function EmptyState({ icon: Icon = Inbox, title, text, children, compact = false }) {
  return (
    <motion.div
      className={`empty-su ${compact ? "is-compact" : ""}`}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <span className="empty-ico"><Icon size={compact ? 22 : 28} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </motion.div>
  );
}

export default EmptyState;
