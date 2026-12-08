import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import campusImage from "../../assets/campus.jpg";

// ============================================================================
// Arrière-plan plein écran (couche 1) : la photo aérienne du campus, toujours visible.
// - Monté une seule fois dans Layout : il ne se recharge pas quand on change de page.
// - "map"  (Accueil) : carte interactive, zoom piloté par la caméra (clic sur un marqueur).
// - "dim"  (autres pages) : assombri derrière l'espace de travail flottant.
// - Les marqueurs de l'Accueil sont rendus DANS la boîte .world-frame (même repère que l'image)
//   grâce à un portail React : ils restent alignés quelle que soit la taille de l'écran.
// ============================================================================

// Positions d'éléments de la photo (en % de l'image) pour les effets lumineux animés.
const FX = {
  cap: { x: 67, y: 15.5 },      // toque de diplômé flottante
  fountain: { x: 53.4, y: 63.5 },
  trophy: { x: 73.3, y: 54 },
};

// Lucioles : positions fixes (calculées une fois).
const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: 30 + ((i * 53) % 68),
  size: 2 + (i % 3),
  delay: (i % 9) * 1.1,
  duration: 10 + (i % 6) * 2,
}));
const STARS = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 41 + 7) % 100,
  top: (i * 17) % 26,
  delay: (i % 8) * 0.7,
}));

function WorldBackground({ mode, camera, setMarkersHost }) {
  const reduceMotion = useReducedMotion();

  // Parallaxe : la souris déplace légèrement l'image (sans re-rendu React).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });
  const imgX = useTransform(sx, (v) => v * -16);
  const imgY = useTransform(sy, (v) => v * -10);
  const fxX = useTransform(sx, (v) => v * -34);
  const fxY = useTransform(sy, (v) => v * -20);

  useEffect(() => {
    if (reduceMotion) return;
    function onMove(e) {
      if (e.pointerType !== "mouse") return;
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion, mx, my]);

  return (
    <div className={`world ${mode === "map" ? "is-map" : "is-dim"}`}>
      <motion.div className="world-parallax" style={{ x: imgX, y: imgY }}>
        {/* Caméra : zoom et cadrage animés par un ressort */}
        <motion.div
          className="world-camera"
          animate={{ scale: camera.zoom, x: `${camera.x}%`, y: `${camera.y}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 20, mass: 1 }}
        >
            {/* .world-frame : boîte au format de la photo qui recouvre tout l'écran (comme "cover") */}
            <div className="world-frame">
              <img className="world-img" src={campusImage} alt="" decoding="async" fetchPriority="high" draggable="false" />

              {/* Effets lumineux posés sur la photo (même repère en %) */}
              <div className="fx" aria-hidden="true">
                {STARS.map((s, i) => (
                  <i key={i} className="fx-star" style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` }} />
                ))}
                <span className="fx-beam" style={{ left: `${FX.cap.x}%`, top: `${FX.cap.y + 3}%` }} />
                <svg className="fx-orbit" viewBox="0 0 200 80" style={{ left: `${FX.cap.x}%`, top: `${FX.cap.y}%` }}>
                  <ellipse cx="100" cy="40" rx="94" ry="30" />
                  <ellipse cx="100" cy="40" rx="70" ry="20" className="inner" />
                </svg>
                <span className="fx-glow violet" style={{ left: `${FX.cap.x}%`, top: `${FX.cap.y}%` }} />
                <span className="fx-glow cyan" style={{ left: `${FX.fountain.x}%`, top: `${FX.fountain.y}%` }} />
                <span className="fx-glow gold" style={{ left: `${FX.trophy.x}%`, top: `${FX.trophy.y}%` }} />
                <span className="fx-water" />
              </div>

              {/* Emplacement des marqueurs de l'Accueil (rempli par un portail depuis Home) */}
              <div className="world-markers" ref={setMarkersHost} />
            </div>
        </motion.div>
      </motion.div>

      {/* Atmosphère (au-dessus de la photo, sous l'interface) */}
      <motion.div className="world-fireflies" style={{ x: fxX, y: fxY }} aria-hidden="true">
        {FIREFLIES.map((f, i) => (
          <span
            key={i}
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: f.size,
              height: f.size,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.duration}s`,
            }}
          />
        ))}
      </motion.div>
      <div className="world-fog" aria-hidden="true" />
      <div className="world-shade" aria-hidden="true" />
    </div>
  );
}

export default WorldBackground;
