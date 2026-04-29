const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const {
  createInitialState,
  addDiscussion,
  resolveDiscussion,
  getResolvedCount,
  getOpenDiscussions,
  getResolvedDiscussions,
  isGameComplete,
  getWinner,
  resetGame
} = require('./state-manager.js');

// ===========================
// Helper: crea uno stato con N discussioni risolte
// ===========================
function buildStateWithResolved(count, partner1Wins) {
  let state = createInitialState();
  for (let i = 0; i < count; i++) {
    const result = addDiscussion(state, `Discussione ${i + 1}`);
    state = result.state;
    const winner = i < partner1Wins ? 'partner1' : 'partner2';
    state = resolveDiscussion(state, result.discussion.id, winner);
  }
  return state;
}

// ===========================
// createInitialState
// ===========================
describe('createInitialState', () => {
  test('returns state with zero scores', () => {
    const state = createInitialState();
    assert.equal(state.partner1.score, 0);
    assert.equal(state.partner2.score, 0);
  });

  test('returns state with empty discussions array', () => {
    const state = createInitialState();
    assert.deepEqual(state.discussions, []);
  });

  test('returns state with correct partner names and emoji', () => {
    const state = createInitialState();
    assert.equal(state.partner1.name, 'Lui');
    assert.equal(state.partner1.emoji, '👨');
    assert.equal(state.partner2.name, 'Lei');
    assert.equal(state.partner2.emoji, '👩');
  });

  test('returns state with targetScore of 30', () => {
    const state = createInitialState();
    assert.equal(state.targetScore, 30);
  });

  test('returns a new object each time', () => {
    const s1 = createInitialState();
    const s2 = createInitialState();
    assert.notEqual(s1, s2);
    assert.notEqual(s1.discussions, s2.discussions);
  });
});

// ===========================
// addDiscussion
// ===========================
describe('addDiscussion', () => {
  test('adds a discussion with valid title', () => {
    const state = createInitialState();
    const result = addDiscussion(state, 'Chi lava i piatti');
    assert.notEqual(result, null);
    assert.equal(result.discussion.title, 'Chi lava i piatti');
    assert.equal(result.discussion.status, 'open');
    assert.equal(result.discussion.winner, null);
    assert.equal(result.state.discussions.length, 1);
  });

  test('trims the title', () => {
    const state = createInitialState();
    const result = addDiscussion(state, '  Chi lava i piatti  ');
    assert.equal(result.discussion.title, 'Chi lava i piatti');
  });

  test('returns null for empty title', () => {
    const state = createInitialState();
    assert.equal(addDiscussion(state, ''), null);
  });

  test('returns null for whitespace-only title', () => {
    const state = createInitialState();
    assert.equal(addDiscussion(state, '   '), null);
    assert.equal(addDiscussion(state, '\t\n'), null);
  });

  test('returns null for non-string title', () => {
    const state = createInitialState();
    assert.equal(addDiscussion(state, null), null);
    assert.equal(addDiscussion(state, undefined), null);
    assert.equal(addDiscussion(state, 42), null);
  });

  test('generates unique IDs', () => {
    let state = createInitialState();
    const ids = new Set();
    for (let i = 0; i < 50; i++) {
      const result = addDiscussion(state, `Discussione ${i}`);
      ids.add(result.discussion.id);
      state = result.state;
    }
    assert.equal(ids.size, 50);
  });

  test('does not mutate original state', () => {
    const state = createInitialState();
    const originalLength = state.discussions.length;
    addDiscussion(state, 'Test');
    assert.equal(state.discussions.length, originalLength);
  });

  test('blocks addition when game is complete (30 resolved)', () => {
    const state = buildStateWithResolved(30, 20);
    const result = addDiscussion(state, 'Nuova discussione');
    assert.equal(result, null);
  });
});

// ===========================
// resolveDiscussion
// ===========================
describe('resolveDiscussion', () => {
  test('resolves an open discussion for partner1', () => {
    let state = createInitialState();
    const { state: s, discussion } = addDiscussion(state, 'Test');
    const resolved = resolveDiscussion(s, discussion.id, 'partner1');
    assert.notEqual(resolved, null);
    assert.equal(resolved.partner1.score, 1);
    assert.equal(resolved.partner2.score, 0);
    assert.equal(resolved.discussions[0].status, 'resolved');
    assert.equal(resolved.discussions[0].winner, 'partner1');
  });

  test('resolves an open discussion for partner2', () => {
    let state = createInitialState();
    const { state: s, discussion } = addDiscussion(state, 'Test');
    const resolved = resolveDiscussion(s, discussion.id, 'partner2');
    assert.equal(resolved.partner2.score, 1);
    assert.equal(resolved.partner1.score, 0);
    assert.equal(resolved.discussions[0].winner, 'partner2');
  });

  test('returns null for non-existent discussion ID', () => {
    const state = createInitialState();
    assert.equal(resolveDiscussion(state, 'non-existent', 'partner1'), null);
  });

  test('returns null for already resolved discussion', () => {
    let state = createInitialState();
    const { state: s, discussion } = addDiscussion(state, 'Test');
    const resolved = resolveDiscussion(s, discussion.id, 'partner1');
    assert.equal(resolveDiscussion(resolved, discussion.id, 'partner2'), null);
  });

  test('returns null for invalid winner', () => {
    let state = createInitialState();
    const { state: s, discussion } = addDiscussion(state, 'Test');
    assert.equal(resolveDiscussion(s, discussion.id, 'partner3'), null);
    assert.equal(resolveDiscussion(s, discussion.id, ''), null);
    assert.equal(resolveDiscussion(s, discussion.id, null), null);
  });

  test('does not mutate original state', () => {
    let state = createInitialState();
    const { state: s, discussion } = addDiscussion(state, 'Test');
    const originalScore = s.partner1.score;
    resolveDiscussion(s, discussion.id, 'partner1');
    assert.equal(s.partner1.score, originalScore);
    assert.equal(s.discussions[0].status, 'open');
  });
});

// ===========================
// getResolvedCount
// ===========================
describe('getResolvedCount', () => {
  test('returns 0 for initial state', () => {
    assert.equal(getResolvedCount(createInitialState()), 0);
  });

  test('returns correct count after resolving discussions', () => {
    const state = buildStateWithResolved(5, 3);
    assert.equal(getResolvedCount(state), 5);
  });

  test('does not count open discussions', () => {
    let state = createInitialState();
    const r1 = addDiscussion(state, 'Open 1');
    state = r1.state;
    const r2 = addDiscussion(state, 'Open 2');
    state = r2.state;
    state = resolveDiscussion(state, r1.discussion.id, 'partner1');
    assert.equal(getResolvedCount(state), 1);
  });
});

// ===========================
// getOpenDiscussions / getResolvedDiscussions
// ===========================
describe('getOpenDiscussions', () => {
  test('returns empty array for initial state', () => {
    assert.deepEqual(getOpenDiscussions(createInitialState()), []);
  });

  test('returns only open discussions', () => {
    let state = createInitialState();
    const r1 = addDiscussion(state, 'Open');
    state = r1.state;
    const r2 = addDiscussion(state, 'Will resolve');
    state = r2.state;
    state = resolveDiscussion(state, r2.discussion.id, 'partner1');

    const open = getOpenDiscussions(state);
    assert.equal(open.length, 1);
    assert.equal(open[0].title, 'Open');
  });
});

describe('getResolvedDiscussions', () => {
  test('returns empty array for initial state', () => {
    assert.deepEqual(getResolvedDiscussions(createInitialState()), []);
  });

  test('returns only resolved discussions', () => {
    let state = createInitialState();
    const r1 = addDiscussion(state, 'Open');
    state = r1.state;
    const r2 = addDiscussion(state, 'Resolved');
    state = r2.state;
    state = resolveDiscussion(state, r2.discussion.id, 'partner2');

    const resolved = getResolvedDiscussions(state);
    assert.equal(resolved.length, 1);
    assert.equal(resolved[0].title, 'Resolved');
    assert.equal(resolved[0].winner, 'partner2');
  });
});

// ===========================
// isGameComplete
// ===========================
describe('isGameComplete', () => {
  test('returns false for initial state', () => {
    assert.equal(isGameComplete(createInitialState()), false);
  });

  test('returns false with fewer than 30 resolved', () => {
    const state = buildStateWithResolved(29, 15);
    assert.equal(isGameComplete(state), false);
  });

  test('returns true with exactly 30 resolved', () => {
    const state = buildStateWithResolved(30, 20);
    assert.equal(isGameComplete(state), true);
  });
});

// ===========================
// getWinner
// ===========================
describe('getWinner', () => {
  test('returns null when game is not complete', () => {
    assert.equal(getWinner(createInitialState()), null);
    assert.equal(getWinner(buildStateWithResolved(10, 5)), null);
  });

  test('returns partner1 when partner1 has more wins', () => {
    const state = buildStateWithResolved(30, 20);
    assert.equal(getWinner(state), 'partner1');
  });

  test('returns partner2 when partner2 has more wins', () => {
    const state = buildStateWithResolved(30, 10);
    assert.equal(getWinner(state), 'partner2');
  });

  test('returns tie when scores are equal', () => {
    const state = buildStateWithResolved(30, 15);
    assert.equal(getWinner(state), 'tie');
  });
});

// ===========================
// resetGame
// ===========================
describe('resetGame', () => {
  test('returns a fresh initial state', () => {
    const fresh = resetGame();
    const initial = createInitialState();
    assert.deepEqual(fresh, initial);
  });

  test('returns a new object', () => {
    const s1 = resetGame();
    const s2 = resetGame();
    assert.notEqual(s1, s2);
  });
});

// ===========================
// Invariant: score sum === resolved count
// ===========================
describe('Score invariant', () => {
  test('partner1.score + partner2.score === resolved count after mixed operations', () => {
    let state = createInitialState();
    // Add 10 discussions, resolve 7
    for (let i = 0; i < 10; i++) {
      const r = addDiscussion(state, `D${i}`);
      state = r.state;
    }
    const ids = state.discussions.map(d => d.id);
    for (let i = 0; i < 7; i++) {
      const winner = i % 2 === 0 ? 'partner1' : 'partner2';
      state = resolveDiscussion(state, ids[i], winner);
    }
    assert.equal(
      state.partner1.score + state.partner2.score,
      getResolvedCount(state)
    );
  });
});
