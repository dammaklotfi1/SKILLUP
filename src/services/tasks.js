// Constantes partagées du Module 3 (statuts et priorités des tâches).

export const STATUSES = [
  { value: "a-faire", label: "À faire" },
  { value: "en-cours", label: "En cours" },
  { value: "terminee", label: "Terminée" },
];

export const PRIORITIES = [
  { value: "basse", label: "Basse" },
  { value: "moyenne", label: "Moyenne" },
  { value: "haute", label: "Haute" },
];

export function statusLabel(value) {
  return STATUSES.find((s) => s.value === value)?.label || value;
}

export function priorityLabel(value) {
  return PRIORITIES.find((p) => p.value === value)?.label || "Moyenne";
}

// Les tâches créées avant l'ajout de la priorité sont considérées "moyenne".
export function priorityOf(task) {
  return task.priority || "moyenne";
}

// Compte les tâches par statut : { "a-faire": 2, "en-cours": 1, terminee: 3 }
export function countByStatus(tasks) {
  const counts = { "a-faire": 0, "en-cours": 0, terminee: 0 };
  tasks.forEach((t) => {
    if (counts[t.status] !== undefined) counts[t.status] += 1;
  });
  return counts;
}
