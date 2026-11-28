# Nutrition Trajectories in NeuroCriticalCare

Strumento personale di supporto alla gestione nutrizionale del paziente neuro-rianimatorio: schede giornaliere in versione rapida (uso quotidiano) e completa, calcoli automatici (REE, VO₂, bilancio azotato, urea/creatinina), calcolo al volo senza paziente, andamento nel tempo, grafici, misure di calorimetria ed ecografia muscolare, fase metabolica suggerita dai dati e indicazione su quando salire, mantenere o ridurre energia e proteine. Ogni suggerimento riporta evidenza, forza, perché fisiopatologico e fonti.

Non è un dispositivo medico, non è validato e non sostituisce il giudizio clinico. Nessuna soglia di urea, UCR, IGF-1 o PCR è validata per modificare la dose di nutrienti.

## Privacy

Tutti i dati restano nel browser del dispositivo in uso (memoria locale): non c'è alcun server e nessun dato viene inviato in rete. I pazienti sono identificati solo da un codice fittizio e non si salvano date di calendario, solo il numero di giornata di ricovero. L'unico dato temporale è l'ora dell'ultima modifica di ogni scheda e di ogni giornata, con una sigla operatore facoltativa che scegli tu in Parametri; sigla e ora viaggiano nei file che esporti. Non inserire nomi, iniziali, date di nascita, numeri di cartella o di letto.

I dati non si sincronizzano da soli tra telefono e computer o tra colleghi: si usano «Esporta backup» e «Importa backup», oppure, per passare un solo paziente, «Esporta / invia questo paziente» nella scheda Profilo. All'import le giornate si uniscono una per una (vale la modifica più recente, con la sigla di chi l'ha fatta), un paziente con codice già presente viene rinominato, e «Annulla ultimo import» in Home ripristina lo stato precedente. Il file va inviato solo con canali approvati dall'ospedale. Senza backup, cancellando i dati del browser o cambiando telefono si perdono.

## Come si usa

- Telefono: apri l'indirizzo dell'app e scegli «Aggiungi a schermata Home»; poi funziona anche senza rete.
- Computer: apri l'indirizzo dell'app nel browser, oppure apri `index.html` dalla cartella.

Giornata rapida: i dati essenziali (fase, REE stimato dal ventilatore con VO₂ e VCO₂ calcolate passo per passo da volume corrente, frequenza, EtCO₂ e PaCO₂, nutrizione, bilancio azotato, PCR, urea/creatinina, fosforo, tolleranza) con calcoli e decisione che si aggiornano mentre scrivi; i campi hanno più/meno e mostrano il valore di ieri. Giornata completa: tutti i campi; i due modi usano gli stessi dati e si può passare dall'uno all'altro. «Calcolo rapido» dalla home: REE, bilancio azotato, UCR e kcal/kg senza salvare nulla.

Navigazione in basso nelle pagine del paziente: Oggi (cruscotto, decisione di oggi, cosa guardare e lettura metabolica), Andamento (Tendenze e consigli, Grafici), Giornate, Misure (calorimetria ed ecografia secondo il protocollo di studio) e Profilo (anagrafica, NUTRIC, rischio di rialimentazione, target). Il pulsante + apre direttamente la giornata successiva in versione rapida; toccando il numero della giornata si salta a un'altra.

## Struttura del repository

- `index.html`: tutta l'app (schema dei campi, calcoli, lettura metabolica, tendenze, grafici, viste).
- `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: servono per installarla sul telefono e usarla offline.
- `docs/Revisione_consigli_tendenza.md`: tutte le regole di tendenza con soglie, testo mostrato e fonti, per la revisione.
- `fonts/`: il carattere Inter (licenza SIL Open Font License 1.1, testo in `fonts/Inter-OFL.txt`), incluso nell'app per funzionare anche offline.
- `tests/test.html`: verifiche automatiche (formule, regole, schede, salvataggio).

## Verifiche automatiche

Le verifiche cancellano i dati dell'app sull'indirizzo in cui girano, quindi vanno eseguite solo in locale e su una porta diversa da quella che usi per lavorare. Dalla cartella del progetto: `python3 -m http.server 8765`, poi apri `http://localhost:8765/tests/test.html` nel browser. In fondo alla pagina compare «RIEPILOGO: n ok, 0 fail». Se la pagina è aperta da un indirizzo diverso da localhost, i test non partono.

## Fonti

L'elenco completo dei riferimenti è nell'app, in «Parametri e fonti», e in fondo a `docs/Revisione_consigli_tendenza.md`. Alcuni riferimenti hanno gli estremi bibliografici ancora da completare e sono segnalati come tali.
