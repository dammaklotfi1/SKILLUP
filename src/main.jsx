import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";

// Bootstrap (grille responsive + utilitaires) puis notre propre système de design
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/app.css";

import App from "./App.jsx";

// Point d'entrée : React prend le contrôle de <div id="root"> dans index.html.
// BrowserRouter active le routage côté client pour toute l'application.
// MotionConfig reducedMotion="user" : si l'utilisateur a demandé moins d'animations
// dans son système, Framer Motion les désactive automatiquement (accessibilité).
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* future : active dès maintenant deux comportements de React Router v7 (supprime les avertissements) */}
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>
);
