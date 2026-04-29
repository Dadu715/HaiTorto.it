# Requirements Document

## Introduzione

Un sito web statico single-page, giocoso e romantico, che funge da "tabellone segnapunti" per le discussioni di coppia. Lui e lei aggiungono argomenti di discussione, segnano chi aveva ragione, e tracciano i punti fino a 30 discussioni risolte. Il tono è goliardico, affettuoso e divertente. Deployato su GitHub Pages senza costi, senza backend — puro HTML/CSS/JS con localStorage.

## Glossario

- **Scoreboard**: Il tabellone principale che mostra i punti di ciascun partecipante
- **Discussion**: Un argomento/discussione aperta tra i due partner
- **Winner**: Il partner che ha "vinto" (aveva ragione) in una discussione
- **LocalStorage_Manager**: Il modulo che gestisce la persistenza dei dati nel browser
- **UI_Controller**: Il modulo che gestisce le interazioni dell'interfaccia utente
- **Progress_Bar**: L'indicatore visuale del progresso verso le 30 discussioni totali

## Requirements

### Requirement 1: Visualizzazione Scoreboard

**User Story:** Come utente, voglio vedere un tabellone segnapunti chiaro e divertente, così che io e la mia ragazza possiamo vedere chi sta "vincendo" a colpo d'occhio.

#### Acceptance Criteria

1. WHEN la pagina viene caricata, THE Scoreboard SHALL mostrare i nomi dei due partner con i rispettivi punteggi
2. WHEN un punteggio cambia, THE Scoreboard SHALL aggiornare il conteggio con un'animazione visiva
3. THE Progress_Bar SHALL mostrare il progresso verso le 30 discussioni totali risolte
4. WHEN un partner è in vantaggio, THE Scoreboard SHALL evidenziare visivamente il leader con emoji e stile differenziato

### Requirement 2: Aggiunta Discussioni

**User Story:** Come utente, voglio aggiungere nuovi argomenti di discussione, così che possiamo tenere traccia di tutte le nostre "battaglie" quotidiane.

#### Acceptance Criteria

1. WHEN un utente inserisce un titolo di discussione e conferma, THE UI_Controller SHALL creare una nuova discussione con stato "aperta"
2. WHEN un utente tenta di aggiungere una discussione con titolo vuoto, THE UI_Controller SHALL impedire l'aggiunta e mostrare un feedback visivo
3. WHEN una nuova discussione viene aggiunta, THE UI_Controller SHALL mostrarla nella lista delle discussioni aperte con animazione di ingresso
4. WHEN il numero totale di discussioni risolte raggiunge 30, THE UI_Controller SHALL impedire l'aggiunta di nuove discussioni e mostrare un messaggio di completamento

### Requirement 3: Risoluzione Discussioni

**User Story:** Come utente, voglio poter segnare chi ha vinto una discussione, così che i punti vengano assegnati correttamente.

#### Acceptance Criteria

1. WHEN un utente seleziona un vincitore per una discussione aperta, THE UI_Controller SHALL segnare la discussione come risolta e assegnare un punto al vincitore
2. WHEN una discussione viene risolta, THE UI_Controller SHALL spostare la discussione dalla lista "aperte" alla lista "risolte" con animazione
3. WHEN una discussione viene risolta, THE Scoreboard SHALL aggiornare immediatamente il punteggio del vincitore

### Requirement 4: Persistenza Dati

**User Story:** Come utente, voglio che i dati vengano salvati nel browser, così che non perdiamo il nostro storico anche chiudendo la pagina.

#### Acceptance Criteria

1. WHEN una discussione viene aggiunta o risolta, THE LocalStorage_Manager SHALL salvare immediatamente lo stato completo nel localStorage del browser
2. WHEN la pagina viene ricaricata, THE LocalStorage_Manager SHALL ripristinare tutte le discussioni e i punteggi dallo stato salvato
3. IF il localStorage non è disponibile o è corrotto, THEN THE LocalStorage_Manager SHALL inizializzare uno stato vuoto senza errori visibili all'utente

### Requirement 5: Design Responsivo e Giocoso

**User Story:** Come utente, voglio che il sito sia bello e divertente sia da telefono che da desktop, così che possiamo usarlo ovunque con un sorriso.

#### Acceptance Criteria

1. THE UI_Controller SHALL adattare il layout per schermi mobile (sotto 768px) e desktop
2. THE UI_Controller SHALL includere animazioni CSS per le interazioni principali (aggiunta, risoluzione, cambio punteggio)
3. THE UI_Controller SHALL utilizzare emoji e toni goliardici nei testi dell'interfaccia
4. WHEN si raggiungono le 30 discussioni risolte, THE UI_Controller SHALL mostrare un'animazione finale celebrativa

### Requirement 6: Traguardo 30 Discussioni

**User Story:** Come utente, voglio che il gioco abbia un obiettivo chiaro di 30 discussioni, così che ci sia un senso di progressione e un finale epico.

#### Acceptance Criteria

1. THE Progress_Bar SHALL mostrare quante discussioni sono state risolte su 30 totali
2. WHEN tutte le 30 discussioni sono risolte, THE UI_Controller SHALL dichiarare un vincitore finale con animazione celebrativa
3. WHEN tutte le 30 discussioni sono risolte, THE UI_Controller SHALL mostrare un messaggio goliardico personalizzato in base a chi ha vinto
4. WHEN tutte le 30 discussioni sono risolte, THE UI_Controller SHALL offrire un'opzione per resettare il gioco e ricominciare
