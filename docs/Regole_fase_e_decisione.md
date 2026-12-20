# Regole di fase, rientro, tolleranza e decisione

Documento per la revisione. Ogni regola è una scelta dell'app costruita sulle fonti indicate: nessuna è validata per guidare da sola la dose di nutrienti, e l'evidenza è nel complesso di forza molto bassa. Le soglie segnate come «scelta dell'app» non derivano da studi e si possono cambiare nel codice (`assets/traj.js`) o, dove indicato, in Parametri.

## Fase del giorno

Le fasi sono tre, sovrapposte e reversibili: Acuta (catabolica precoce, instabile), Subacuta (stabilizzazione), Recupero (riabilitazione). Non esiste un marcatore validato per riconoscerle e le fonti le descrivono con caratteristiche cliniche, non con soglie: la fase va definita dalla fisiologia e dalla traiettoria, non dal giorno di ricovero. Arabi 2026 propone di inferire le transizioni dal trend giornaliero del SOFA, dall'entità dell'insulino-resistenza e dai marcatori infiammatori seriati (PCR), insieme a segni clinici (svezzamento dai vasopressori, risveglio, ripresa della mobilizzazione, fame). La tabella 3 di van Zanten 2026 chiede di avanzare solo dopo un miglioramento emodinamico e d'organo «sostenuto», di mantenere quando la risposta è incerta e di tornare indietro con un peggioramento, senza usare un singolo biomarcatore come trigger automatico. Il consenso 2023 indica la noradrenalina ≥ 0,2 µg/kg/min come dose alta. Nessuna fonte definisce numericamente «sostenuto»: i numeri qui sotto sono scelte dell'app, riviste da te prima dell'uso.

**Marcatori del giorno.** Ogni marcatore disponibile è letto come concorde con l'avanzamento, sfavorevole (ma non in peggioramento), in peggioramento oppure non disponibile.

- Clinica (gruppo H): noradrenalina (peggiora se sale di almeno 0,05 µg/kg/min rispetto al giorno prima; sfavorevole se ≥ 0,2), SOFA (peggiora se sale di almeno 2 punti; sfavorevole se ≥ 9 senza miglioramento), eventi acuti del giorno, CRRT appena avviata.
- Risposta metabolica (gruppo R): PCR, rapporto urea/creatinina (BUN/Cr), insulina (UI/h massime se inserite, altrimenti UI/die), fosforo, bilancio azotato, tolleranza gastrointestinale. PCR, urea/creatinina e insulina peggiorano se aumentano sia in modo relativo (almeno `trend_pct`, 10%, sui più recenti `trend_finestra`, 3 valori; la PCR sempre sulle ultime due misure) sia in modo assoluto (PCR ≥ 10 mg/L, urea/creatinina ≥ 2 punti, insulina ≥ 0,5 UI/h o 4 UI/die). Il fosforo ha due soglie con ruoli diversi: < 2,0 mg/dl (0,65 mmol/L) o un calo di almeno 0,5 mg/dl (circa 0,16 mmol/L) è intolleranza e rischio di rialimentazione (soprattutto all'avvio o a ogni aumento dell'apporto; Stoppe, Lee, Arabi 2026); sotto 0,8 mmol/L (≈ 2,5 mg/dl) il paziente non è ancora pronto per la fase tardiva, e questo ferma l'avanzamento senza far tornare indietro (scelta dell'app). Il bilancio azotato peggiora se cala di almeno `nb_delta` e resta sfavorevole se stabile ma sotto −5 g N/die. Un dato più vecchio di 2 giorni non conta per la fase; nel consiglio di oggi la PCR vale fino a 7 giorni, perché il prelievo è settimanale.
- Funzione (gruppo F): mobilizzazione, stato di coscienza, alimentazione per os. Contano solo per il Recupero.

**Candidato del giorno.**

- Acuta se c'è un peggioramento o un segnale sfavorevole clinico (gruppo H), oppure almeno due marcatori di risposta in peggioramento. Un marcatore di risposta da solo non basta.
- Se un solo marcatore di risposta è in peggioramento o sfavorevole, i dati sono discordanti: la fase si mantiene e non si avanza.
- Subacuta se tutti i marcatori disponibili sono concordi, con dati minimi: noradrenalina, SOFA e almeno un marcatore di risposta con due valori. Senza questi dati l'app non propone nulla.
- Recupero se, in più, la noradrenalina è zero da almeno due giorni, il SOFA è migliorato di almeno 2 punti dal suo picco (o è ≤ 2), ci sono almeno due segnali di recupero (mobilizzazione attiva, per os, sveglio e collaborante) e nessun segnale funzionale sfavorevole (mobilizzazione impossibile, sedazione profonda).

**Persistenza.** L'avanzamento di un gradino richiede che il candidato sia almeno quel gradino per `fase_giorni` giorni consecutivi (Parametri, predefinito 2, cioè circa 48 ore). Il peggioramento verso l'acuta è immediato. Il passaggio da Recupero a Subacuta per sola mancanza di segnali di recupero richiede anch'esso la persistenza. Nei giorni di attesa la fase resta quella precedente e l'app mostra «candidata: … da k giorni su N». La fase impostata da te vince sempre.

**Tolleranza.** Fosforo, insulina, urea/creatinina e tolleranza gastrointestinale lavorano sulla decisione su energia e proteine e, per i soli casi di concordanza o discordanza, sull'avanzamento di fase. Schmidbauer 2026 osserva che l'intolleranza metabolica può durare oltre la fase acuta: per questo la tolleranza metabolica resta un concetto separato dalla fase.

## Rientro in fase acuta

Un peggioramento clinico (evento acuto: shock o peggioramento emodinamico, nuova infezione o sepsi, intervento chirurgico, ipertensione endocranica o ischemia ritardata, peggioramento respiratorio, più sedazione o curarizzazione o ipotermia; noradrenalina o SOFA in aumento oltre la soglia minima; CRRT appena avviata), oppure due marcatori di risposta in peggioramento, in un giorno in cui il paziente era già in Subacuta o Recupero è un **rientro**: la fase torna Acuta e l'episodio dura finché la fase non risale. Un singolo biomarcatore in peggioramento non fa rientrare ma ferma l'avanzamento. Se il paziente era già in fase acuta, l'evento resta segnato ma non è un rientro. La tabella 3 di van Zanten 2026 propone di tornare all'ultima esposizione tollerata e di riavanzare solo dopo un miglioramento sostenuto (ipotesi di ricerca).

## Cancello di prontezza metabolica (ipotesi da osservare)

È la vista, nel Cruscotto, dei marcatori concordi. Il cancello è aperto quando nessun marcatore disponibile (gruppi H e R) peggiora o è sfavorevole, con i dati minimi sopra. Sintetizza l'idea di «prontezza metabolica» di un protocollo interno di studio (PCR stabile o in calo, urea/creatinina piatta o in calo, bilancio azotato in miglioramento, nessun fosforo che cala di nuovo, su 24–48 ore) e vi aggiunge il fabbisogno insulinico (Stoppe 2024: un calo del fabbisogno di insulina e dell'UCR può indicare l'inizio della «responsività metabolica»). È un'ipotesi nuova, non pubblicata e non validata: l'app la mostra giorno per giorno (card dedicata e riga «Gate» nel grafico) perché tu la possa osservare nei pazienti, e usa la stessa concordanza per l'avanzamento di fase. Cautele: l'urea/creatinina sale in modo fisiologico dal giorno 3–4 in tutti i pazienti e continua a salire in chi sviluppa malattia critica persistente (Haines 2019), ed è confusa da diuretici, sanguinamento digestivo, insufficienza renale e CRRT (Gunst 2019); nella prima settimana può quindi tenere chiuso il cancello. Sulla soglia assoluta dell'UCR l'app usa quella di Stoppe 2024 (tabella 1): BUN/Cr tra 20 e 35 atteso, > 35 catabolismo proteico aumentato, apporto proteico alto o ridotta eliminazione renale, < 20 catabolismo ridotto o apporto basso. Paulus 2025 è citato per ≥ 20 come associato a mortalità, ma il testo originale non è stato verificato. Il cancello usa comunque il trend, non una soglia assoluta.

## Rivalutazione dopo un evento

Compare per 7 giorni dopo l'ultimo evento (scelta dell'app) o finché dura il rientro. Le voci si spuntano da sole guardando i dati inseriti dopo l'evento.

- Stabilizzare prima di riavanzare (van Zanten 2026; Patel e McClave 2026).
- Ultimo livello tollerato prima dell'evento e ripartenza da lì o più in basso (circa 70% del REE finché instabile).
- Nuova misura del REE quando stabile: il REE cambia con la gravità e dopo sepsi, interventi, CRRT o cambi di sedazione (Schmidbauer 2026; corso del 24 settembre 2026).
- Fosforo, potassio e magnesio prima di risalire (Lauwers 2025; Doig 2015).
- Se l'apporto è stato sotto il 50% del REE per più di 5 giorni: rischio di rialimentazione, tiamina, elettroliti e risalita lenta (criteri ASPEN del protocollo di reparto).
- PCR e urea/creatinina come nuova linea di base (Paulus 2025; Merker 2020).
- Bilancio azotato 24–48 ore dopo il nuovo apporto (Berger 2019).

## Tolleranza metabolica

Da Schmidbauer 2026 (Neurocrit Care, 52 pazienti neurocritici, 317 misure): intolleranza metabolica = fosfato < 0,65 mmol/L (circa 2,0 mg/dl) e/o insulina > 1 UI/h, presente nel 32% delle osservazioni e più probabile con temperatura alta e con rapporto erogato/prescritto alto, meno nelle donne. Il protocollo di quel centro dal giorno 4: 100% del REE se insulina ≤ 1 UI/h e fosfato ≥ 0,65; 50% se 2–4 UI/h; 25% se > 4 UI/h e/o fosfato < 0,65. Tra 1 e 2 UI/h l'articolo non indica una quota: l'app mostra «intermedia» senza percentuale. Sono marcatori surrogati e non validati; l'insulina dipende anche da diabete, steroidi, catecolamine e CRRT. Serve il campo «Insulina: velocità massima nelle 24 h».

## Ultimo livello tollerato

È l'ultimo giorno in cui l'apporto era a posto: nessun evento acuto, tolleranza metabolica non ridotta né minima, fosforo ≥ 2,0 mg/dl, nessuna intolleranza gastrointestinale (ristagno ≥ 500 ml, vomito, 3 o più scariche, distensione), e senza intolleranza il giorno dopo (a meno che l'evento acuto la spieghi). Scelta dell'app, ispirata all'«ultima esposizione tollerata» di van Zanten 2026.

## Risposta all'ultimo aumento

Un aumento è +100 kcal o +0,2 g/kg rispetto al giorno prima (scelta dell'app) e conta solo se è degli ultimi 4 giorni. Si confrontano il giorno prima e i 3 successivi: urea/creatinina (in aumento dopo più proteine), fosforo (calo di almeno 0,5 mg/dl o sotto 2,0), tolleranza metabolica, tolleranza gastrointestinale, e come informazione la PCR. Esito: tollerato, non tollerato, incerto, troppo presto. È una lettura descrittiva: la risposta del singolo paziente a un gradino non è validata come guida alla dose.

## Decisione su energia e proteine

- Obiettivo di energia per fase: Acuta circa 70% del REE (e dose trofica 400–600 kcal/die con shock non controllato o vasopressori in aumento), Subacuta 80–100%, Recupero 100% (protocollo di reparto, consenso 2023, Arabi 2026).
- Energia sopra il REE misurato (> 100%): riduci. Fosforo < 2,0 mg/dl: restringi temporaneamente (De Waele e van Zanten 2022). Tolleranza metabolica ridotta o minima con apporto sopra la quota indicata: riduci.
- Quoziente respiratorio misurato > 1,0: sospetta eccesso, dopo aver escluso artefatti.
- Proteine: target del profilo di rischio del protocollo e intervalli illustrativi per fase (0,4–0,8, 0,8–1,0, 1,0–1,2 g/kg, non validati); riduci con bilancio azotato > +3 g N/die (protocollo). Urea più che raddoppiata: torna all'ultimo livello tollerato in qualsiasi giorno (scelta dell'app: Haines 2024 mostra un'associazione con la mortalità, Stoppe, Lee, Arabi 2026 riducono le proteine se l'urea sale all'improvviso con creatinina stabile, van Zanten 2026 considera il ritorno una strategia da verificare). UCR in aumento dopo un aumento proteico: fino al giorno 10 mantieni (il rapporto sale anche per la fase acuta, Paulus 2025), dopo torna alle proteine di prima dell'aumento; il limite al giorno 10 è una scelta operativa dell'app.
- Se il livello di oggi è già il più basso tollerato durante un rientro: «Rientro: non avanzare».

## REE di riferimento portato avanti

Senza misura nella giornata si usa l'ultimo REE misurato (calorimetria o VO₂ e VCO₂, non la stima guidata) se più recente di 5 giorni (parametro «Validità del REE misurato», scelta dell'app: il protocollo ripete la misura ogni 3–4 giorni); se dopo la misura c'è stato un evento acuto l'app lo segnala «da rimisurare». Solo senza misure valide si usano 25 kcal/kg. Le equazioni predittive sono imprecise nel singolo paziente neurocritico: nello studio di Schmidbauer 2026 solo il 59% delle stime cadeva entro ±15% del REE misurato, con distorsioni oltre 200 kcal se BMI > 30.

## Pagina Nutrizione fornita

La pagina mostra quanto arriva davvero al paziente, senza dare ordini di dose. Obiettivo energetico di fase sul REE di quel giorno: acuta o rientro 70%, subacuta 80–100%, recupero 100% (protocollo di reparto e consenso 2023, gli stessi valori usati dalla decisione del Cruscotto). L'energia totale comprende la quota non nutrizionale (propofol 1,1 kcal/ml, glucosio 3,4 kcal/g, citrato 0,59 kcal/mmol, modificabili in Parametri). Il «prescritto» è un campo facoltativo: senza di esso la pagina non calcola la quota di prescrizione arrivata.

Letture dell'andamento, tutte descrittive. Oggi sotto o sopra l'obiettivo di fase di oltre 5 punti percentuali (scelta dell'app). Sopra il 110% del REE misurato. Prescrizione non rispettata se negli ultimi 3 giorni è arrivato meno dell'85% dell'energia prescritta (scelta dell'app). Energia non nutrizionale almeno al 10% dell'energia totale, o variata di almeno 100 kcal rispetto a ieri (scelte dell'app: servono a ricordare di ricalcolare la nutrizione quando cambia il propofol). Tre giorni consecutivi sotto il 50% del REE come informazione, cinque come avviso di rischio di rialimentazione (criteri ASPEN, come nel protocollo). Proteine rispetto al target del profilo di rischio.

Deficit cumulativo: somma giorno per giorno della differenza tra l'energia erogata e il REE di riferimento (e, a parte, il limite inferiore dell'obiettivo di fase); per le proteine, la differenza dal limite inferiore del target del profilo moltiplicato per il peso di calcolo. I giorni senza dato non contano. In fase acuta un deficit rispetto al REE è in parte voluto; nessuna soglia di deficit cumulativo è validata per cambiare la dose, quindi l'app lo mostra senza semaforo.

Sospensioni: due campi facoltativi nella giornata (ore di sospensione e motivo: procedura o digiuno pre-operatorio, intolleranza gastrointestinale, instabilità emodinamica, problema di sonda o accesso, altro) spiegano la differenza tra prescritto ed erogato.

## Obiettivi per fase e nuovi segnali di intolleranza

Stoppe, Lee e Arabi 2026 (tabella 2) propongono, per fase: acuta con apporto di mantenimento (5–10 kcal/kg/die e 0,2–0,6 g/kg di proteine) con SOFA > 8, vasopressori in escalation o insufficienza d'organo grave; subacuta con salita in circa 3 giorni fino a 15–20 kcal/kg/die e 0,8–1,0 g/kg; recupero con 20–25 kcal/kg/die e 1,0–1,2 g/kg, di più con la riabilitazione. Tornare alla strategia della fase acuta in caso di deterioramento. Segnali di intolleranza metabolica: calo del fosfato > 0,16 mmol/L entro 72 ore dall'avvio (a < 0,65), glicemia > 10 mmol/L (180 mg/dl) nonostante insulina adeguata, trigliceridi > 4,5 mmol/L (400 mg/dl), urea che sale all'improvviso con creatinina stabile. L'app mostra questi numeri come riferimenti accanto alla % del REE del protocollo e ai g/kg di van Zanten 2026 (0,4–0,8, 0,8–1,0, 1,0–1,2); ora segnala anche glicemia massima > 180 mg/dl e trigliceridi > 400 mg/dl. Le fonti non coincidono sulle proteine in fase acuta (0,2–0,6, 0,4–0,8 e 1,0–1,3 nel neurocritico, Arabi 2026) né sul ristagno gastrico (500 ml nel protocollo; > 400 ml o > 250 ml in due controlli in Stoppe, Lee e Arabi 2026). Il ristagno gastrico resta a 500 ml, come nel protocollo di reparto.

La stessa scheda, con le etichette (dalla letteratura, adattamento, scelta dell'app) e le fonti, è nell'app alla voce «Regole di fase e decisione, con la letteratura» della Home.

## Danno renale acuto

Nella giornata c'è il campo «Danno renale acuto» (no; sì senza CRRT; sì con CRRT pianificata o in corso). Con AKI senza CRRT (né pianificata) la decisione limita le proteine a 0,8 g/kg/die: propone di ridurre se si supera 0,85 g/kg e di non salire sotto il tetto (Stoppe, Lee, Arabi 2026; Wischmeyer 2023 consiglia di evitare più di 1,2 g/kg in AKI senza CRRT con SOFA ≥ 9). Con CRRT pianificata o in corso il limite non si applica. Il segnale di possibile danno con più proteine nei trial (EFFORT Protein, TARGET Protein) è nei pazienti con AKI, ma nasce da analisi per sottogruppi.

## Ristagno gastrico e diarrea

Quando in una giornata compaiono ristagno ≥ 500 ml, vomito, distensione o almeno 3 scariche liquide, il Cruscotto e la pagina Nutrizione mostrano una card «Focus» con i passi da seguire, ognuno etichettato per fonte. Fonti: la flow-chart del reparto sulla nutrizione enterale e sulla gestione dell'alvo (da foto del protocollo; la frequenza della metoclopramide non è leggibile), ESPEN 2023 (verificata sul testo: ristagno > 500 ml in 6 ore come indicazione a ritardare la NE e considerare procinetici; eritromicina endovena di prima scelta, di solito 100–250 mg tre volte al giorno, efficace 2–4 giorni e ridotta a un terzo dopo 72 ore; metoclopramide 10 mg 2–3 volte al giorno in alternativa; post-pilorica se persiste; NE precoce anche con diarrea; infusione continua contro bolo RR 0,42 per la diarrea), Preiser 2021, Reignier 2013 (non monitorare il ristagno non ha aumentato la polmonite), Montejo 2010 (500 ml contro 200 ml senza eventi avversi), Whelan 2008, Arabi 2026 (post-pilorica nel trauma cranico), Liu 2026 e Lieberman 2026 (contesto neurocritico) e, marcata a parte, una sintesi di OpenEvidence (antimotilità, revisione dei farmaci, probiotici, C. difficile, rischi dei procinetici, dosi della loperamide) non verificata sui testi originali. OpenEvidence ha risposto anche sulla stipsi; nel reparto esiste già una flow-chart sull'alvo e l'app non la riproduce.

## Muscolo durante la degenza

La pagina Muscolo legge il quadricipite come traiettoria. Variazione rispetto alla prima misura: sotto il 3% errore di misura (o la variabilità tra le tre immagini, se maggiore), dal 3% possibile cambiamento reale, oltre il 12% dell'area o il 15% dello spessore clinicamente rilevante (Bode 2026, euristica non validata). La perdita attesa è una classe dell'app, non validata, che combina fase e giorni di ricovero: alta con almeno 7 giorni in fase acuta (anche non consecutivi, rientri compresi), oppure almeno 10 giorni di ricovero, oppure un rientro con almeno 5 giorni in acuta; media con almeno 3 giorni in acuta o 5 di ricovero; altrimenti bassa. Riferimenti descrittivi: circa 2% di muscolo al giorno nella prima settimana (Bode 2026), area del retto femorale −12,5% al giorno 7 e −17,7% al 10 (Puthucheary 2013, cifre dal capitolo sull'ecografia del libro di lavoro, articolo originale non riletto), 18% in 10 giorni (Overwater 2026), perdita più rapida nella malattia critica persistente (Haines 2019). Una nuova misura è consigliata dopo 7 giorni dall'ultima se la classe è media o alta, oltre alle finestre del protocollo (giorni 3–5 e 10–14). Nessuna misura ecografica decide da sola la dose di proteine.

Lo strumento di misura su DICOM (`assets/eco.html`) è la versione per l'app dello strumento di misura assistita: stessa funzione (area, spessori RF e VI, QMLT, pennazione, tracciati, copia pseudonimizzata), senza codice di studio né esportazione per la scheda dati dello studio. Lavora sul dispositivo, senza rete, e condivide con l'app la tabella delle misure: la pagina Muscolo la legge per il codice del paziente e importa area e spessori nei campi della giornata (le misure di pennazione restano nello strumento).

## Cute e lesioni da decubito

Nella giornata ci sono i campi scala di Braden (6–23), stadio più avanzato, numero di lesioni, origine (presente all'ingresso o insorta in degenza) e sedi. La pagina Muscolo mostra la traiettoria, le letture e uno schema illustrato dei tipi di lesione. Stadiazione: poster NPIAP 2016 (testo letto sul PDF): stadio 1 eritema non sbiancabile su cute integra; stadio 2 perdita parziale con derma esposto; stadio 3 perdita a tutto spessore con grasso visibile, senza fascia, muscolo, tendine, legamento, cartilagine od osso esposti; stadio 4 con questi tessuti esposti o palpabili; non stadiabile con base coperta da slough o escara; lesione profonda con area viola, marrone o rosso scuro persistente, che può evolvere in fretta. Un'escara stabile su tallone o arto ischemico non si rimuove. Braden: ≤ 9 rischio molto alto, 10–12 alto, 13–14 moderato, 15–18 lieve (StatPearls, fonte secondaria); AHRQ considera a rischio ≤ 18.

Nutrizione: la linea guida internazionale 2019 (EPUAP, NPIAP, PPPIA; documento sulla nutrizione, testo primario letto) indica per adulti con lesione malnutriti o a rischio 30–35 kcal/kg/die (raccomandazione 4.6) e 1,2–1,5 g/kg/die di proteine (4.7), e per lo stadio 2 o superiore supplementi ipercalorici e iperproteici con arginina, zinco e antiossidanti (4.10). Non dimostra che più proteine riducano l'incidenza delle lesioni e per il paziente critico cita solo ASPEN (1,2 g/kg) ed ESPEN (1,3 g/kg, progressivi) come evidenza indiretta. Per questo l'app tiene prioritari gli obiettivi di fase: in fase acuta o in rientro non forza l'apporto per la lesione; con paziente stabile e tollerante lo avvicina ai riferimenti, con il tetto di 0,8 g/kg se c'è AKI senza CRRT. Una lesione insorta in degenza e un peggioramento di stadio sono segnalati. Lo schema è un disegno originale, non una fotografia.

Nota sulla prevenzione (non è nutrizione; Quick Reference Guide 2019 e documento sul riposizionamento, testi letti): riposizionamento individualizzato (raccomandazioni 5.1–5.6, la 5.1 forte con evidenza B1); decubito laterale a 30° meglio del laterale a 90° (5.8); testata il più bassa possibile, fino a un massimo di 30° (5.9: oltre aumenta la pressione su sacro e coccige), compatibile con la testata ≥ 30° del protocollo per la nutrizione enterale; nel critico instabile giri lenti e piccoli spostamenti frequenti (5.17, 5.18); talloni sospesi (6.2); superfici scelte per il paziente, con schiuma reattiva ad alta specifica rispetto alla schiuma standard (7.4); cute sotto i dispositivi e medicazione profilattica (8.1–8.5). Sono indicazioni generali, non specifiche per la terapia intensiva neurologica.

## Approccio nutrizionale: micronutrienti e amminoacidi

La pagina «Approccio nutrizionale» parte dalla decisione su energia e proteine e aggiunge una scheda per voce, con lo stato dell'ultima giornata. Le dosi sono solo quelle del protocollo di reparto: dove il protocollo non le indica (magnesio e fosfato da correggere, vitamina D, Abound) la scheda lo dice.

**Rialimentazione.** Rischio moderato (almeno 2 criteri) o severo (almeno 1) dal profilo. Protocollo: NE al massimo 10–20 kcal/kg/die nelle prime 24 ore (5 se severo), poi +33% del target ogni 1–2 giorni; nella tabella di stratificazione 10 kcal/kg/die per 48 ore. Fosforo < 2,0 mg/dl: segnale di rialimentazione (restrizione temporanea dell'energia, De Waele e van Zanten 2022).

**Tiamina.** Rischio di rialimentazione moderato o severo, alcolismo o fosforo < 2,0: 100–300 mg per via endovenosa per 3 giorni, poi 100 mg/die fino al giorno 7 (protocollo). La linea guida ESPEN sui micronutrienti suggerisce 100–300 mg/die per almeno 3–4 giorni (riportata da de Man 2025, testo letto); nessuna prova per dosi farmacologiche prolungate. Età > 65, CRRT e comorbidità ad alto rischio sono mostrate come fattori da valutare.

**Fosfato, magnesio, potassio.** Ogni giorno nei primi 3 giorni (7 se il rischio di rialimentazione è alto), poi ogni settimana (protocollo 6.8).

**Vitamine e oligoelementi.** Cernevit + Addamel per via endovenosa nei primi 3–5 giorni se la NE non è a regime, ogni giorno con la NP; vitamina K 1 fiala a settimana con la NE; 25-OH vitamina D, folati e B12 dopo la seconda settimana; con CRRT folati 1 mg/die, B6 10 mg/die, B1 25–100 mg/die, selenio 100 mcg/die, magnesio 1 g × 3/die. ESPEN 2023: micronutrienti ogni giorno con la NP (grado B); antiossidanti ad alte dosi senza carenza dimostrata non vanno dati; la CRRT oltre due settimane è causa di carenze, in particolare di rame. «NE a regime» per l'app significa energia erogata almeno pari al minimo dell'obiettivo di fase.

**Glutammina e alanil-glutammina.** Il protocollo la prevede nel politrauma (0,2–0,3 g/kg/die per 5 giorni, 10–15 con ferite complesse). ESPEN 2023: dosi enterali aggiuntive nel trauma critico (R27, grado 0), non negli altri pazienti di terapia intensiva (R28, grado B), 0,3–0,5 g/kg/die nelle ustioni oltre il 20% (R26). Gunst 2018: due RCT con possibile danno, REDOXS con più mortalità nei pazienti con insufficienza multiorgano, uso non raccomandato; ESPEN 2023 legge REDOXS come squilibrio di gravità tra i bracci; Haines 2022: il rapporto urea/creatinina media il rischio associato alla glutammina. Scelta dell'app: «sconsigliata oggi» con AKI o CRRT, SOFA ≥ 9, UCR > 35, fase acuta o rientro; nel trauma cranico o midollare senza questi segnali «da valutare» (l'estensione dal politrauma al trauma cranico isolato è un'interpretazione).

**Abound.** Il protocollo lo indica se il target proteico non è raggiunto con la NE, senza dose. Contiene HMB, arginina e glutammina (produttore). HMB: effetto piccolo sulla forza (SMD 0,31) e al limite sulla massa muscolare (SMD 0,25; p = 0,05), solo due RCT nel critico (Bear 2019; la prima autrice dichiara compensi da Abbott Nutrition tra altri). Arginina: risultati contrastanti nel critico (Gunst 2018). Scelta dell'app: «da valutare» solo se la NE non raggiunge il target proteico del profilo e il motore delle proteine non sconsiglia di aumentare; «sconsigliato» con AKI senza CRRT (tetto 0,8 g/kg), urea o UCR in aumento, fase acuta o rientro.

**Rampa di rialimentazione.** Con rischio moderato o severo il «Consiglio di oggi» mette un tetto all'energia: 10 kcal/kg (moderato) o 5 (severo) per 48 ore, poi +33% del fabbisogno ogni 2 giorni, finché il tetto raggiunge il fabbisogno (al più tardi il giorno 7). Unisce la tabella 6.2 (10 kcal/kg per 48 ore) e il punto 6.3 (10–20 kcal/kg nelle prime 24 ore, 5 se severo, +33% ogni 1–2 giorni). Scelte dell'app: fabbisogno = REE di riferimento (25 kcal/kg senza misura), giorno 1 = primo giorno con energia da nutrizione inserita, calorie non nutrizionali comprese nel confronto, tolleranza di 0,5 kcal/kg.

**Tiamina.** Con rischio di rialimentazione moderato o severo lo schema del protocollo (100–300 mg EV per 3 giorni, poi 100 mg/die fino al giorno 7) è indicato nei primi 7 giorni di nutrizione, contati dal primo giorno di nutrizione; poi la voce passa a «Schema concluso». Con fosforo < 2,0 mg/dl torna indicata (dopo il giorno 7 è una scelta dell'app). La linea guida ESPEN sui micronutrienti suggerisce almeno 3–4 giorni (de Man 2025): lo schema lo rispetta.

**Proteine in CRRT.** In fase subacuta e di recupero il target è 1,8–2,5 g/kg/die (protocollo 6.12) al posto di quello del profilo; raggiunto 1,8 l'app non spinge oltre, sopra 2,5 dice di non salire. In acuta e al rientro non cambia nulla. Il protocollo scrive quel target per l'insufficienza renale cronica: applicarlo al danno acuto è una scelta dell'app, e la review 2026 non raccomanda un aumento automatico. In CRRT senza urea e volume dell'effluente il bilancio azotato è sovrastimato: si mostra ma non guida il consiglio. Il deficit proteico cumulativo e la fascia nei grafici restano riferiti al profilo.

**Vitamina D.** Si dosa dal giorno 15, poi ogni settimana (6.8 e indicatore di qualità), come in reparto; il punto 6.7 parla del giorno 21 nei pazienti a rischio.

**Glutammina.** Solo nel politrauma (voce «Politrauma» del profilo), come da protocollo 6.12: nei primi 5 giorni di nutrizione, dal 6 al 15 solo se le ferite sono complesse, poi finestra conclusa. Non adatta oggi con AKI o CRRT, SOFA ≥ 9, UCR > 35 o rientro in fase acuta; la sola fase acuta non blocca, perché è il periodo indicato. Gunst 2018 e la rianalisi di REDOXS restano le ragioni di queste cautele. ESPEN 2023 parla di trauma critico in generale: il trauma cranico isolato resta fuori per scelta di reparto.

## Cosa dosare e quando

La pagina divide gli esami dell'ultima giornata in «Da fare», «A posto» e «Più avanti o solo in certi casi». «Ultima volta» è l'ultima giornata in cui il valore è stato inserito nell'app; per il peso, che viene ricopiato da un giorno all'altro, è l'ultima in cui è cambiato.

| Esame | Frequenza usata | Quando cambia |
|---|---|---|
| Fosfato | ogni giorno nei primi 3 giorni, poi ogni 7 | quotidiano fino al giorno 7 con rischio di rialimentazione; quotidiano se ultimo valore < 2,5 mg/dl, con rischio di rialimentazione e NE sotto obiettivo, con CRRT o dopo un rientro in fase acuta |
| Magnesio | ogni giorno nei primi 3 (o 7) giorni, poi ogni 7 | quotidiano dopo un rientro |
| Potassio, sodio, glicemia | ogni giorno | |
| Urea e creatinina | ogni giorno | |
| Calcio, albumina, peso, bilancio idrico | ogni 7 giorni | |
| PCR | ogni 7 giorni | |
| Trigliceridi | ogni 7 giorni | ogni 3 con propofol, NP o ultimo valore > 400 mg/dl |
| AST e ALT | ogni 7 giorni | ogni 3 con NP |
| Azoto urinario 24 h | ogni 7 giorni | anche quando le proteine cambiano di almeno 0,2 g/kg |
| Ristagno gastrico | ogni giorno | solo con SNG o NE + NP |
| 25-OH vitamina D, folati, B12 | ogni 7 giorni | dal giorno 15 |
| Rame, selenio, zinco | da considerare | CRRT da più di 14 giorni |

Fonti: protocollo di reparto (6.3, 6.6–6.10, 6.12) per le scadenze; Berger 2019 (tab. 2, testo letto nel manoscritto accettato) dove chiede di più. Differenze mostrate nella pagina e non risolte: trigliceridi e AST/ALT due volte a settimana in Berger 2019 contro il controllo settimanale del protocollo; fosfato e magnesio quotidiani più a lungo.

Confermate in reparto: fosfato ricontrollato il giorno dopo con ultimo valore < 2,5 mg/dl; trigliceridi e AST/ALT ogni 3 giorni nelle condizioni indicate; urea e creatinina ogni giorno per tutti (checklist 6.10; il 6.8 le indica settimanali dopo i primi giorni). La PCR si fa ogni settimana col quadro nutrizionale, come in reparto (il protocollo non ne fissa la frequenza); può essere utile ripeterla già dopo 3 giorni per un trend più preciso (l'app lo suggerisce come facoltativo); la proposta di fase la usa solo se di al massimo 2 giorni. Calorimetria, ecografia e IGF-1 seguono le finestre del protocollo di misura.

## Calorimetria

La pagina mostra il REE usato oggi (lo stesso calcolo di sempre, vedi «REE di riferimento portato avanti»), l'obiettivo di fase in kcal, l'andamento delle misure e, tra una misura e la successiva, ciò che è cambiato (temperatura, noradrenalina, SOFA, coscienza, CRRT, energia erogata, peso, eventi). Gli avvisi qui sotto **non cambiano il REE usato né la decisione**. Una misura in rosso resta il riferimento e viene segnalata «da ripetere» accanto al valore, nel riquadro del Cruscotto e tra le misure da fare (scelta confermata il 19 dicembre 2026). Vale la solita validità: oltre i giorni impostati nei Parametri l'app torna alla stima.

**Quando l'app propone di rimisurare** (scelte dell'app): evento acuto dopo l'ultima misura, fase cambiata, SOFA cambiato di almeno 2 punti, temperatura di almeno 1 °C, stato di coscienza diverso, CRRT avviata o sospesa, misura più vecchia della validità impostata nei Parametri.

**Qualità di una misura**

| Colore | Quando |
|---|---|
| Rosso, da ripetere | condizioni pre-misura non rispettate, FiO₂ > 70% con PEEP > 12, RQ fuori da 0,7–1,1, PIC di 20 mmHg o più, steady state non raggiunto |
| Giallo, cautela | FiO₂ > 70% oppure PEEP > 10 (limiti di Achamrah 2021) |
| Verde | condizioni pre-misura e steady state registrati come rispettati |
| Grigio | condizioni non registrate |

**Indicazioni che non coincidono** (mostrate, non risolte): PEEP 12 (protocollo di misura) o 10 (Achamrah 2021); stabilità prima della misura 30 minuti o un'ora; RQ 0,7–1,1 o 0,67–1; finestre fisse ai giorni 3, 7, 10, 14 oppure giorno 3, poi 5–6 e a ogni cambiamento.

**Fonti**: ESPEN 2023; Achamrah N et al., Clin Nutr 2021;40:4-14 (doi 10.1016/j.clnu.2020.06.024); De Waele e van Zanten 2022; Duan 2021; DREAM-VCO2 2020; Oosterveld 2026; Schmidbauer 2026; Arabi 2026; corso di settembre 2026; protocollo di misura.

## Pagina Esami

Grafici raggruppati (quadro clinico, infiammazione, metabolismo azotato, elettroliti, glicemia e fegato, asse endocrino, vitamine) sullo stesso asse dei giorni, con le fasi sullo sfondo e una linea sugli eventi acuti. Toccando o trascinando su un grafico si sceglie la giornata e tutti mostrano il valore di quel giorno; se quel giorno il valore manca, l'ultimo precedente con il suo giorno. Compare solo ciò che ha almeno un dato. Sotto restano la tabella e i consigli di tendenza.

**Asse endocrino**: cortisolo (µg/dl), ACTH (pg/ml), fT3 (pg/ml), fT4 (ng/dl), TSH (µUI/ml), neutrofili e linfociti (10³/µL, da cui NLR). Nel protocollo di misura ai giorni 3, 7, 10, 14 (IGF-1 ai giorni 3–5 e 10–14). **Nessuna soglia e nessun suggerimento di terapia**: nelle fonti lette non c'è un valore validato nel malato acuto; questi esami non guidano la prescrizione e non entrano nella proposta di fase.

Che cosa ci si aspetta: fase acuta con T3 bassa senza aumento del TSH, IGF-1 basso, cortisolo alto; fase prolungata con GH, TSH e ACTH ridotti e cortisolo ancora alto con ACTH basso; un TSH sopra il normale può precedere la ripresa (Van den Berghe 2016; Langouche 2023). Nel neurocritico le disfunzioni ipofisarie acute sono frequenti (Vespa 2013).

**Fonti che non coincidono** (mostrate, non risolte): Vespa 2013 usa il test di stimolo con ACTH per riconoscere l'insufficienza surrenalica relativa; Langouche 2023 ritiene errata quella diagnosi, fondata sull'incremento del cortisolo totale, nello shock settico.

## Consigli di tendenza

Se salire, mantenere o ridurre lo propone solo il «Consiglio di oggi» (prima chiamato «Decisione di oggi»), che mette insieme andamenti, fase, fosforo, tolleranza, eventi e risposta all'ultimo aumento. I consigli di tendenza dicono che cosa controllare e che cosa significa l'andamento; restano le cautele specifiche (per esempio non aumentare le proteine se l'urea è più che raddoppiata). Il quadro d'insieme riporta il consiglio di oggi su energia e proteine. La fase usata è quella calcolata dall'app, non solo quella scritta a mano.

Nessun andamento viene definito «stabile»: si scrive di quanto è cambiato (in percentuale; come differenza per bilancio azotato e proteine). Le soglie (±10%, ±2 g N/die, ±0,2 g/kg, scelte dell'app) decidono solo se la variazione pesa sul consiglio.

## Valutazione all'ingresso

Pagina «Valutazione all'ingresso», raggiungibile dal Cruscotto e dal Profilo. GLIM è una diagnosi: non cambia i target, che il protocollo stabilisce su NUTRIC e rischio di rialimentazione.

- **Peso.** Peso all'ingresso (misurato, riferito o stimato), peso abituale e a quanti mesi fa si riferisce. La perdita si calcola e vale sia per la rialimentazione (protocollo §6.1: moderato ≥ 5% in 1 mese; severo ≥ 7,5% in 3 mesi o > 10% in 6 mesi; con un grado scelto anche a mano vale il più grave) sia per GLIM.
- **GLIM, criteri fenotipici** (Cederholm 2019 e 2025): calo di peso > 5% entro 6 mesi o > 10% oltre (grave > 10% o > 20%); BMI < 20 sotto i 70 anni e < 22 da 70 (grave < 18,5 e < 20); massa muscolare ridotta dalla circonferenza del polpaccio < 33 cm nei maschi e < 32 nelle femmine, togliendo 3 cm con BMI 25–30 e 7 cm con BMI 30–40 (soglie in revisione).
- **GLIM, criterio eziologico:** una malattia critica soddisfa il criterio dell'infiammazione (Cederholm 2025), quindi la diagnosi dipende dai criteri fenotipici. L'adattamento di GLIM alla terapia intensiva è ancora in lavorazione.
- **Scelte dell'app:** criteri applicati a tutti i pazienti, senza uno screening a parte; con edema un polpaccio sopra soglia non esclude la perdita muscolare; con BMI ≥ 40 il polpaccio non si classifica; con il solo polpaccio la gravità resta non definibile (non ci sono dati per graduarla).
- **Polpaccio e peso nel tempo:** si possono registrare in ogni giornata; la pagina mostra le differenze dall'ingresso.
- **Ecografia:** misura di partenza e andamento (finestre ai giorni 3–5 e 10–14); per il QMLT non c'è una soglia validata e non entra nella diagnosi GLIM (Barazzoni 2022 per l'uso dell'ecografia in GLIM).

## Prossime misure

Calorimetria: finestre del protocollo di misura (giorni 3, 7, 10, 14), più «ripeti» dopo un evento acuto successivo all'ultima misura e un avviso se la fase è cambiata dopo di essa. Ecografia del quadricipite: finestre giorni 3–5 e 10–14. Bilancio azotato: dopo ogni cambio di apporto proteico e almeno ogni settimana. PCR, urea e creatinina: la traiettoria conta più del singolo valore.

## Fonti

- Schmidbauer ML et al. Predicting energy expenditure and metabolic tolerance for medical nutrition therapy in neurocritical care. Neurocrit Care 2026. doi:10.1007/s12028-026-02728-4
- Arabi YM et al. Feeding the injured brain: nutrients, dose, timing, and monitoring. Intensive Care Med 2026;52(3):512-526. doi:10.1007/s00134-026-08324-6
- van Zanten ARH et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9
- Stoppe C et al. Toward precision in nutrition therapy. Crit Care Med 2024;53(2):e429-e440. doi:10.1097/ccm.0000000000006537
- Patel JJ, McClave SA. Nutrition therapy in critically ill adults. N Engl J Med 2026;395(2):162-174. doi:10.1056/nejmra2506111
- Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2
- Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6
- Haines RW et al. Association between urea trajectory and protein dose in critically ill adults (EFFORT Protein). Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1
- Haines RW et al. Elevated urea-to-creatinine ratio provides a biochemical signature of muscle catabolism and persistent critical illness after major trauma. Intensive Care Med 2019;45:1718-1731. doi:10.1007/s00134-019-05760-5
- Gunst J, Kashani KB, Hermans G. The urea-creatinine ratio as a novel biomarker of critical illness-associated catabolism. Intensive Care Med 2019;45:1813-1815. doi:10.1007/s00134-019-05810-y
- Stoppe C, Lee ZY, Arabi YM. Nutritional therapy and a stepwise approach in critical illness: aligning provision with metabolic phases. Curr Opin Clin Nutr Metab Care 2026;29(2):184-192. doi:10.1097/MCO.0000000000001186
- Berger MM et al. Monitoring nutrition in the ICU. Clin Nutr 2019;38(2):584-593. doi:10.1016/j.clnu.2018.07.009
- De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5
- Corso «La gestione nutrizionale nel paziente critico», 24 settembre 2026: approccio nutrizionale al danno cerebrale e fabbisogno energetico (materiale del corso).
- Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026.
- Cederholm T et al. GLIM criteria for the diagnosis of malnutrition: a consensus report from the global clinical nutrition community. Clin Nutr 2019;38:1-9. doi:10.1016/j.clnu.2018.08.002
- Cederholm T et al. The GLIM consensus approach to diagnosis of malnutrition: a 5-year update. Clin Nutr 2025;49:11-20. doi:10.1016/j.clnu.2025.03.018
- Barazzoni R et al. Guidance for assessment of the muscle mass phenotypic criterion for the GLIM diagnosis of malnutrition. Clin Nutr 2022;41:1425-1433. doi:10.1016/j.clnu.2022.02.001
