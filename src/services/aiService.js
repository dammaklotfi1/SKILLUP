import axios from "axios";

// Service de l'Assistant IA (Module 4) — Google Gemini API.
// SÉCURITÉ : la clé n'est JAMAIS écrite dans le code.
// Elle est lue depuis le fichier .env.local (VITE_AI_API_KEY=...) grâce à import.meta.env.
// Vite n'expose au navigateur que les variables préfixées par VITE_.
const API_KEY = import.meta.env.VITE_AI_API_KEY;
const MODEL = import.meta.env.VITE_AI_MODEL || "gemini-2.5-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Consigne donnée au modèle pour obtenir des réponses pédagogiques et lisibles.
const INSTRUCTIONS =
  "Tu es SkillUp, un assistant pédagogique pour des étudiants en informatique. " +
  "Réponds en français, de façon claire et structurée, en 150 à 250 mots maximum. " +
  "Donne une définition simple, puis un petit exemple concret. " +
  "Écris en texte brut (pas de Markdown, pas d'astérisques).";

export async function askAssistant(question) {
  if (!API_KEY) {
    throw new Error(
      "Clé API manquante : créez le fichier .env.local avec VITE_AI_API_KEY=... puis relancez npm run dev."
    );
  }

  try {
    const response = await axios.post(
      API_URL,
      {
        system_instruction: { parts: [{ text: INSTRUCTIONS }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
      },
      {
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        timeout: 30000,
      }
    );

    // On récupère simplement le texte brut de la première réponse du modèle.
    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("EMPTY");
    return text.trim();
  } catch (error) {
    // Traduction des erreurs techniques en messages compréhensibles pour l'étudiant.
    if (error.message === "EMPTY") {
      throw new Error("L'assistant n'a pas pu formuler de réponse. Reformulez votre question.");
    }
    if (!error.response) {
      throw new Error("Service injoignable : vérifiez votre connexion Internet puis réessayez.");
    }
    const status = error.response.status;
    if (status === 400 || status === 401 || status === 403) {
      throw new Error("Clé API invalide ou non autorisée. Vérifiez la valeur dans .env.local.");
    }
    if (status === 429) {
      throw new Error("Trop de questions en peu de temps. Patientez quelques secondes puis réessayez.");
    }
    throw new Error("L'assistant est momentanément indisponible (erreur " + status + "). Réessayez plus tard.");
  }
}
