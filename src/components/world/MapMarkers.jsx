import { motion, useReducedMotion } from "framer-motion";

const IMG_RATIO = 1672 / 941; // largeur / hauteur de la photo
const PAD = 28;    // .world-parallax déborde de 28 px de chaque côté (taille de l'élément caméra)
const BLEED = 16;  // la photo dépasse l'écran d'au moins 16 px de chaque côté (voir .world-frame)
const KEEP = 10;   // marge gardée en réserve pour la parallaxe à la souris (±8 px)

// Taille et position de la photo à l'écran — même calcul que .world-frame dans le CSS.
// Ordinateur : la photo couvre exactement l'écran (comme background-size: cover), sans zoom.
// Écran portrait (téléphone, tablette debout) : photo un peu plus petite, posée à 14 % du haut.
export function frameGeometry() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const portrait = vh > vw && vw < 1000;
  const fw = portrait ? Math.max(vw, IMG_RATIO * vh * 0.75) : Math.max(vw + 2 * BLEED, IMG_RATIO * (vh + 2 * BLEED));
  const fh = fw / IMG_RATIO;
  const top = portrait ? vh * 0.14 - PAD : (vh - fh) / 2;
  return { vw, vh, fw, fh, top, portrait };
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

// Caméra qui amène le point (x %, y % de la photo) vers (targetX %, targetY %) de l'écran, avec un zoom.
// Le déplacement est LIMITÉ pour que les bords de la photo ne soient jamais visibles (pas de bande vide).
export function cameraFor(point, zoom, targetX = 50, targetY = 50) {
  const g = frameGeometry();
  const sx = (g.vw - g.fw) / 2 + (point.x / 100) * g.fw; // position du point à l'écran avant zoom (px)
  const sy = g.top + (point.y / 100) * g.fh;
  // Le zoom se fait autour du centre de l'écran ; tx / ty = déplacement nécessaire après le zoom (px)
  let tx = (targetX / 100) * g.vw - (g.vw / 2 + zoom * (sx - g.vw / 2));
  let ty = (targetY / 100) * g.vh - (g.vh / 2 + zoom * (sy - g.vh / 2));

  // Horizontalement : on ne peut décaler que de ce qui dépasse de l'écran.
  const maxX = Math.max(0, (zoom * g.fw - g.vw) / 2 - KEEP);
  tx = clamp(tx, -maxX, maxX);
  // Verticalement (hors portrait) : le haut de la photo reste au-dessus de l'écran, le bas en dessous.
  if (g.portrait) {
    ty = 0;
  } else {
    // haut de la photo à au moins KEEP px au-dessus de l'écran, bas à au moins KEEP px en dessous
    const maxDown = -KEEP - g.vh / 2 - zoom * (g.top - g.vh / 2);
    const maxUp = g.vh + KEEP - g.vh / 2 - zoom * (g.top + g.fh - g.vh / 2);
    ty = maxUp <= maxDown ? clamp(ty, maxUp, maxDown) : (maxUp + maxDown) / 2;
  }

  // Framer Motion attend des % de la taille de l'élément caméra (écran + 2 x PAD).
  return { zoom, x: (tx / (g.vw + 2 * PAD)) * 100, y: (ty / (g.vh + 2 * PAD)) * 100, focus: point };
}

// Centre de l'ensemble des lieux sur la photo.
const CLUSTER = { x: 59, y: 48 };

// Vue de départ, SANS zoom (la photo garde sa taille naturelle et couvre tout l'écran).
// - area : zone laissée libre par les panneaux (mesurée dans Home). On y amène les lieux,
//   dans la limite de ce que la photo dépasse de l'écran (cameraFor empêche toute bande vide).
// - Écran portrait : on centre horizontalement l'ensemble des lieux.
export function homeCamera(area) {
  const g = frameGeometry();
  if (g.portrait) return { ...cameraFor({ x: 58.5, y: 50 }, 1, 50, 50), focus: null };
  if (!area) return { zoom: 1, x: 0, y: 0, focus: null };
  const cx = ((area.left + area.right) / 2 / g.vw) * 100;
  const cy = ((area.top + area.bottom) / 2 / g.vh) * 100;
  return { ...cameraFor(CLUSTER, 1, cx, cy), focus: null };
}

// Emplacement de chaque lieu sur la photo (en % de l'image) et côté de l'étiquette.
// Les étiquettes des lieux à droite s'affichent vers la gauche pour ne pas passer sous les panneaux.
export const PLACES = {
  courses: { x: 67, y: 30, side: "left", color: "#A78BFA" },     // faisceau de la toque
  favorites: { x: 70.6, y: 43, side: "left", color: "#FFB547" }, // aile droite du campus
  library: { x: 45.8, y: 59, side: "right", color: "#8B6CFF" },  // bâtiment bas à gauche
  revision: { x: 53.4, y: 66, side: "right", color: "#65E6B5" }, // fontaine
  progress: { x: 72, y: 56, side: "left", color: "#5CC8FF" },    // trophée doré (côté gauche)
};

// Marqueurs interactifs posés sur la carte. Ce sont de vrais boutons React (clavier + lecteurs d'écran).
// selectedId : lieu ouvert ; onSelect(id) : ouvre / ferme le panneau du lieu.
function MapMarkers({ locations, selectedId, onSelect }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="markers">
      {locations.map((loc, i) => {
        const p = PLACES[loc.id];
        const active = selectedId === loc.id;
        return (
          <div
            key={loc.id}
            className={`mk side-${p.side} ${active ? "is-active" : ""} ${selectedId && !active ? "is-dim" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, "--c": p.color }}
          >
            <motion.div
              className="mk-inner"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.08, duration: 0.45 }}
            >
              <motion.button
                type="button"
                className="mk-btn"
                onClick={() => onSelect(active ? null : loc.id)}
                aria-expanded={active}
                aria-label={`${loc.title} : ${loc.info}. ${loc.description}`}
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3.6 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
              >
                <span className="mk-pin"><loc.icon size={19} aria-hidden="true" /></span>
                <span className="mk-label">
                  <b>{loc.title}</b>
                  <small>{loc.info}</small>
                </span>
              </motion.button>
              <span className="mk-tip" aria-hidden="true">{loc.hint}</span>
              <span className="mk-beam" aria-hidden="true" />
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

export default MapMarkers;
