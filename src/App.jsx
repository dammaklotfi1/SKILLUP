import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Resources from "./pages/Resources.jsx";
import ResourceDetails from "./pages/ResourceDetails.jsx";
import Favorites from "./pages/Favorites.jsx";
import Revisions from "./pages/Revisions.jsx";
import Assistant from "./pages/Assistant.jsx";
import Settings from "./pages/Settings.jsx";
import Help from "./pages/Help.jsx";
import NotFound from "./pages/NotFound.jsx";

import { loadFromStorage, saveToStorage, STORAGE_KEYS } from "./services/storage.js";

const DEFAULT_PROFILE = { name: "Lotfi Dammak" };

// App = composant racine.
// Il détient les états PARTAGÉS par plusieurs pages (favoris, tâches, profil) :
//  - les favoris sont utilisés par Ressources, Détails, Favoris, Accueil et la barre latérale
//  - les tâches sont utilisées par Révisions, Accueil et les notifications de la barre du haut
// On "remonte" donc ces états dans le parent commun et on les transmet par props.
function App() {
  // Initialisation paresseuse : la fonction n'est exécutée qu'au PREMIER rendu
  // pour lire le localStorage (et pas à chaque re-render).
  const [favorites, setFavorites] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FAVORITES, [])
  );
  const [tasks, setTasks] = useState(() => loadFromStorage(STORAGE_KEYS.TASKS, []));
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE)
  );

  // Synchronisation état -> localStorage : à chaque changement, on sauvegarde.
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  // ---------- Module 2 : Favoris ----------

  function isFavorite(id) {
    return favorites.some((fav) => fav.id === id);
  }

  // Ajoute OU retire une ressource. Mise à jour immuable (pas de push/splice).
  function toggleFavorite(resource) {
    setFavorites((prev) => {
      const alreadyThere = prev.some((fav) => fav.id === resource.id);
      if (alreadyThere) {
        return prev.filter((fav) => fav.id !== resource.id); // retrait
      }
      // Dédoublonnage : on n'ajoute que si l'id n'existe pas déjà.
      const { id, title, author, year, coverId, category } = resource;
      return [
        ...prev,
        { id, title, author, year, coverId, category, addedAt: new Date().toISOString() },
      ];
    });
  }

  function clearFavorites() {
    setFavorites([]);
  }

  // ---------- Module 3 : Tâches de révision ----------
  // Statuts : "a-faire", "en-cours", "terminee" · Priorités : "basse", "moyenne", "haute"

  function addTask(task) {
    const now = new Date().toISOString();
    const newTask = {
      ...task,
      id: Date.now().toString(), // identifiant unique et stable -> utilisé comme key
      createdAt: now,
      completedAt: task.status === "terminee" ? now : null,
    };
    setTasks((prev) => [...prev, newTask]);
  }

  // Modifie les champs d'une tâche existante (formulaire en mode édition).
  function updateTask(id, changes) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, ...changes };
        if (changes.status && changes.status !== t.status) {
          updated.completedAt = changes.status === "terminee" ? new Date().toISOString() : null;
        }
        return updated;
      })
    );
  }

  // Change le statut ; la date de fin sert au graphique de progression de l'Accueil.
  function setTaskStatus(id, status) {
    updateTask(id, { status });
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function clearTasks() {
    setTasks([]);
  }

  return (
    <Routes>
      {/* Route "layout" : barre latérale + barre du haut communes, la page s'affiche dans <Outlet /> */}
      <Route
        element={<Layout favoritesCount={favorites.length} tasks={tasks} profile={profile} />}
      >
        <Route
          index
          element={
            <Home
              favorites={favorites}
              tasks={tasks}
              profile={profile}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
              onSetStatus={setTaskStatus}
            />
          }
        />
        <Route
          path="ressources"
          element={<Resources isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />}
        />
        <Route
          path="ressources/:id"
          element={<ResourceDetails isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />}
        />
        <Route
          path="favoris"
          element={
            <Favorites
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onClear={clearFavorites}
            />
          }
        />
        <Route
          path="revisions"
          element={
            <Revisions
              tasks={tasks}
              onAdd={addTask}
              onUpdate={updateTask}
              onSetStatus={setTaskStatus}
              onDelete={deleteTask}
            />
          }
        />
        <Route path="assistant" element={<Assistant />} />
        <Route
          path="parametres"
          element={
            <Settings
              profile={profile}
              onProfileChange={setProfile}
              favoritesCount={favorites.length}
              tasksCount={tasks.length}
              onClearFavorites={clearFavorites}
              onClearTasks={clearTasks}
            />
          }
        />
        <Route path="aide" element={<Help />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
