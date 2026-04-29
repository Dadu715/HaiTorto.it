// State Manager — estratto da index.html per testing
// Questo file viene usato solo per i test. La versione "live" è in index.html.

/**
 * Crea lo stato iniziale dell'applicazione.
 * @returns {AppState} Stato iniziale con punteggi a zero e nessuna discussione.
 */
function createInitialState() {
  return {
    partner1: { name: "Lui", emoji: "👨", score: 0 },
    partner2: { name: "Lei", emoji: "👩", score: 0 },
    discussions: [],
    targetScore: 30
  };
}

/**
 * Aggiunge una nuova discussione allo stato.
 * @param {AppState} state - Lo stato corrente.
 * @param {string} title - Il titolo della discussione.
 * @returns {{ state: AppState, discussion: Discussion } | null}
 */
function addDiscussion(state, title) {
  if (typeof title !== 'string') return null;
  const trimmedTitle = title.trim();
  if (trimmedTitle.length === 0) return null;

  if (isGameComplete(state)) return null;

  const newDiscussion = {
    id: Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9),
    title: trimmedTitle,
    status: 'open',
    winner: null,
    createdAt: Date.now()
  };

  const newState = {
    ...state,
    discussions: [...state.discussions, newDiscussion]
  };

  return { state: newState, discussion: newDiscussion };
}

/**
 * Risolve una discussione assegnando un vincitore.
 * @param {AppState} state - Lo stato corrente.
 * @param {string} id - L'ID della discussione da risolvere.
 * @param {"partner1" | "partner2"} winner - Il vincitore.
 * @returns {AppState | null}
 */
function resolveDiscussion(state, id, winner) {
  if (winner !== 'partner1' && winner !== 'partner2') return null;

  const discussionIndex = state.discussions.findIndex(d => d.id === id);
  if (discussionIndex === -1) return null;

  const discussion = state.discussions[discussionIndex];
  if (discussion.status === 'resolved') return null;

  const updatedDiscussion = {
    ...discussion,
    status: 'resolved',
    winner: winner
  };

  const newDiscussions = state.discussions.map((d, i) =>
    i === discussionIndex ? updatedDiscussion : d
  );

  const newState = {
    ...state,
    partner1: winner === 'partner1'
      ? { ...state.partner1, score: state.partner1.score + 1 }
      : { ...state.partner1 },
    partner2: winner === 'partner2'
      ? { ...state.partner2, score: state.partner2.score + 1 }
      : { ...state.partner2 },
    discussions: newDiscussions
  };

  return newState;
}

/**
 * Conta le discussioni risolte.
 */
function getResolvedCount(state) {
  return state.discussions.filter(d => d.status === 'resolved').length;
}

/**
 * Restituisce le discussioni aperte.
 */
function getOpenDiscussions(state) {
  return state.discussions.filter(d => d.status === 'open');
}

/**
 * Restituisce le discussioni risolte.
 */
function getResolvedDiscussions(state) {
  return state.discussions.filter(d => d.status === 'resolved');
}

/**
 * Verifica se il gioco è completo.
 */
function isGameComplete(state) {
  return getResolvedCount(state) >= state.targetScore;
}

/**
 * Determina il vincitore del gioco.
 */
function getWinner(state) {
  if (!isGameComplete(state)) return null;

  if (state.partner1.score > state.partner2.score) return 'partner1';
  if (state.partner2.score > state.partner1.score) return 'partner2';
  return 'tie';
}

/**
 * Resetta il gioco.
 */
function resetGame() {
  return createInitialState();
}

module.exports = {
  createInitialState,
  addDiscussion,
  resolveDiscussion,
  getResolvedCount,
  getOpenDiscussions,
  getResolvedDiscussions,
  isGameComplete,
  getWinner,
  resetGame
};
