/* Scheda «Regole e letteratura»: le regole con cui l'app propone la fase e decide su energia e proteine, scritte in modo esplicito e legate alle fonti.
   Ogni regola è marcata: «Dalla letteratura» (c'è nella fonte), «Adattamento» (idea della fonte, numeri dell'app), «Scelta dell'app» (nessuno studio la sostiene).
   Se cambi una soglia nel codice (assets/traj.js) ricordati di aggiornare anche questa pagina e docs/Regole_fase_e_decisione.md. */
(function () {
  'use strict';
  const NT = window.NT;
  const LAB = { vdb16: 'Van den Berghe 2016', vdb23: 'Langouche 2023', vespa13: 'Vespa 2013', vanzanten26: 'van Zanten 2026', achamrah21: 'Achamrah 2021', duan21: 'Duan 2021', dream20: 'DREAM-VCO2 2020', oosterveld26: 'Oosterveld 2026', manuale: 'protocollo di misura', stoppe26: 'Stoppe, Lee, Arabi 2026', arabi26: 'Arabi 2026', wischmeyer23: 'Wischmeyer 2023', stoppe24: 'Stoppe 2024', schmidbauer26: 'Schmidbauer 2026',
    haines19: 'Haines 2019', gunst19: 'Gunst 2019', paulus25: 'Paulus 2025', haines24: 'Haines 2024 (RE-EFFORT)', overwater26: 'Overwater 2026', lauwers25: 'Lauwers 2025', doig15: 'Doig 2015',
    dewaele22: 'De Waele e van Zanten 2022', protocollo: 'protocollo di reparto', cancello: 'protocollo interno', berger19: 'Berger 2019', zhu22: 'Zhu 2022', puthucheary13: 'Puthucheary 2013', npiap16: 'NPIAP 2016', epuap19: 'Linea guida 2019 (EPUAP, NPIAP, PPPIA)', epuap19qrg: 'Linea guida 2019, Quick Reference Guide', deman25: 'de Man 2025', gunst18aa: 'Gunst 2018', haines22: 'Haines 2022 (REDOXS)', bear19: 'Bear 2019', abbott: 'scheda del produttore', statpearls: 'StatPearls', ahrq: 'AHRQ', corso26ree: 'corso 2026 (fabbisogno)', corso26neuro: 'corso 2026 (neurocritico)',
    espen23: 'ESPEN 2023', preiser21: 'Preiser 2021', reignier13: 'Reignier 2013 (NoMonitor)', montejo10: 'Montejo 2010 (REGANE)', whelan08: 'Whelan 2008', liu26: 'Liu 2026', lieberman26: 'Lieberman 2026', compher21: 'Compher 2021 (ASPEN)', openevidence: 'OpenEvidence' };
  const TIPO = { fonte: ['ok', 'Dalla letteratura'], adatt: ['info', 'Adattamento'], app: ['warn', 'Scelta dell\'app'], prot: ['prot', 'Protocollo di reparto'], mis: ['prot', 'Protocollo di misura'], oe: ['oe', 'OpenEvidence, non verificato'] };
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });

  const FASI = [
    ['p0', 'Acuta', 'Vasopressori in corso o in aumento; disfunzione d\'organo grave o in peggioramento; infiammazione e insulino-resistenza non controllate; ipoperfusione gastrointestinale o impossibilità di nutrizione enterale; sedazione profonda; mobilizzazione non possibile (van Zanten 2026, tab. 3).',
      'SOFA > 8, vasopressori in escalation, insufficienza d\'organo grave (AKI, insufficienza epatica acuta, ARDS): solo apporto di mantenimento fino alla stabilizzazione (Stoppe, Lee, Arabi 2026, tab. 2).'],
    ['p1', 'Subacuta', 'Vasopressori stabili o in calo; disfunzione d\'organo non più in progressione; funzione glicemica e gastrointestinale in miglioramento; coscienza in aumento; mobilizzazione che diventa possibile (van Zanten 2026).',
      'Vasopressori in calo, SOFA e APACHE in calo, coscienza migliore, avvio della mobilizzazione; PCR e IL-6 in calo: salita progressiva in circa 3 giorni (Stoppe, Lee, Arabi 2026).'],
    ['p2', 'Recupero', 'Stabilità emodinamica sostenuta; miglioramento sostanziale della disfunzione d\'organo; apporto enterale o orale affidabile; partecipazione attiva alla riabilitazione (van Zanten 2026).',
      'Libero dal supporto d\'organo; PCR e IL-6 che si normalizzano; migliore sensibilità insulinica, mobilità e guarigione delle ferite; fame (Stoppe, Lee, Arabi 2026).'],
    ['p3', 'Deterioramento (rientro)', 'Nuova infezione o chirurgia, shock ricorrente, supporto d\'organo in escalation, peggioramento renale o epatico, iperglicemia grave, intolleranza alimentare, calo marcato del fosfato, rapido rialzo di urea o UCR dopo un aumento: tornare all\'ultima esposizione tollerata e riavanzare solo dopo una nuova stabilità (van Zanten 2026).',
      'Vasopressori in aumento o peggioramento d\'organo: tornare alla strategia della fase acuta, cioè all\'apporto di mantenimento (Stoppe, Lee, Arabi 2026).'],
  ];
  const OBIETTIVI = [
    ['p0', 'Acuta o rientro', '≈ 70% del REE, non oltre (Wischmeyer 2023; protocollo di reparto)', '5–10 kcal/kg/die di mantenimento (Stoppe, Lee, Arabi 2026); con noradrenalina ≥ 0,2: 5–10 kcal/kg e < 0,4 g/kg fino alla stabilizzazione (Wischmeyer 2023)',
      '0,4–0,8 (van Zanten 2026) · 0,2–0,6 (Stoppe, Lee, Arabi 2026) · nel neurocritico 1,0–1,3, non oltre 1,3 (Arabi 2026)'],
    ['p1', 'Subacuta', '80–100% dopo il giorno 3 (Wischmeyer 2023; ESPEN)', '15–20 kcal/kg/die, da raggiungere in circa 3 giorni (Stoppe, Lee, Arabi 2026)', '0,8–1,0 (van Zanten 2026; Stoppe, Lee, Arabi 2026)'],
    ['p2', 'Recupero', '100%, con un fattore di attività se si riabilita (Wischmeyer 2023)', '20–25 kcal/kg/die, anche di più con la riabilitazione (Stoppe, Lee, Arabi 2026)', '1,0–1,2, di più con la riabilitazione (van Zanten 2026; Stoppe, Lee, Arabi 2026)'],
  ];

  const SEZ = [
    { id: 'principio', titolo: 'Principio di base', intro: 'Il paziente si valuta per la sua fase sistemica, non per il giorno di ricovero in rianimazione.', regole: [
      R('fonte', 'Il supporto nutrizionale (energia, proteine, micronutrienti) segue la fase e la direzione della traiettoria clinica: emodinamica, organi, infiammazione, tolleranza metabolica e funzione. Il numero di giorni di ricovero in rianimazione non decide la dose.', ['vanzanten26', 'stoppe26', 'arabi26']),
      R('fonte', 'Le fasi sono dinamiche, si sovrappongono e si invertono con un peggioramento: un paziente in recupero può tornare in fase acuta, per esempio dopo uno shock settico al decimo giorno, e in quel caso si torna all\'ultimo livello tollerato.', ['arabi26', 'vanzanten26', 'stoppe26']),
      R('fonte', 'Il tempo di degenza conta per un altro motivo, il muscolo: si perde progressivamente più a lungo si resta in rianimazione (circa il 18% nei primi 10 giorni) e più in fretta nella malattia critica persistente.', ['overwater26', 'haines19']),
      R('app', 'Il follow-up del muscolo considera entrambe le cose: l\'atteso di perdita è più alto nei giorni in fase acuta (anche in rientro, a prescindere da quando avviene) e cresce con i giorni di degenza. È un\'idea dell\'app, non validata.', []),
      R('fonte', 'Nessuna fase è riconosciuta da un marcatore validato: i criteri sono descrittivi e i numeri dell\'app sono ipotesi di lavoro.', ['vanzanten26', 'arabi26', 'stoppe26']),
    ] },
    { id: 'fasi', titolo: 'Le fasi nella letteratura', intro: 'Come le descrivono le fonti (non sono soglie).', fasi: FASI, extra: 'Nel paziente neurocritico: il trauma cranico ha un\'iperglicolisi precoce seguita da ipometabolismo prolungato, l\'emorragia subaracnoidea un ipercatabolismo sistemico sostenuto; la fase catabolica precoce può superare i 7 giorni nel trauma cranico grave con disautonomia (Arabi 2026).', src: ['vanzanten26', 'stoppe26', 'arabi26'] },
    { id: 'obiettivi', titolo: 'Obiettivi nutrizionali per fase', intro: 'Riferimenti illustrativi: nessuno è validato come requisito individuale e le fonti non coincidono, soprattutto sulle proteine in fase acuta.', obiettivi: OBIETTIVI, extra: 'L\'app usa la percentuale del REE per l\'energia e mostra le proteine come intervallo di letteratura accanto al target del profilo di rischio del protocollo. L\'energia non nutrizionale (propofol, glucosio, citrato) si conta sempre.', src: ['wischmeyer23', 'vanzanten26', 'stoppe26', 'arabi26', 'protocollo'] },
    { id: 'fase', titolo: 'Come l\'app propone la fase', intro: 'Ogni giorno l\'app legge i marcatori disponibili e propone un candidato; la fase cambia con concordanza e persistenza.', regole: [
      R('adatt', 'Marcatori letti: noradrenalina e SOFA (emodinamica e organi); PCR, urea/creatinina e fabbisogno insulinico (risposta metabolica); fosforo, bilancio azotato e tolleranza gastrointestinale; per il recupero mobilizzazione, coscienza e alimentazione per os.', ['arabi26', 'vanzanten26', 'stoppe26', 'stoppe24']),
      R('fonte', 'Noradrenalina ≥ 0,2 µg/kg/min = dose alta.', ['wischmeyer23']),
      R('fonte', 'SOFA > 8 (cioè ≥ 9) = disfunzione d\'organo importante.', ['stoppe26', 'wischmeyer23']),
      R('app', 'Soglia minima di peggioramento: noradrenalina in aumento di almeno 0,05 µg/kg/min rispetto al giorno prima; SOFA in aumento di almeno 2 punti. Variazioni più piccole non contano.', []),
      R('adatt', 'PCR, urea/creatinina e insulina peggiorano se aumentano di almeno il 10% sugli ultimi 3 valori (la PCR: sulle ultime due misure) e di una quantità assoluta minima (PCR 10 mg/L, urea/creatinina 2 punti, insulina 0,5 UI/h o 4 UI/die). Un dato più vecchio di 2 giorni non conta.', ['arabi26', 'stoppe24', 'overwater26']),
      R('fonte', 'Urea/creatinina (BUN/Cr, mg/dl): 20–35 atteso, senza catabolismo e con filtrato normale; > 35 catabolismo proteico aumentato o bassa massa muscolare, apporto proteico alto, ridotta eliminazione renale; < 20 catabolismo ridotto, apporto proteico basso o filtrato alterato. L\'app avvisa sopra 35.', ['stoppe24']),
      R('fonte', 'L\'urea/creatinina sale in modo fisiologico dal giorno 3–4 in tutti i pazienti e continua a salire nella malattia critica persistente; dipende anche da diuretici, sanguinamento digestivo, insufficienza renale e CRRT. Nella prima settimana può tenere chiuso il cancello. Un\'altra fonte (Paulus 2025, testo originale non verificato) è citata per ≥ 20.', ['haines19', 'gunst19', 'paulus25']),
      R('fonte', 'Fosforo, primo ruolo (rischio di rialimentazione): < 0,65 mmol/L (2,0 mg/dl), o calo > 0,16 mmol/L (≈ 0,5 mg/dl) entro 72 ore dall\'avvio o da un aumento dell\'apporto, segnala intolleranza: si riduce l\'energia e si rivaluta tutto l\'avanzamento, non solo le proteine.', ['stoppe26', 'vanzanten26', 'schmidbauer26', 'doig15', 'lauwers25']),
      R('app', 'Fosforo, secondo ruolo (prontezza per la fase tardiva): sotto 0,8 mmol/L (≈ 2,5 mg/dl) il paziente non è ancora pronto per avanzare; ferma l\'avanzamento ma non fa tornare indietro. Le due soglie convivono con ruoli diversi.', []),
      R('adatt', 'Bilancio azotato: peggiora se cala di almeno 2 g N/die (parametro modificabile); resta sfavorevole se rimane sotto −5 g N/die senza migliorare.', ['zhu22', 'berger19', 'protocollo']),
      R('fonte', 'Intolleranza gastrointestinale: ristagno ≥ 500 ml, vomito, 3 o più scariche liquide o distensione (protocollo di reparto). Un\'altra fonte indica ristagno > 400 ml in un controllo o > 250 ml in due consecutivi.', ['protocollo', 'stoppe26']),
      R('adatt', 'Concordanza: per avanzare, tutti i marcatori disponibili devono essere concordi (nessuno in peggioramento o sfavorevole), con dati minimi: noradrenalina, SOFA e almeno un marcatore di risposta. Un solo marcatore di risposta sfavorevole ferma l\'avanzamento ma non fa tornare indietro («mantieni quando la risposta è incerta»).', ['vanzanten26']),
      R('app', 'Persistenza: si avanza di un gradino dopo 2 giorni consecutivi di concordanza (parametro modificabile); il peggioramento è immediato. Le fonti chiedono un miglioramento «sostenuto» senza definirlo.', ['vanzanten26']),
      R('adatt', 'Recupero: noradrenalina zero da almeno 2 giorni, SOFA ridotto di almeno 2 punti dal picco (o ≤ 2), almeno 2 segnali tra mobilizzazione attiva, alimentazione per os e paziente sveglio e collaborante, nessun segnale funzionale sfavorevole (mobilizzazione impossibile, sedazione profonda).', ['vanzanten26', 'stoppe26', 'arabi26']),
      R('adatt', 'Rientro: un evento acuto, noradrenalina o SOFA in aumento oltre la soglia, CRRT appena avviata, oppure due marcatori di risposta in peggioramento, in un paziente già in subacuta o recupero riportano in fase acuta. Un singolo biomarcatore non basta per tornare indietro.', ['vanzanten26', 'stoppe26', 'wischmeyer23']),
      R('app', 'La fase che imposti tu nella giornata vince sempre su quella proposta.', []),
    ] },
    { id: 'cancello', titolo: 'Cancello di prontezza metabolica', intro: 'Ipotesi nuova e non validata, mostrata per osservarla nei pazienti.', regole: [
      R('adatt', 'Il cancello è aperto quando nessun marcatore clinico o di risposta disponibile peggiora o è sfavorevole, con i dati minimi. Mostra giorno per giorno la concordanza che serve per avanzare.', ['cancello']),
      R('adatt', 'Sintetizza l\'idea di prontezza metabolica (PCR stabile o in calo, urea/creatinina piatta o in calo, bilancio azotato in miglioramento, nessun nuovo calo del fosforo, su 24–48 ore) e vi aggiunge l\'insulina: un calo del fabbisogno di insulina o dell\'urea/creatinina può segnalare l\'inizio della responsività metabolica.', ['cancello', 'stoppe24']),
    ] },
    { id: 'decisione', titolo: 'Consiglio su energia e proteine', intro: 'Che cosa propone la card «Consiglio di oggi» del Cruscotto. La lettura delle tendenze non dà un\'indicazione propria: il quadro d\'insieme riporta questa.', regole: [
      R('adatt', 'Obiettivo energetico di fase in % del REE: acuta o rientro 70%, subacuta 80–100%, recupero 100%. Il REE è l\'ultimo misurato (valido 5 giorni, parametro) o, senza misure, 25 kcal/kg; va rimisurato dopo un evento.', ['wischmeyer23', 'protocollo', 'schmidbauer26', 'corso26ree']),
      R('app', 'Con rischio di rialimentazione moderato o severo l\'energia ha un tetto: 5 kcal/kg (severo) o 10 (moderato) per 48 ore, poi +33% del REE di riferimento ogni 2 giorni, dal primo giorno di nutrizione (protocollo 6.2–6.3 letto come una rampa sola). Sopra il tetto il consiglio è di ridurre.', ['protocollo']),
      R('app', 'Con CRRT in fase subacuta o di recupero il target proteico è 1,8–2,5 g/kg/die al posto di quello del profilo; raggiunto 1,8 l\'app non spinge oltre. In acuta e al rientro non cambia nulla. Il protocollo (6.12) lo scrive per l\'insufficienza renale cronica; la review 2026 non raccomanda un aumento automatico con la terapia sostitutiva renale.', ['protocollo', 'vanzanten26']),
      R('app', 'In CRRT senza urea e volume dell\'effluente il bilancio azotato è sovrastimato: l\'app lo mostra ma non lo usa nel consiglio.', []),
      R('app', 'Nel «Consiglio di oggi» la PCR conta finché l\'ultima misura ha al massimo 7 giorni, confrontata con la precedente: il prelievo è settimanale.', []),
      R('fonte', 'Dopo un rientro si torna all\'ultimo livello tollerato e si riavanza solo dopo una nuova stabilità; se l\'apporto di oggi è già quel livello, non si avanza.', ['vanzanten26', 'stoppe26']),
      R('fonte', 'Fosforo < 0,65 mmol/L: restrizione calorica temporanea (< 500 kcal/die), correzione di fosforo, potassio e magnesio, tiamina; si riprende quando il fosforo si stabilizza.', ['dewaele22', 'doig15', 'lauwers25', 'protocollo']),
      R('fonte', 'Tolleranza metabolica: insulina ≤ 1 UI/h e fosfato ≥ 0,65 mmol/L = piena (100% del REE); 1–2 UI/h = intermedia (l\'articolo non indica una quota); 2–4 UI/h = ridotta (50%); > 4 UI/h o fosfato < 0,65 = minima (25%). Può durare oltre la fase acuta, quindi è separata dalla fase.', ['schmidbauer26']),
      R('fonte', 'Glicemia > 180 mg/dl (10 mmol/L) nonostante insulina adeguata e trigliceridi > 400 mg/dl (4,5 mmol/L) sono segnali di intolleranza metabolica: ridurre l\'energia.', ['stoppe26']),
      R('fonte', 'Quoziente respiratorio misurato > 1,0: sospetto eccesso di apporto, dopo aver escluso artefatti.', ['wischmeyer23']),
      R('app', 'Un gradino è un aumento di almeno 100 kcal o 0,2 g/kg rispetto al giorno prima; la risposta si legge nei 3 giorni successivi (urea/creatinina, fosforo, insulina, tolleranza gastrointestinale). Stoppe, Lee, Arabi 2026 propongono una salita in circa 3 giorni.', ['stoppe26']),
      R('fonte', 'Danno renale acuto senza CRRT (né pianificata): proteine non oltre 0,8 g/kg/die; se la CRRT è pianificata o in corso il limite non si applica. Dosi più alte vanno evitate in AKI senza CRRT, soprattutto con SOFA alto (la decisione usa il campo «Danno renale acuto» della giornata).', ['stoppe26', 'wischmeyer23']),
      R('fonte', 'Proteine: bilancio azotato > +3 g N/die: ridurre (protocollo). Il raddoppio dell\'urea si associa a più mortalità (HR 1,34, analisi esplorativa). Urea che sale all\'improvviso con creatinina stabile: ridurre le proteine; l\'app non ha un controllo a parte e la vede attraverso urea/creatinina. Dopo un forte aumento di urea o urea/creatinina conseguente a più proteine, ricontrollare nutrizione, funzione d\'organo e altre cause: tornare all\'ultimo livello tollerato è una strategia da verificare, non una raccomandazione (van Zanten 2026).', ['protocollo', 'haines24', 'stoppe24', 'stoppe26', 'vanzanten26']),
      R('app', 'Urea più che raddoppiata: «Torna all\'ultimo livello tollerato», in qualsiasi giorno. Se le proteine erano aumentate, l\'app indica quelle di prima dell\'aumento.', ['haines24', 'stoppe26', 'vanzanten26']),
      R('app', 'Urea/creatinina in aumento dopo un aumento proteico: fino al giorno 10 «Mantieni, non salire», perché il rapporto sale anche per la fase acuta; dopo il giorno 10 «Torna all\'ultimo livello tollerato», cioè alle proteine di prima dell\'aumento. Il limite al giorno 10 è una scelta dell\'app, non una soglia validata.', ['paulus25']),
      R('adatt', 'Il target proteico di partenza viene dal profilo di rischio del protocollo (NUTRIC e rischio di rialimentazione). Arabi 2026 ricorda che NUTRIC non ha dimostrato di predire una risposta diversa alle strategie nutrizionali.', ['protocollo', 'arabi26']),
    ] },
    { id: 'rival', titolo: 'Rivalutazione dopo un evento', intro: 'Compare per 7 giorni dopo l\'ultimo evento o finché dura il rientro; le voci si spuntano da sole.', regole: [
      R('fonte', 'Stabilizzare prima di riavanzare; tornare all\'ultimo livello tollerato (circa 70% del REE finché instabile).', ['vanzanten26', 'wischmeyer23']),
      R('fonte', 'Rimisurare il REE quando è stabile: cambia con la gravità, dopo sepsi, interventi, CRRT e cambi di sedazione.', ['schmidbauer26', 'corso26ree']),
      R('fonte', 'Fosforo, potassio e magnesio prima di risalire; dopo più di 5 giorni sotto il 50% del fabbisogno il rischio di rialimentazione è alto (criteri ASPEN, protocollo): tiamina, elettroliti e risalita lenta.', ['lauwers25', 'doig15', 'protocollo']),
      R('adatt', 'PCR e urea/creatinina come nuova linea di base; bilancio azotato 24–48 ore dopo il nuovo apporto.', ['paulus25', 'berger19']),
    ] },
    { id: 'muscolo', titolo: 'Muscolo durante la degenza', intro: 'Che cosa legge la pagina Muscolo (quadricipite, ecografia).', regole: [
      R('fonte', 'Gli adulti critici perdono circa il 2% del muscolo al giorno nella prima settimana; l\'area del retto femorale cala del 12,5% al giorno 7 e del 17,7% al 10; la perdita è di circa il 18% in 10 giorni.', ['bode26', 'puthucheary13', 'overwater26']),
      R('fonte', 'La perdita è più rapida nella malattia critica persistente (urea/creatinina in salita) e maggiore nei pazienti con più disfunzione d\'organo.', ['haines19', 'vanzanten26']),
      R('fonte', 'Variazione tra due misure dello stesso operatore: sotto il 3% errore di misura; dal 3% possibile cambiamento reale; oltre il 12% dell\'area o il 15% dello spessore clinicamente rilevante. Euristica non validata come criterio diagnostico.', ['bode26']),
      R('app', 'Classe di perdita attesa: alta con almeno 7 giorni in fase acuta (anche non consecutivi), oppure almeno 10 giorni di ricovero, oppure un rientro con almeno 5 giorni in acuta; media con almeno 3 giorni in acuta o 5 di ricovero; altrimenti bassa. La fase pesa a prescindere da quando avviene e i giorni di ricovero contano progressivamente.', []),
      R('app', 'Una nuova misura è consigliata se sono passati 7 giorni dall\'ultima e la classe è media o alta, oltre alle finestre del protocollo (giorni 3–5 e 10–14).', []),
      R('fonte', 'Al terzo distale della coscia non esiste una soglia validata di bassa massa muscolare per il QMLT: si legge la traiettoria. Edema e idratazione gonfiano spessore e area e possono nascondere la perdita; sopra il 5–6% di variabilità tra le immagini la misura è meno affidabile.', ['bode26']),
      R('fonte', 'Nessuna misura ecografica è validata per determinare da sola la dose di proteine.', ['vanzanten26']),
    ] },
    { id: 'decubito', titolo: 'Cute e lesioni da decubito', intro: 'Che cosa legge la sezione «Cute e lesioni da decubito» della pagina Muscolo.', regole: [
      R('fonte', 'Stadiazione NPIAP 2016: stadio 1 (eritema non sbiancabile su cute integra), 2 (perdita parziale con derma esposto), 3 (perdita a tutto spessore con grasso visibile), 4 (fascia, muscolo, tendine, cartilagine o osso esposti), non stadiabile (base coperta da slough o escara), lesione profonda (area viola o marrone persistente). Lo schema illustrato è nell\'app.', ['npiap16']),
      R('fonte', 'Una lesione profonda può evolvere in fretta o risolversi senza perdita di tessuto: rivaluta a breve. Un\'escara stabile su tallone o arto ischemico non si ammorbidisce né si rimuove.', ['npiap16']),
      R('fonte', 'Scala di Braden (6–23, più basso = più rischio): ≤ 9 molto alto, 10–12 alto, 13–14 moderato, 15–18 lieve. Un punteggio ≤ 18 indica in genere rischio.', ['statpearls', 'ahrq']),
      R('fonte', 'Nutrizione negli adulti con lesione e malnutrizione o a rischio: 30–35 kcal/kg/die (raccomandazione 4.6), 1,2–1,5 g/kg/die di proteine (4.7), supplementi ipercalorici e iperproteici con arginina, zinco e antiossidanti per lo stadio 2 o superiore (4.10). Il documento non dimostra che più proteine riducano l\'incidenza delle lesioni e, per il paziente critico, rimanda a ASPEN (1,2 g/kg) ed ESPEN (1,3 g/kg, progressivi) come evidenza indiretta.', ['epuap19']),
      R('adatt', 'Nell\'app gli obiettivi di fase prevalgono: in fase acuta o in rientro non si forza l\'apporto per la lesione; con paziente stabile e tollerante ci si avvicina ai riferimenti della linea guida, con il tetto di 0,8 g/kg se c\'è AKI senza CRRT.', ['epuap19', 'stoppe26']),
      R('fonte', 'Prevenzione (nota, non è nutrizione): riposizionamento individualizzato, decubito laterale a 30° meglio che a 90°, testata il più bassa possibile (massimo 30° quando serve), talloni sospesi, superficie scelta per il paziente (schiuma reattiva ad alta specifica o alternative), cute sotto i dispositivi controllata, giri lenti e piccoli spostamenti frequenti nel critico instabile.', ['epuap19qrg']),
      R('app', 'Una lesione insorta in degenza e un peggioramento di stadio tra due valutazioni sono segnalati: rivedi superfici, posizioni, dispositivi, microclima e apporto.', []),
    ] },
    { id: 'limiti', titolo: 'Limiti e cose non ancora nell\'app', intro: 'Per non dare l\'impressione di più certezza di quella che c\'è.', regole: [
      R('fonte', 'Nessuna soglia è validata per guidare da sola la dose di nutrienti; la personalizzazione per fase è plausibile ma da testare in studi randomizzati.', ['vanzanten26', 'stoppe24', 'arabi26']),
      R('fonte', 'Le fonti non coincidono su: proteine in fase acuta (0,2–0,6, 0,4–0,8, 1,0–1,3 nel neurocritico), soglia dell\'urea/creatinina (20 o 35), ristagno gastrico (500, o 400 e 250).', ['vanzanten26', 'stoppe26', 'arabi26', 'stoppe24']),
      R('fonte', 'Non ancora implementato: ammoniemia; bilancio del potassio come proxy di fase; GDF-15 e IGF-1.', ['stoppe26', 'vanzanten26']),
    ] },
  ];

  const chip = t => `<span class="rtag ${TIPO[t][0]}">${TIPO[t][1]}</span>`;
  const srcTxt = a => a.map(k => LAB[k] || k).join(' · ');
  NT.REG = { chip, srcTxt };
  const regola = r => `<li>${chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(srcTxt(r.src))}</span>` : ''}</li>`;
  const blocchi = (arr, f) => arr.map(f).join('');
  const refs = keys => `<details class="ins info"><summary>Riferimenti completi</summary><p class="src">${[...new Set(keys)].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>`;

  NT.viewRegole = function () {
    const sezioni = SEZ.concat([NT.giSezione(), NT.approccioSezione(), NT.monSezione(), NT.calSezione(), NT.endoSezione(), NT.ingrSezione()]).map(s => {
      const keys = (s.regole || []).flatMap(r => r.src).concat(s.src || []).concat((s.blocchi || []).flatMap(b => b[1].flatMap(r => r.src)));
      let corpo = '';
      if (s.regole) corpo += `<ul class="rl">${blocchi(s.regole, regola)}</ul>`;
      if (s.blocchi) corpo += blocchi(s.blocchi, b => `<h4 class="gh">${esc(b[0])}</h4><ul class="rl">${blocchi(b[1], regola)}</ul>`);
      if (s.fasi) corpo += blocchi(s.fasi, f => `<div class="rph ${f[0]}"><b>${esc(f[1])}</b><p>${esc(f[2])}</p><p class="muted">${esc(f[3])}</p></div>`);
      if (s.obiettivi) corpo += blocchi(s.obiettivi, o => `<div class="rph ${o[0]}"><b>${esc(o[1])}</b><dl><dt>Energia (% del REE)</dt><dd>${esc(o[2])}</dd><dt>Energia (kcal/kg)</dt><dd>${esc(o[3])}</dd><dt>Proteine (g/kg/die)</dt><dd>${esc(o[4])}</dd></dl></div>`);
      if (s.extra) corpo += `<p class="hint">${esc(s.extra)}</p>`;
      return `<div class="card rsez" id="r-${s.id}"><h3>${esc(s.titolo)}</h3><p class="muted" style="margin:0 0 4px">${esc(s.intro)}</p>${corpo}${refs(keys)}</div>`;
    }).join('');
    const indice = SEZ.concat([{ id: 'gi', titolo: 'Ristagno gastrico e diarrea' }, { id: 'approccio', titolo: 'Micronutrienti e amminoacidi' }, { id: 'dosare', titolo: 'Cosa dosare e quando' }, { id: 'calorimetria', titolo: 'Calorimetria' }, { id: 'endocrino', titolo: 'Asse endocrino' }]).map(s => `<button type="button" class="chipb" data-act="goto" data-to="r-${s.id}">${esc(s.titolo)}</button>`).join('');
    return { title: 'Regole e letteratura', sub: 'fase, cancello e decisione', back: '#/', html: `<div class="rpage">
      <div class="card"><p style="margin:0 0 8px">Qui sono scritte in modo esplicito le regole con cui l'app propone la fase e decide su energia e proteine, con le fonti. Sono strumenti per ragionare sul singolo paziente, non un algoritmo validato: la fase e la dose restano una tua decisione.</p>
        <p class="muted" style="margin:0 0 10px">Ogni regola ha un'etichetta: ${chip('fonte')} c'è nella fonte; ${chip('adatt')} l'idea è della fonte, i numeri sono dell'app; ${chip('app')} nessuno studio la sostiene.</p><div class="chips-row">${indice}</div></div>${sezioni}</div>` };
  };
  NT.azioni = NT.azioni || {};
  NT.azioni.goto = t => { const el = document.getElementById(t.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
})();
