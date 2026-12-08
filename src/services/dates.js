// Petites fonctions utilitaires sur les dates (heure locale de l'étudiant).

// Date au format AAAA-MM-JJ, le même format que <input type="date">.
// Deux dates à ce format se comparent directement comme des chaînes ("2026-12-01" < "2026-12-02").
export function toISODate(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

// "2026-12-15" -> "15 déc. 2026"
export function formatDate(isoDate) {
  return new Date(isoDate + "T00:00:00").toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Nombre de jours entre aujourd'hui et une date AAAA-MM-JJ (négatif = dépassée).
export function daysUntil(isoDate) {
  const today = new Date(todayISO() + "T00:00:00");
  const target = new Date(isoDate + "T00:00:00");
  return Math.round((target - today) / 86400000);
}

// Texte court d'échéance : "En retard de 2 j", "Aujourd'hui", "Demain", "Dans 5 j".
export function deadlineLabel(isoDate) {
  const d = daysUntil(isoDate);
  if (d < 0) return `En retard de ${-d} j`;
  if (d === 0) return "Aujourd'hui";
  if (d === 1) return "Demain";
  return `Dans ${d} j`;
}

// Compte, pour chacun des 7 derniers jours, les éléments dont la date (timestamp ISO) tombe ce jour-là.
// Sert aux mini-graphiques de l'Accueil : uniquement des données réellement enregistrées.
export function countLast7Days(timestamps) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(toISODate(d));
  }
  return days.map(
    (day) => timestamps.filter((t) => t && toISODate(new Date(t)) === day).length
  );
}

// Même calcul sur N jours (graphique de la fenêtre "Mes statistiques").
export function countLastDays(timestamps, n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(toISODate(d));
  }
  return days.map((day) => ({
    day,
    count: timestamps.filter((t) => t && toISODate(new Date(t)) === day).length,
  }));
}

// ---------- Semaine (planning) ----------

// Ajoute n jours à une date AAAA-MM-JJ.
export function addDays(isoDate, n) {
  const d = new Date(isoDate + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

// Lundi de la semaine qui contient la date donnée.
export function startOfWeek(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  const day = (d.getDay() + 6) % 7; // lundi = 0 ... dimanche = 6
  d.setDate(d.getDate() - day);
  return toISODate(d);
}

// Les 7 jours (AAAA-MM-JJ) d'une semaine à partir de son lundi.
export function weekDays(mondayISO) {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayISO, i));
}

// "Lun", "Mar"... et numéro du jour, pour l'affichage du planning.
export function dayShort(isoDate) {
  const label = new Date(isoDate + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "short" });
  return label.charAt(0).toUpperCase() + label.slice(1, 3);
}

export function dayNumber(isoDate) {
  return Number(isoDate.slice(8, 10));
}

// "1 déc. – 7 déc. 2026"
export function weekLabel(mondayISO) {
  const start = new Date(mondayISO + "T00:00:00");
  const end = new Date(addDays(mondayISO, 6) + "T00:00:00");
  const opts = { day: "numeric", month: "short" };
  return `${start.toLocaleDateString("fr-FR", opts)} – ${end.toLocaleDateString("fr-FR", { ...opts, year: "numeric" })}`;
}
