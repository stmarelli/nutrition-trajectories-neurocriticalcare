# Nutrition Trajectories in NeuroCriticalCare

Strumento personale di supporto alla gestione nutrizionale del paziente neuro-rianimatorio: schede giornaliere in versione rapida (uso quotidiano) e completa, calcoli automatici (REE, VO₂, bilancio azotato, urea/creatinina), calcolo al volo senza paziente, andamento nel tempo, grafici, misure di calorimetria ed ecografia muscolare, fase metabolica suggerita dai dati e indicazione su quando salire, mantenere o ridurre energia e proteine. Ogni suggerimento riporta evidenza, forza, perché fisiopatologico e fonti.

Non è un dispositivo medico, non è validato e non sostituisce il giudizio clinico. Nessuna soglia di urea, UCR, IGF-1 o PCR è validata per modificare la dose di nutrienti.

## Privacy

Tutti i dati restano nel browser del dispositivo in uso (memoria locale): non c'è alcun server e nessun dato viene inviato in rete. I pazienti sono identificati solo da un codice fittizio e non si salvano date di calendario, solo il numero di giornata di ricovero. L'unico dato temporale è l'ora dell'ultima modifica di ogni scheda e di ogni giornata, con una sigla operatore facoltativa che scegli tu in Parametri; sigla e ora viaggiano nei file che esporti. Non inserire nomi, iniziali, date di nascita, numeri di cartella o di letto.

I dati non si sincronizzano da soli tra telefono e computer o tra colleghi: si usano «Esporta backup» e «Importa backup», oppure, per passare un solo paziente, «Esporta / invia questo paziente» nella scheda Profilo. All'import le giornate si uniscono una per una (vale la modifica più recente, con la sigla di chi l'ha fatta), un paziente con codice già presente viene rinominato, e «Annulla ultimo import» in Home ripristina lo stato precedente. Il file va inviato solo con canali approvati dall'ospedale. Senza backup, cancellando i dati del browser o cambiando telefono si perdono.

**Importazione da M3** (pulsante nella Home): l'esportazione Excel della cartella clinica viene letta sul dispositivo, senza inviarla né salvarla. Si sceglie un ricovero e l'app scrive gli esami di laboratorio nelle giornate di un paziente nuovo o già presente; sesso, età e peso sono proposti dal file, altezza e diagnosi si inseriscono a mano. Il potassio viene solo dall'emogas, l'emoglobina solo dal laboratorio e il sodio resta doppio (laboratorio ed emogas, con due grafici). Nome, data di nascita e codici di cartella non entrano nell'app, e i valori scritti o corretti a mano non vengono sovrascritti. Il file esportato contiene identificativi: non va mai aggiunto a questo repository.

## Come si usa

- Telefono: apri l'indirizzo dell'app e scegli «Aggiungi a schermata Home»; poi funziona anche senza rete.
- Computer: apri l'indirizzo dell'app nel browser, oppure apri `index.html` dalla cartella.

Giornata rapida: i dati essenziali (fase, REE stimato dal ventilatore con VO₂ e VCO₂ calcolate passo per passo da volume corrente, frequenza, EtCO₂ e PaCO₂, nutrizione, bilancio azotato, PCR, urea/creatinina, fosforo, tolleranza) con calcoli e decisione che si aggiornano mentre scrivi; i campi hanno più/meno e mostrano il valore di ieri. Giornata completa: tutti i campi; i due modi usano gli stessi dati e si può passare dall'uno all'altro. «Calcolo rapido» dalla home: REE, bilancio azotato, UCR e kcal/kg senza salvare nulla.

Pagine del paziente (barra in basso sul telefono, schede in alto sul computer): **Cruscotto** (fase di oggi, traiettoria giorno per giorno con fasi, eventi, calorimetria, ecografia e prelievi, decisione su energia e proteine, ultimo livello tollerato e risposta all'ultimo aumento, segnali di oggi, prossime misure, fenotipo del paziente), **Nutrizione** (energia e proteine erogate giorno per giorno contro REE, prescritto e obiettivo della fase, con la quota non nutrizionale di propofol, glucosio e citrato, via, ore di sospensione e motivo, tolleranza gastrointestinale, deficit cumulativo e riepilogo per fase), **Calorimetria**, **Esami** (trend e consigli di tendenza), **Muscolo** (ecografia del quadricipite), **Giornate** e **Profilo**. Il Cruscotto segue le cinque domande della nutrizione di precisione: chi è il paziente, in che fase si trova, che cosa spende e che cosa tollera, che cosa prescrivere, come verificare.

Fasi: **Acuta**, **Subacuta**, **Recupero**, proposte dai dati e confermate da te. Per avanzare di fase tutti i marcatori disponibili (noradrenalina, SOFA, PCR, urea/creatinina, insulina, bilancio azotato, fosforo, tolleranza gastrointestinale) devono essere concordi per più giorni consecutivi (Parametri, predefinito 2); il peggioramento è immediato e un singolo biomarcatore non basta per tornare indietro. Il «cancello di prontezza metabolica» nel Cruscotto mostra giorno per giorno questa concordanza (ipotesi nuova, da osservare nei pazienti). Un evento acuto (shock, sepsi, intervento, ipertensione endocranica, peggioramento respiratorio…) in un paziente che stava migliorando è un **rientro in fase acuta**: l'app propone di tornare all'ultimo livello tollerato, mostra le voci da rivalutare (nuova calorimetria, fosforo, PCR, bilancio azotato) e si spunta da sola quando inserisci i dati. Il REE di riferimento è quello misurato nella giornata o, altrimenti, l'ultimo REE misurato del paziente (finché è recente e senza eventi acuti dopo); solo in mancanza di misure si usano 25 kcal/kg.

Per provare tutto senza inserire dati: «Prova con un paziente simulato» nella Home, oppure l'indirizzo dell'app seguito da `?demo` (14 giorni di una emorragia subaracnoidea con shock settico al giorno 10).

## Struttura del repository

- `index.html`: schema dei campi, calcoli (REE, bilancio azotato, UCR), lettura metabolica, tendenze, grafici e schede della giornata.
- `assets/m3.js`: importazione degli esami dall'esportazione Excel di M3 (lettura del file senza librerie, scelta dei valori giornalieri, unità).
- `assets/traj.js`: fasi, eventi e rientro, tolleranza metabolica, ultimo livello tollerato, risposta all'ultimo aumento, decisione, rivalutazione, prossime misure e grafico della traiettoria.
- `assets/pages.js`: home, struttura del paziente, Cruscotto e paziente simulato.
- `assets/ingresso.js`: pagina «Valutazione all'ingresso» (peso e polpaccio, NUTRIC e rischio di rialimentazione, malnutrizione secondo i criteri GLIM, ecografia di partenza).
- `assets/approccio.js`: pagina «Approccio nutrizionale» (rialimentazione, tiamina, elettroliti, vitamine e oligoelementi, glutammina, Abound) con le dosi del solo protocollo di reparto.
- `assets/calorimetria.js`: pagina «Calorimetria» (REE di riferimento di oggi e quanto fidarsene, quando rimisurare, andamento delle misure con ciò che è cambiato, alternative senza calorimetro).
- `assets/esami.js`: pagina «Esami» (traiettorie con cursore comune sullo sfondo delle fasi e degli eventi, asse endocrino, lettura delle tendenze).
- `assets/monitoraggio.js`: pagina «Cosa dosare e quando» (esami e misure in scadenza secondo il protocollo di reparto e le condizioni del paziente, con le differenze rispetto alla letteratura).
- `assets/lesioni.js`: cute e lesioni da decubito (Braden, stadiazione NPIAP 2016 con schema illustrato, nutrizione e lesioni).
- `assets/muscolo.js` e `assets/eco.html`: pagina Muscolo (esposizione per fase e giorni di ricovero, variazioni, importazione) e strumento di misura su DICOM.
- `assets/fogli/`: foglio operativo della calorimetria con il Q-NRG+ (PDF e versione stampabile).
- `assets/gi.js`: focus gastrointestinale (ristagno, vomito, distensione, diarrea) con passi del protocollo di reparto e letteratura.
- `assets/regole.js`: scheda «Regole e letteratura» (fase, cancello, decisione con etichette e fonti).
- `assets/nutrizione.js`: pagina Nutrizione fornita (grafico, riepilogo per fase, letture dell'andamento, deficit cumulativo).
- `assets/styles.css`: aspetto dell'app (palette dell'icona, tema chiaro e scuro).
- `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: servono per installarla sul telefono e usarla offline.
- `docs/Revisione_consigli_tendenza.md`: tutte le regole di tendenza con soglie, testo mostrato e fonti, per la revisione.
- `docs/Regole_fase_e_decisione.md`: le regole di fase, rientro, tolleranza metabolica e decisione con le fonti, per la revisione.
- `fonts/`: i caratteri Inter (testo e campi) e Bricolage Grotesque (titoli), con licenza SIL Open Font License 1.1 (`fonts/Inter-OFL.txt`), inclusi nell'app per funzionare anche offline.
- `tests/test.html`: verifiche automatiche (formule, regole, schede, salvataggio).

## Verifiche automatiche

Le verifiche cancellano i dati dell'app sull'indirizzo in cui girano, quindi vanno eseguite solo in locale e su una porta diversa da quella che usi per lavorare. Dalla cartella del progetto: `python3 -m http.server 8765`, poi apri `http://localhost:8765/tests/test.html` nel browser. In fondo alla pagina compare «RIEPILOGO: n ok, 0 fail». Se la pagina è aperta da un indirizzo diverso da localhost, i test non partono.

## Fonti

L'elenco completo dei riferimenti è nell'app, in «Parametri e fonti», e in fondo a `docs/Revisione_consigli_tendenza.md`. Alcuni riferimenti hanno gli estremi bibliografici ancora da completare e sono segnalati come tali.
