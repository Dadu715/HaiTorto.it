# Design Document: Scoreboard Litigate

## Overview

Un sito web statico single-page che funziona come tabellone segnapunti goliardico per le discussioni di coppia. L'architettura è volutamente semplice: un singolo file HTML con CSS e JavaScript inline/embedded, pronto per il deploy diretto su GitHub Pages. Nessun framework, nessun build tool, nessun backend.

Il sito usa localStorage per la persistenza dei dati e CSS animations per l'esperienza visiva. Il design è mobile-first, con un tono romantico-ma-divertente che pervade ogni elemento dell'interfaccia.

## Architecture

### Architettura ad Alto Livello

```mermaid
graph TD
    A[index.html] --> B[CSS Embedded - Stili e Animazioni]
    A --> C[JavaScript Embedded - Logica Applicativa]
    C --> D[State Manager]
    C --> E[UI Controller]
    C --> F[LocalStorage Manager]
    D --> F
    E --> D
    F --> G[(localStorage del Browser)]
```

### Decisioni Architetturali

1. **Single File**: Tutto in un unico `index.html` per massima semplicità di deploy su GitHub Pages
2. **No Framework**: Vanilla JS per zero dipendenze e caricamento istantaneo
3. **Mobile-First CSS**: Media queries che partono da mobile e si espandono per desktop
4. **State-Driven UI**: Lo stato dell'app guida il rendering — ogni modifica allo stato triggera un re-render della UI
5. **Emoji-Heavy Design**: Uso massiccio di emoji come elementi decorativi per il tono goliardico senza bisogno di asset esterni

## Components and Interfaces

### 1. State Manager

Gestisce lo stato centrale dell'applicazione. Unica fonte di verità.

```javascript
// Struttura dello stato
const AppState = {
  partner1: { name: "Lui", emoji: "👨", score: 0 },
  partner2: { name: "Lei", emoji: "👩", score: 0 },
  discussions: [
    // { id, title, status: "open"|"resolved", winner: null|"partner1"|"partner2", createdAt }
  ],
  targetScore: 30
};

// Interfaccia State Manager
function getState() → AppState
function addDiscussion(title) → Discussion | null
function resolveDiscussion(id, winner) → boolean
function getResolvedCount() → number
function getOpenDiscussions() → Discussion[]
function getResolvedDiscussions() → Discussion[]
function isGameComplete() → boolean
function getWinner() → string | null
function resetGame() → void
```

### 2. LocalStorage Manager

Gestisce la serializzazione/deserializzazione dello stato nel localStorage.

```javascript
// Interfaccia LocalStorage Manager
const STORAGE_KEY = "scoreboard-litigate-state";

function saveState(state) → void        // Serializza e salva in localStorage
function loadState() → AppState | null   // Carica e deserializza da localStorage
function clearState() → void             // Cancella lo stato salvato
```

### 3. UI Controller

Gestisce il rendering e le interazioni utente.

```javascript
// Interfaccia UI Controller
function renderScoreboard(state) → void       // Aggiorna punteggi e progress bar
function renderDiscussions(state) → void      // Aggiorna lista discussioni
function renderGameComplete(state) → void     // Mostra schermata finale
function showAddAnimation(element) → void     // Animazione aggiunta
function showResolveAnimation(element) → void // Animazione risoluzione
function showScoreAnimation(side) → void      // Animazione cambio punteggio
function showCelebration() → void             // Animazione finale celebrativa
function showError(message) → void            // Feedback errore visivo
```

### 4. Event Handlers

Collegano le interazioni utente alla logica applicativa.

```javascript
function onAddDiscussion(event) → void      // Gestisce submit del form
function onResolveDiscussion(id, winner) → void  // Gestisce click su vincitore
function onResetGame() → void               // Gestisce reset del gioco
function onPageLoad() → void                // Inizializzazione all'avvio
```

## Data Models

### Discussion

```javascript
{
  id: string,          // ID univoco (timestamp-based)
  title: string,       // Titolo della discussione (non vuoto, trimmed)
  status: "open" | "resolved",  // Stato della discussione
  winner: null | "partner1" | "partner2",  // Vincitore (null se aperta)
  createdAt: number    // Timestamp di creazione
}
```

### AppState

```javascript
{
  partner1: {
    name: string,      // Nome del partner 1 (default: "Lui")
    emoji: string,     // Emoji del partner 1 (default: "👨")
    score: number      // Punteggio corrente (>= 0)
  },
  partner2: {
    name: string,      // Nome del partner 2 (default: "Lei")
    emoji: string,     // Emoji del partner 2 (default: "👩")
    score: number      // Punteggio corrente (>= 0)
  },
  discussions: Discussion[],  // Array di tutte le discussioni
  targetScore: number         // Obiettivo discussioni risolte (default: 30)
}
```

### Invarianti del Modello

- `partner1.score + partner2.score === discussions.filter(d => d.status === "resolved").length`
- `partner1.score >= 0 && partner2.score >= 0`
- Ogni discussione risolta ha esattamente un `winner` non-null
- Ogni discussione aperta ha `winner === null`
- `discussions.filter(d => d.status === "resolved").length <= targetScore`
- Tutti i `title` sono stringhe non vuote dopo il trim
- Tutti gli `id` sono univoci

### Serializzazione

Lo stato viene serializzato in JSON per il localStorage. La deserializzazione include validazione per gestire dati corrotti.

```javascript
// Serializzazione
JSON.stringify(state) → string

// Deserializzazione con validazione
JSON.parse(stored) → oggetto → validazione campi → AppState | null
```


## Correctness Properties

*Una proprietà è una caratteristica o comportamento che deve essere vero in tutte le esecuzioni valide del sistema — essenzialmente, una dichiarazione formale su cosa il sistema deve fare. Le proprietà fungono da ponte tra specifiche leggibili dall'uomo e garanzie di correttezza verificabili dalla macchina.*

### Property 1: Aggiunta discussione crea discussione valida

*For any* titolo di discussione non vuoto (dopo trim), aggiungere la discussione allo stato deve produrre una nuova discussione con `status === "open"`, `winner === null`, il titolo corretto, e un `id` univoco. La lunghezza dell'array discussions deve crescere di 1.

**Validates: Requirements 2.1**

### Property 2: Titoli vuoti o whitespace vengono rifiutati

*For any* stringa composta interamente da whitespace (inclusa la stringa vuota), tentare di aggiungere una discussione deve fallire, e lo stato (discussions array e punteggi) deve rimanere invariato.

**Validates: Requirements 2.2**

### Property 3: Risolvere una discussione incrementa il punteggio del vincitore

*For any* stato con almeno una discussione aperta, risolvere quella discussione assegnando un vincitore deve: cambiare lo status a "resolved", impostare il winner corretto, incrementare il punteggio del vincitore di 1, e lasciare invariato il punteggio dell'altro partner.

**Validates: Requirements 3.1**

### Property 4: Round-trip serializzazione stato

*For any* stato valido dell'applicazione, serializzare lo stato in JSON e poi deserializzarlo deve produrre un oggetto equivalente all'originale. Questo vale per qualsiasi combinazione di discussioni aperte e risolte.

**Validates: Requirements 4.1, 4.2**

### Property 5: Invariante punteggio — somma uguale a discussioni risolte

*For any* stato dell'applicazione dopo qualsiasi sequenza di operazioni (aggiunte e risoluzioni), la somma di `partner1.score + partner2.score` deve essere uguale al numero di discussioni con `status === "resolved"`. Inoltre, il progresso mostrato deve corrispondere a questo conteggio.

**Validates: Requirements 1.3, 6.1**

### Property 6: Determinazione vincitore corretta a fine gioco

*For any* stato con esattamente 30 discussioni risolte, il vincitore dichiarato deve essere il partner con il punteggio più alto. In caso di parità, il risultato deve essere "pareggio".

**Validates: Requirements 6.2**

## Error Handling

### Errori di Input

| Scenario | Comportamento |
|----------|--------------|
| Titolo discussione vuoto/whitespace | Impedire aggiunta, mostrare shake animation sull'input |
| Tentativo di aggiunta con 30 discussioni risolte | Impedire aggiunta, mostrare messaggio "Il gioco è finito!" |
| Tentativo di risolvere discussione già risolta | Ignorare silenziosamente (il bottone non dovrebbe essere visibile) |

### Errori di Storage

| Scenario | Comportamento |
|----------|--------------|
| localStorage non disponibile | Funzionare in memoria, i dati non persistono tra sessioni |
| Dati corrotti nel localStorage | Inizializzare stato vuoto, sovrascrivere dati corrotti |
| localStorage pieno | Tentare il salvataggio, ignorare silenziosamente se fallisce |

### Errori di Stato

| Scenario | Comportamento |
|----------|--------------|
| ID discussione non trovato | Ignorare l'operazione, loggare in console |
| Stato inconsistente (score != resolved count) | Ricalcolare i punteggi dai dati delle discussioni |

## Testing Strategy

### Approccio Duale: Unit Test + Property-Based Test

Il progetto usa un approccio duale di testing:

- **Unit tests**: Verificano esempi specifici, edge case e condizioni di errore
- **Property-based tests**: Verificano proprietà universali su input generati casualmente

### Framework di Testing

- **Test runner**: File HTML di test separato che può essere aperto nel browser, oppure test con un framework leggero come `fast-check` se si vuole un setup Node.js
- **Property-based testing**: `fast-check` (libreria JavaScript per property-based testing)
- **Minimo 100 iterazioni** per ogni property test

### Unit Tests

- Aggiunta di una discussione con titolo valido → verifica stato
- Aggiunta con titolo vuoto → verifica rifiuto
- Risoluzione di una discussione → verifica punteggio e stato
- Caricamento da localStorage con dati validi
- Caricamento da localStorage con dati corrotti → stato vuoto
- Reset del gioco → stato iniziale
- Raggiungimento 30 discussioni → blocco aggiunta

### Property-Based Tests

Ogni property test deve referenziare la proprietà del design document:

- **Feature: scoreboard-litigate, Property 1: Aggiunta discussione crea discussione valida** — Genera titoli casuali non-vuoti, verifica che ogni aggiunta produce una discussione open con winner null
- **Feature: scoreboard-litigate, Property 2: Titoli vuoti o whitespace vengono rifiutati** — Genera stringhe whitespace-only, verifica che lo stato non cambia
- **Feature: scoreboard-litigate, Property 3: Risolvere incrementa punteggio vincitore** — Genera stati con discussioni aperte, risolvi casualmente, verifica incremento corretto
- **Feature: scoreboard-litigate, Property 4: Round-trip serializzazione stato** — Genera stati casuali, serializza e deserializza, verifica equivalenza
- **Feature: scoreboard-litigate, Property 5: Invariante punteggio** — Genera sequenze casuali di operazioni, verifica che somma punteggi = discussioni risolte
- **Feature: scoreboard-litigate, Property 6: Determinazione vincitore corretta** — Genera stati completi con 30 discussioni, verifica vincitore corretto
