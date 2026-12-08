import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, LoaderCircle, Bot, Lightbulb } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { askAssistant } from "../services/aiService.js";

// Questions d'exemple : un clic remplit le champ de saisie.
const SUGGESTIONS = [
  "Quelle est la différence entre props et state en React ?",
  "Quel est le rôle du tableau de dépendances dans useEffect ?",
  "Pourquoi faut-il une key unique dans une liste React ?",
  "Quelle est la différence entre fetch et Axios ?",
];

// Module 4 — Assistant pédagogique IA (/assistant)
function Assistant() {
  const [question, setQuestion] = useState(""); // champ contrôlé
  const [answer, setAnswer] = useState("");
  const [askedQuestion, setAskedQuestion] = useState(""); // question liée à la réponse affichée
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isEmpty = question.trim() === "";

  // Ici l'appel n'est PAS dans un useEffect : il est déclenché par une action de l'utilisateur
  // (soumission du formulaire), c'est donc le gestionnaire d'événement qui s'en charge.
  async function handleSubmit(e) {
    e.preventDefault();
    if (isEmpty || loading) return; // double sécurité en plus du bouton désactivé

    const q = question.trim();
    setLoading(true);
    setError(null);
    setAnswer("");
    try {
      const text = await askAssistant(q);
      setAnswer(text);
      setAskedQuestion(q);
      setQuestion("");
    } catch (err) {
      setError(err.message); // message déjà traduit en français par le service
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack assistant-su">
      <PageHeader
        badgeIcon={Sparkles}
        badge="Assistant IA · Bêta"
        title="Assistant pédagogique"
        subtitle="Posez une question sur une notion de cours : l'assistant répond avec une explication simple et un exemple."
      />

      <form className="panel ask-form" onSubmit={handleSubmit}>
        <label htmlFor="question" className="ask-label">Votre question</label>
        <textarea
          id="question"
          className="input-su ask-input"
          rows={4}
          maxLength={500}
          placeholder="Ex. Quelle est la différence entre props et state en React ?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
        />

        <div className="suggestions">
          <span className="sugg-title"><Lightbulb size={15} aria-hidden="true" /> Suggestions</span>
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="sugg-chip" onClick={() => setQuestion(s)} disabled={loading}>
              {s}
            </button>
          ))}
        </div>

        <div className="ask-footer">
          <span className="field-count">{question.length}/500</span>
          {/* Bouton désactivé si le champ est vide OU pendant l'appel (évite les doubles envois) */}
          <motion.button
            type="submit"
            className="btn-su btn-su-primary btn-su-lg"
            disabled={isEmpty || loading}
            whileTap={{ scale: 0.97 }}
          >
            {loading ? (
              <><LoaderCircle size={17} className="spin" aria-hidden="true" /> L'assistant réfléchit...</>
            ) : (
              <><Send size={16} aria-hidden="true" /> Poser la question</>
            )}
          </motion.button>
        </div>
      </form>

      {/* aria-live : les lecteurs d'écran annoncent la réponse quand elle arrive */}
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="thinking" className="answer-su thinking" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="answer-bot"><Bot size={20} aria-hidden="true" /></span>
              <span className="typing"><i /><i /><i /></span>
              L'assistant réfléchit...
            </motion.div>
          )}

          {!loading && error && (
            <motion.div key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ErrorMessage message={error} />
            </motion.div>
          )}

          {!loading && answer && (
            <motion.div key="answer" className="answer-su" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="answer-bot"><Bot size={20} aria-hidden="true" /></span>
              <div>
                <div className="answer-q">{askedQuestion}</div>
                {/* Texte brut affiché tel quel ; white-space: pre-wrap conserve les retours à la ligne */}
                <p className="answer-text-su">{answer}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Assistant;
