// LocalStorage Manager — estratto da index.html per testing
// Questo file viene usato solo per i test. La versione "live" è in index.html.

const STORAGE_KEY = "scoreboard-litigate-state";

/**
 * Salva lo stato nel localStorage serializzandolo in JSON.
 * Gestisce silenziosamente eventuali errori (localStorage pieno o non disponibile).
 * @param {AppState} state - Lo stato da salvare.
 */
function saveState(state) {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (e) {
    // Silenziosamente ignora errori (localStorage pieno, non disponibile, ecc.)
  }
}

/**
 * Carica lo stato dal localStorage, lo deserializza e lo valida.
 * @returns {AppState | null} Lo stato caricato se valido, null altrimenti.
 */
function loadState() {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (serialized === null) return null;

    const parsed = JSON.parse(serialized);
    if (!validateState(parsed)) return null;

    return parsed;
  } catch (e) {
    // JSON corrotto o localStorage non disponibile
    return null;
  }
}

/**
 * Rimuove lo stato dal localStorage.
 * Gestisce silenziosamente eventuali errori.
 */
function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // Silenziosamente ignora errori
  }
}

/**
 * Valida la struttura dello stato caricato dal localStorage.
 * @param {*} state - L'oggetto da validare.
 * @returns {boolean} true se lo stato ha la struttura attesa.
 */
function validateState(state) {
  if (state === null || typeof state !== 'object') return false;

  // Valida partner1
  if (!validatePartner(state.partner1)) return false;

  // Valida partner2
  if (!validatePartner(state.partner2)) return false;

  // Valida discussions
  if (!Array.isArray(state.discussions)) return false;
  for (const d of state.discussions) {
    if (!validateDiscussion(d)) return false;
  }

  // Valida targetScore
  if (typeof state.targetScore !== 'number') return false;

  return true;
}

/**
 * Valida la struttura di un partner.
 * @param {*} partner - L'oggetto partner da validare.
 * @returns {boolean} true se il partner ha name, emoji e score numerico.
 */
function validatePartner(partner) {
  if (partner === null || typeof partner !== 'object') return false;
  if (typeof partner.name !== 'string') return false;
  if (typeof partner.emoji !== 'string') return false;
  if (typeof partner.score !== 'number') return false;
  return true;
}

/**
 * Valida la struttura di una discussione.
 * @param {*} discussion - L'oggetto discussione da validare.
 * @returns {boolean} true se la discussione ha id, title, status, winner e createdAt.
 */
function validateDiscussion(discussion) {
  if (discussion === null || typeof discussion !== 'object') return false;
  if (typeof discussion.id !== 'string') return false;
  if (typeof discussion.title !== 'string') return false;
  if (typeof discussion.status !== 'string') return false;
  if (discussion.winner !== null && typeof discussion.winner !== 'string') return false;
  if (typeof discussion.createdAt !== 'number') return false;
  return true;
}

module.exports = {
  STORAGE_KEY,
  saveState,
  loadState,
  clearState,
  validateState,
  validatePartner,
  validateDiscussion
};
