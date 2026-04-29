# Implementation Plan: Scoreboard Litigate

## Overview

Implementazione di un sito statico single-page (index.html) con CSS e JavaScript embedded. Il sito è un tabellone segnapunti goliardico per discussioni di coppia, pronto per GitHub Pages. Tutto in vanilla HTML/CSS/JS, nessuna dipendenza esterna per il sito. fast-check usato solo per i test.

## Tasks

- [x] 1. Creare la struttura HTML base e gli stili CSS
  - [x] 1.1 Creare `index.html` con struttura HTML semantica
    - Header con titolo goliardico ed emoji
    - Sezione scoreboard con punteggi partner1 e partner2
    - Progress bar verso le 30 discussioni
    - Form per aggiungere nuove discussioni
    - Lista discussioni aperte e risolte
    - Footer con messaggio divertente
    - _Requirements: 1.1, 5.1, 5.3_
  - [x] 1.2 Aggiungere stili CSS embedded con design responsivo e animazioni
    - Layout mobile-first con media query per desktop (768px+)
    - Palette colori vivace e romantica
    - Animazioni CSS: shake per errori, fadeIn per nuove discussioni, pulse per punteggi, confetti per vittoria
    - Stili per progress bar animata
    - Stili per evidenziare il leader
    - _Requirements: 1.2, 1.4, 2.3, 5.1, 5.2, 5.4_

- [ ] 2. Implementare la logica JavaScript core
  - [x] 2.1 Implementare State Manager
    - Funzioni: `createInitialState()`, `addDiscussion(state, title)`, `resolveDiscussion(state, id, winner)`, `getResolvedCount(state)`, `getOpenDiscussions(state)`, `getResolvedDiscussions(state)`, `isGameComplete(state)`, `getWinner(state)`, `resetGame()`
    - Validazione input (titoli vuoti/whitespace)
    - Blocco aggiunta quando 30 discussioni risolte
    - _Requirements: 2.1, 2.2, 2.4, 3.1, 6.2_
  - [x] 2.2 Implementare LocalStorage Manager
    - Funzioni: `saveState(state)`, `loadState()`, `clearState()`
    - Serializzazione JSON con gestione errori
    - Validazione dati al caricamento
    - Fallback a stato vuoto per dati corrotti
    - _Requirements: 4.1, 4.2, 4.3_
  - [ ]* 2.3 Scrivere property test per State Manager e LocalStorage Manager
    - **Property 1: Aggiunta discussione crea discussione valida**
    - **Validates: Requirements 2.1**
    - **Property 2: Titoli vuoti o whitespace vengono rifiutati**
    - **Validates: Requirements 2.2**
    - **Property 3: Risolvere incrementa punteggio vincitore**
    - **Validates: Requirements 3.1**
    - **Property 4: Round-trip serializzazione stato**
    - **Validates: Requirements 4.1, 4.2**
    - **Property 5: Invariante punteggio — somma uguale a discussioni risolte**
    - **Validates: Requirements 1.3, 6.1**
    - **Property 6: Determinazione vincitore corretta a fine gioco**
    - **Validates: Requirements 6.2**

- [x] 3. Checkpoint — Verificare logica core
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implementare UI Controller e Event Handlers
  - [x] 4.1 Implementare rendering UI
    - `renderScoreboard(state)`: aggiorna punteggi, evidenzia leader, aggiorna progress bar
    - `renderDiscussions(state)`: renderizza liste discussioni aperte e risolte
    - `renderGameComplete(state)`: mostra schermata finale con vincitore e messaggio goliardico
    - _Requirements: 1.1, 1.3, 1.4, 3.2, 6.1, 6.2, 6.3_
  - [x] 4.2 Implementare event handlers e animazioni
    - `onAddDiscussion`: gestisce submit form, validazione, animazione shake/fadeIn
    - `onResolveDiscussion`: gestisce click vincitore, animazione risoluzione e score pulse
    - `onResetGame`: gestisce reset con conferma
    - `onPageLoad`: carica stato da localStorage, render iniziale
    - Animazione confetti/celebrazione per il raggiungimento delle 30 discussioni
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.3, 5.4, 6.4_
  - [ ]* 4.3 Scrivere unit tests per edge cases UI
    - Test reset gioco → stato iniziale
    - Test raggiungimento 30 discussioni → blocco aggiunta
    - Test caricamento con localStorage corrotto → stato vuoto
    - _Requirements: 2.4, 4.3, 6.4_

- [x] 5. Integrazione finale e polish
  - [x] 5.1 Collegare tutti i componenti e testare il flusso completo
    - Wiring di State Manager + LocalStorage Manager + UI Controller
    - Verificare che ogni azione (aggiungi, risolvi, reset) aggiorna stato, localStorage e UI
    - Aggiungere messaggi goliardici e emoji contestuali
    - Testare su mobile e desktop
    - _Requirements: 1.1, 2.1, 3.1, 4.1, 4.2, 5.1_
  - [x] 5.2 Aggiungere README.md con istruzioni per il deploy su GitHub Pages
    - Nome repo suggerito divertente
    - Istruzioni deploy GitHub Pages
    - Screenshot/descrizione del progetto
    - _Requirements: N/A_

- [x] 6. Checkpoint finale — Verificare tutto funziona
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- I task marcati con `*` sono opzionali e possono essere saltati per un MVP più veloce
- Ogni task referenzia i requisiti specifici per tracciabilità
- I checkpoint assicurano validazione incrementale
- I property test validano proprietà universali di correttezza
- Gli unit test validano esempi specifici e edge case
