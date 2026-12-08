import { motion } from "framer-motion";

// En-tête de page réutilisé par toutes les pages : bandeau, titre, sous-titre et illustration.
// children : boutons ou contenus supplémentaires sous le sous-titre.
function PageHeader({ badgeIcon: BadgeIcon, badge, title, subtitle, illustration, children }) {
  return (
    <motion.header
      className="page-banner"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-banner-text">
        {badge && (
          <span className="chip-badge">
            {BadgeIcon && <BadgeIcon size={14} aria-hidden="true" />} {badge}
          </span>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
      {illustration && <div className="page-banner-art">{illustration}</div>}
    </motion.header>
  );
}

export default PageHeader;
