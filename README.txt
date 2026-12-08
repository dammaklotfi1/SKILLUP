=====================================================================
  SkillUp — Application Web React d'Apprentissage
  IIT — 3ème Licence GLSI — Module Frameworks Web (React.js) — 2026-2027
=====================================================================

MEMBRES DU BINÔME
  - Lotfi Dammak
  - Raed Guidara

PRÉREQUIS
  - Node.js (version LTS, 20 ou plus) et npm
  - Une connexion Internet (API Open Library et API Gemini)

1) INSTALLER LES DÉPENDANCES
   Ouvrir un terminal dans ce dossier puis exécuter :

       npm install

   (le dossier node_modules n'est pas fourni dans l'archive : il est recréé par cette commande)

2) CONFIGURER LA CLÉ DE L'ASSISTANT IA (.env.local)
   a. Créer une clé gratuite sur Google AI Studio : https://aistudio.google.com/apikey
   b. Copier le fichier ".env.example" et renommer la copie en ".env.local"
   c. Dans ".env.local", remplacer la valeur par votre clé :

       VITE_AI_API_KEY=votre_cle_ici

   La clé n'est jamais écrite dans le code source : elle est lue avec
   import.meta.env.VITE_AI_API_KEY (voir src/services/aiService.js).
   Sans clé, toute l'application fonctionne sauf l'Assistant IA, qui affiche un message explicatif.

3) LANCER LE PROJET

       npm run dev

   Puis ouvrir http://localhost:5173 dans le navigateur.

   Après toute modification de .env.local, arrêter (Ctrl+C) puis relancer npm run dev.

ROUTES DE L'APPLICATION
   /                 Accueil + aperçu de l'activité
   /ressources       Catalogue (recherche, filtre par domaine)
   /ressources/:id   Détails d'une ressource
   /favoris          Ressources favorites (localStorage)
   /revisions        Tâches de révision + progression (localStorage)
   /assistant        Assistant pédagogique IA (Questions / Réponses)

TECHNOLOGIES
   Vite, React 19, React Router 6, Axios, Bootstrap 5,
   API Open Library, API Google Gemini.
