const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// ===========================
// localStorage shim per Node.js
// ===========================
const localStorageShim = (() => {
  let store = {};
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    },
    _getStore() {
      return store;
    }
  };
})();

global.localStorage = localStorageShim;

const {
  STORAGE_KEY,
  saveState,
  loadState,
  clearState,
  validateState,
  validatePartner,
  validateDiscussion
} = require('./localstorage-manager.js');

// ===========================
// Helper: stato valido di esempio
// ===========================
function createValidState() {
  return {
    partner1: { name: "Lui", emoji: "👨", score: 3 },
    partner2: { name: "Lei", emoji: "👩", score: 2 },
    discussions: [
      { id: "abc-123", title: "Chi lava i piatti", status: "resolved", winner: "partner1", createdAt: 1700000000000 },
      { id: "def-456", title: "Chi porta fuori il cane", status: "resolved", winner: "partner2", createdAt: 1700000001000 },
      { id: "ghi-789", title: "Chi sceglie il film", status: "open", winner: null, createdAt: 1700000002000 }
    ],
    targetScore: 30
  };
}

function createMinimalValidState() {
  return {
    partner1: { name: "Lui", emoji: "👨", score: 0 },
    partner2: { name: "Lei", emoji: "👩", score: 0 },
    discussions: [],
    targetScore: 30
  };
}

// ===========================
// Round-trip: saveState + loadState
// ===========================
describe('saveState + loadState round-trip', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('saves and loads a valid state correctly', () => {
    const state = createValidState();
    saveState(state);
    const loaded = loadState();
    assert.deepEqual(loaded, state);
  });

  test('saves and loads a minimal empty state', () => {
    const state = createMinimalValidState();
    saveState(state);
    const loaded = loadState();
    assert.deepEqual(loaded, state);
  });

  test('preserves all discussion fields through round-trip', () => {
    const state = createValidState();
    saveState(state);
    const loaded = loadState();

    const resolved = loaded.discussions.find(d => d.id === 'abc-123');
    assert.equal(resolved.title, 'Chi lava i piatti');
    assert.equal(resolved.status, 'resolved');
    assert.equal(resolved.winner, 'partner1');
    assert.equal(resolved.createdAt, 1700000000000);

    const open = loaded.discussions.find(d => d.id === 'ghi-789');
    assert.equal(open.status, 'open');
    assert.equal(open.winner, null);
  });
});

// ===========================
// loadState — nessun dato salvato
// ===========================
describe('loadState — no data stored', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('returns null when localStorage is empty', () => {
    assert.equal(loadState(), null);
  });
});

// ===========================
// loadState — JSON corrotto
// ===========================
describe('loadState — corrupted JSON', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('returns null for invalid JSON string', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json!!!');
    assert.equal(loadState(), null);
  });

  test('returns null for empty string', () => {
    localStorage.setItem(STORAGE_KEY, '');
    assert.equal(loadState(), null);
  });

  test('returns null for plain text', () => {
    localStorage.setItem(STORAGE_KEY, 'hello world');
    assert.equal(loadState(), null);
  });
});

// ===========================
// loadState — dati strutturalmente non validi
// ===========================
describe('loadState — structurally invalid data', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('returns null for a plain number', () => {
    localStorage.setItem(STORAGE_KEY, '42');
    assert.equal(loadState(), null);
  });

  test('returns null for a plain string', () => {
    localStorage.setItem(STORAGE_KEY, '"hello"');
    assert.equal(loadState(), null);
  });

  test('returns null for null', () => {
    localStorage.setItem(STORAGE_KEY, 'null');
    assert.equal(loadState(), null);
  });

  test('returns null for an array', () => {
    localStorage.setItem(STORAGE_KEY, '[]');
    assert.equal(loadState(), null);
  });

  test('returns null when partner1 is missing', () => {
    const bad = createValidState();
    delete bad.partner1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when partner2 is missing', () => {
    const bad = createValidState();
    delete bad.partner2;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when discussions is not an array', () => {
    const bad = createValidState();
    bad.discussions = "not an array";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when targetScore is not a number', () => {
    const bad = createValidState();
    bad.targetScore = "thirty";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when partner score is not a number', () => {
    const bad = createValidState();
    bad.partner1.score = "three";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when partner name is missing', () => {
    const bad = createValidState();
    delete bad.partner1.name;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when partner emoji is missing', () => {
    const bad = createValidState();
    bad.partner2.emoji = 123;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when a discussion is missing id', () => {
    const bad = createValidState();
    delete bad.discussions[0].id;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when a discussion is missing title', () => {
    const bad = createValidState();
    bad.discussions[0].title = 42;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when a discussion has non-string status', () => {
    const bad = createValidState();
    bad.discussions[0].status = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when a discussion has non-string/non-null winner', () => {
    const bad = createValidState();
    bad.discussions[0].winner = 123;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });

  test('returns null when a discussion is missing createdAt', () => {
    const bad = createValidState();
    bad.discussions[0].createdAt = "not a number";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    assert.equal(loadState(), null);
  });
});

// ===========================
// clearState
// ===========================
describe('clearState', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('removes the stored state', () => {
    const state = createValidState();
    saveState(state);
    assert.notEqual(localStorage.getItem(STORAGE_KEY), null);

    clearState();
    assert.equal(localStorage.getItem(STORAGE_KEY), null);
  });

  test('does not throw when no state is stored', () => {
    assert.doesNotThrow(() => clearState());
  });
});

// ===========================
// saveState — error handling
// ===========================
describe('saveState — error handling', () => {
  beforeEach(() => {
    localStorageShim.clear();
  });

  test('handles errors gracefully when localStorage.setItem throws', () => {
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };

    assert.doesNotThrow(() => saveState(createValidState()));

    localStorage.setItem = originalSetItem;
  });
});

// ===========================
// validateState — direct validation tests
// ===========================
describe('validateState', () => {
  test('returns true for a valid state', () => {
    assert.equal(validateState(createValidState()), true);
  });

  test('returns true for a minimal valid state', () => {
    assert.equal(validateState(createMinimalValidState()), true);
  });

  test('returns false for null', () => {
    assert.equal(validateState(null), false);
  });

  test('returns false for undefined', () => {
    assert.equal(validateState(undefined), false);
  });

  test('returns false for a string', () => {
    assert.equal(validateState("state"), false);
  });

  test('returns false for a number', () => {
    assert.equal(validateState(42), false);
  });
});

// ===========================
// validatePartner — direct validation tests
// ===========================
describe('validatePartner', () => {
  test('returns true for valid partner', () => {
    assert.equal(validatePartner({ name: "Lui", emoji: "👨", score: 5 }), true);
  });

  test('returns false for null', () => {
    assert.equal(validatePartner(null), false);
  });

  test('returns false when name is missing', () => {
    assert.equal(validatePartner({ emoji: "👨", score: 0 }), false);
  });

  test('returns false when score is a string', () => {
    assert.equal(validatePartner({ name: "Lui", emoji: "👨", score: "zero" }), false);
  });
});

// ===========================
// validateDiscussion — direct validation tests
// ===========================
describe('validateDiscussion', () => {
  test('returns true for valid open discussion', () => {
    assert.equal(validateDiscussion({
      id: "abc", title: "Test", status: "open", winner: null, createdAt: 123
    }), true);
  });

  test('returns true for valid resolved discussion', () => {
    assert.equal(validateDiscussion({
      id: "abc", title: "Test", status: "resolved", winner: "partner1", createdAt: 123
    }), true);
  });

  test('returns false for null', () => {
    assert.equal(validateDiscussion(null), false);
  });

  test('returns false when id is missing', () => {
    assert.equal(validateDiscussion({
      title: "Test", status: "open", winner: null, createdAt: 123
    }), false);
  });

  test('returns false when winner is a number', () => {
    assert.equal(validateDiscussion({
      id: "abc", title: "Test", status: "open", winner: 42, createdAt: 123
    }), false);
  });
});
