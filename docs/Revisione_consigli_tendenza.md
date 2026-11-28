# Revisione dei consigli di tendenza — Nutrition Trajectories in NeuroCriticalCare v0.6

Documento generato dal codice dell'app: ogni voce è il testo che l'app mostra quando la regola scatta, calcolato su pazienti fittizi costruiti per far scattare ciascuna regola. Serve per rivedere formulazioni, soglie e fonti; ogni modifica va riportata nel codice (`index.html`, funzione `trendAdvice`).

## Come leggere le regole

Ogni indicatore viene confrontato sugli ultimi 3 valori disponibili (primo contro ultimo). Una variazione entro ±10% è letta come stabile; per il bilancio azotato la soglia è ±2 g N/die, per le proteine ±0,2 g/kg. Queste soglie sono scelte operative dell'app, non derivano da studi, e si modificano in Parametri.

**Evidenza** indica il disegno della fonte; **forza** è una valutazione indicativa dell'app (Moderata, Bassa, Molto bassa), non un GRADE formale. Nessuna regola è un algoritmo validato.

## Punti da rivedere in particolare

- Le soglie di «stabile» (finestra di 3 valori, ±10%, ±2 g N/die, ±0,2 g/kg) sono mie scelte operative: vanno confermate o cambiate.

- La regola sul fosforo applica a qualsiasi momento un criterio studiato nei primi 2 giorni di terapia intensiva (Lauwers 2025, nutrizione parenterale precoce): è un'estrapolazione dichiarata nel testo.

- La regola sulla PCR si basa su uno studio in pazienti medici non intensivi (Merker): nel critico il ruolo della PCR come modificatore della risposta non è validato.

- Per IGF-1 non c'è alcuna soglia né azione: la regola è solo un contesto fisiopatologico.

- Il consiglio sul bilancio azotato stabilmente negativo richiama il protocollo di reparto (dopo il giorno 7, proteine al target o fino a 1,5 g/kg) ma lo subordina a fase e andamento di urea/UCR: verifica che sia coerente con come vuoi usarlo.

## Bilancio azotato

### Bilancio azotato in miglioramento

**Quando scatta:** Il bilancio azotato aumenta di almeno 2 g N/die (parametro) tra il primo e l'ultimo degli ultimi 3 valori disponibili.

**Esempio di titolo:** Bilancio azotato in miglioramento: -5,7 → 1,6 (giorni 1–3) g N/die

**Osservazione:** Nelle meta-analisi è il miglioramento nel tempo, non il valore iniziale, ad associarsi a minore mortalità (i sopravvissuti guadagnavano in media circa +4 g/die); nel neuro-critico il miglioramento si associava a minore mortalità intraospedaliera e a esiti funzionali migliori (dati osservazionali). I pazienti con bilancio migliorato ricevevano anche più proteine e calorie.

**Cosa fare:** Mantieni la strategia attuale e ricontrolla il bilancio tra 48–72 h.

**Perché:** Un bilancio che migliora indica che l'apporto e l'utilizzo degli amminoacidi si stanno riallineando alla proteolisi. La direzione è più informativa del singolo valore anche perché il calcolo ha un errore (fino a ±12 g/die nel singolo paziente usando la sola urea urinaria).

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore verde

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note). — Konstantinides FN et al. Urinary urea nitrogen: too insensitive for calculating nitrogen balance studies in surgical clinical nutrition. JPEN 1991;15:189-193.

### Bilancio azotato in peggioramento

**Quando scatta:** Il bilancio azotato diminuisce di almeno 2 g N/die nello stesso confronto.

**Esempio di titolo:** Bilancio azotato in peggioramento: 7,3 → -0,9 (giorni 1–3) g N/die

**Osservazione:** Il peggioramento può avere due cause opposte: apporto realmente insufficiente, oppure aumento della proteolisi per un nuovo stress (infezione, chirurgia, febbre), in cui la perdita non si riduce con la nutrizione. La causa decide la risposta.

**Cosa fare:** Prima di cambiare le proteine verifica: (1) erogato reale contro prescritto (interruzioni della NE, residui eliminati); (2) energia almeno al ~70% del REE, perché nei lavori il bilancio migliorava con più proteine e più calorie; (3) nuovo stress o PCR in salita (in tal caso non aumentare le proteine); (4) qualità del dato (urea inizio/fine 24 h, diuresi, effluente CRRT, diarrea). Se l'urea sale rapidamente dopo un aumento proteico, non aumentare ancora.

**Perché:** Il bilancio azotato somma ciò che entra e ciò che esce soprattutto come urea; un calo può dipendere sia da meno azoto in ingresso sia da più azoto in uscita da catabolismo muscolare.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

### Bilancio azotato stabilmente negativo

**Quando scatta:** Variazione sotto 2 g N/die e valore attuale ≤ −5 g N/die. Il consiglio cambia se le proteine sono già al massimo del target del profilo.

**Esempio di titolo:** Bilancio azotato stabilmente negativo (-5,7 g N/die)

**Osservazione:** Un bilancio negativo che non migliora nel tempo si associa a esiti peggiori (dati osservazionali), ma in fase acuta parte della perdita non è comprimibile con la nutrizione (resistenza anabolica).

**Cosa fare:** Il protocollo, dopo il giorno 7 con bilancio moderato-severo, porta le proteine al target o fino a 1,5 g/kg se tollerato. Applicalo solo se la fase è di transizione/recupero e urea/UCR non sono in salita.

**Perché:** Nelle prime fasi la proteolisi è guidata dall'infiammazione e dalla risposta endocrina di stress, non dalla carenza di substrato: la nutrizione la attenua solo in parte.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note). — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio). — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

### Bilancio azotato stabile

**Quando scatta:** Variazione sotto 2 g N/die e valore > −5 g N/die; se > +3 g N/die il consiglio è di ridurre le proteine.

**Esempio di titolo:** Bilancio azotato stabile (-1,6 g N/die)

**Osservazione:** Bilancio vicino alla parità: è l'obiettivo del protocollo (in pari, fino a +3 g/die).

**Cosa fare:** Mantieni e ricontrolla settimanalmente (o prima se cambia il quadro clinico).

**Perché:** Un bilancio in pari indica che apporto e perdite si equilibrano; un bilancio molto positivo può riflettere sovrastima dell'apporto o sottostima delle perdite.

**Evidenza e forza:** Protocollo di reparto · forza Bassa · colore verde

**Fonti:** Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

## Urea e urea/creatinina

### Urea più che raddoppiata

**Quando scatta:** L'urea plasmatica attuale è almeno il doppio del primo valore della finestra.

**Esempio di titolo:** Urea più che raddoppiata: 30 → 65 (giorni 1–3) mg/dl

**Osservazione:** Nell'analisi di RE-EFFORT un raddoppio dell'urea si associava a un rischio di morte a 30 giorni di 1,34 volte, e l'urea saliva di più con dosi proteiche maggiori (analisi esplorativa).

**Cosa fare:** Escludi disidratazione, sanguinamento digestivo e peggioramento renale; rivaluta l'apporto proteico (non aumentarlo finché l'urea non si stabilizza).

**Perché:** Più amminoacidi deaminati significa più urea prodotta (maggiore attività del ciclo dell'urea), segnale che non vengono utilizzati per sintesi proteica.

**Evidenza e forza:** Analisi post-hoc di RCT · forza Bassa · colore ambra

**Fonti:** Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1

### UCR in aumento dopo un aumento delle proteine

**Quando scatta:** BUN/Cr in aumento oltre il 10% (parametro) mentre le proteine sono salite di almeno 0,2 g/kg nella stessa finestra.

**Esempio di titolo:** UCR in aumento dopo un aumento delle proteine: 20,4 → 32,1 (giorni 1–3)

**Osservazione:** Le proteine sono salite di 0,75 g/kg nello stesso periodo. Un aumento dell'UCR può indicare più amminoacidi in ingresso nel ciclo dell'urea di quanti il corpo riesca a utilizzare. Non esiste una soglia validata per ridurre la dose.

**Cosa fare:** Non aumentare ulteriormente le proteine: valuta di mantenere l'apporto o tornare all'ultimo livello tollerato e ricontrolla urea e creatinina a 48 h, escludendo disidratazione, sanguinamento GI e peggioramento della funzione renale. È una strategia proposta dalla review 2026 come ipotesi da testare.

**Perché:** Gli amminoacidi in eccesso rispetto alla capacità di sintesi vengono ossidati e il loro azoto finisce in urea; l'UCR sale perché aumenta il numeratore.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore ambra

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1 — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

### UCR in aumento nei primi giorni

**Quando scatta:** BUN/Cr in aumento oltre il 10% senza aumento delle proteine, entro il giorno 10 di ricovero.

**Esempio di titolo:** UCR in aumento nei primi giorni: 20,4 → 26,2 (giorni 1–2)

**Osservazione:** Nel ricovero prolungato l'UCR sale nei primi 7–10 giorni (picco di ureagenesi) e poi cresce lentamente (Paulus 2025; Zijlstra; Oosterveld 2026): un aumento in questo periodo è l'andamento atteso.

**Cosa fare:** Leggilo insieme a proteine erogate, PCR e fase. Se sale con PCR in aumento è più probabile stress/infiammazione; se sale con PCR in calo e proteine al target, considera che l'apporto superi la capacità di utilizzo. Escludi disidratazione e sanguinamento GI.

**Perché:** Nella fase acuta la resistenza anabolica riduce l'utilizzo degli amminoacidi e più azoto passa nel ciclo dell'urea.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore blu

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare). — Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w

### UCR in aumento prolungato

**Quando scatta:** BUN/Cr in aumento oltre il 10% senza aumento delle proteine, dopo il giorno 10.

**Esempio di titolo:** UCR in aumento prolungato: 20,4 → 32,1 (giorni 12–14)

**Osservazione:** Oltre i primi 10 giorni un UCR che continua a salire accompagna la persistent critical illness. Attenzione: il rapporto sale anche perché la creatinina scende con la perdita di massa muscolare (la creatinina urinaria cala di circa 1%/die nei ricoveri lunghi).

**Cosa fare:** Valuta la massa muscolare (ecografia, se disponibile), rivaluta l'energia con il REE misurato e le proteine rispetto alla fase, e considera mobilizzazione/riabilitazione. Escludi cause non catabolitiche (disidratazione, sanguinamento, funzione renale o epatica, CRRT, corticosteroidi).

**Perché:** Con il perdurare della malattia il muscolo continua a degradarsi e il denominatore (creatinina) si riduce: il rapporto cresce anche senza maggior produzione di urea.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare).

### UCR in calo

**Quando scatta:** BUN/Cr in calo oltre il 10%.

**Esempio di titolo:** UCR in calo ma ancora ≥ 20: 28,0 → 23,3 (giorni 1–3)

**Osservazione:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5. Il valore resta sopra la soglia di 20 (BUN/Cr) associata a maggiore mortalità.

**Cosa fare:** Mantieni la strategia. Se energia o proteine sono sotto il target del profilo e la fase è stabile, un avanzamento graduale è plausibile: rivaluta l'UCR dopo ogni passo.

**Perché:** Meno amminoacidi in eccesso entrano nel ciclo dell'urea: significa che una quota maggiore viene utilizzata.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore blu

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6

### UCR stabile

**Quando scatta:** BUN/Cr con variazione entro il 10%.

**Esempio di titolo:** UCR stabile ma ancora ≥ 20: 23,3 → 22,2 (giorni 1–3)

**Osservazione:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5. Il valore resta sopra la soglia di 20 (BUN/Cr) associata a maggiore mortalità.

**Cosa fare:** Mantieni la strategia. Se energia o proteine sono sotto il target del profilo e la fase è stabile, un avanzamento graduale è plausibile: rivaluta l'UCR dopo ogni passo.

**Perché:** Meno amminoacidi in eccesso entrano nel ciclo dell'urea: significa che una quota maggiore viene utilizzata.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore blu

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6

## PCR e infiammazione

### PCR in aumento

**Quando scatta:** PCR in aumento oltre il 10% nella finestra.

**Esempio di titolo:** PCR in aumento: 100 → 190 (giorni 1–3) mg/L

**Osservazione:** Infiammazione alta (> 100 mg/L). Nei pazienti medici dello studio EFFORT, con PCR > 100 mg/L il supporto nutrizionale non ridusse la mortalità: nel critico il ruolo della PCR come modificatore della risposta non è validato.

**Cosa fare:** Cerca la causa (infezione, nuova chirurgia, complicanza). Finché la PCR sale, non leggere un bilancio azotato negativo o un UCR alto come "proteine insufficienti" e non aumentare apporto proteico e calorico; ricontrolla a 48 h.

**Perché:** L'infiammazione sostiene la proteolisi muscolare, l'insulino-resistenza e riduce la risposta anabolica agli amminoacidi: dare di più non ferma il catabolismo e aumenta l'urea.

**Evidenza e forza:** Analisi post-hoc di RCT (non ICU) · forza Molto bassa · colore ambra

**Fonti:** Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

### PCR in calo

**Quando scatta:** PCR in calo oltre il 10%.

**Esempio di titolo:** PCR in calo: 200 → 120 (giorni 1–3) mg/L

**Osservazione:** Infiammazione alta (> 100 mg/L). Una PCR in calo è coerente con la transizione verso la stabilità metabolica descritta nella review 2026.

**Cosa fare:** Se anche UCR è stabile o in calo, il bilancio azotato migliora e la tolleranza GI è buona, valuta un avanzamento graduale verso il target pieno; ricontrolla dopo ogni passo.

**Perché:** Con la risoluzione dell'infiammazione migliorano insulino-resistenza e utilizzo degli amminoacidi: la nutrizione può essere più efficace.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

### PCR stabile

**Quando scatta:** PCR con variazione entro il 10%; il consiglio cambia se il valore è > 100 mg/L.

**Esempio di titolo:** PCR stabile (80 mg/L): infiammazione moderata (10–100 mg/L)

**Osservazione:** Usa la PCR come contesto della risposta alla nutrizione, non come soglia per modificare la dose.

**Cosa fare:** Nessuna azione specifica.

**Perché:** La PCR è un marcatore di fase acuta: indica quanto è attiva la risposta infiammatoria, che condiziona catabolismo e insulino-resistenza.

**Evidenza e forza:** Analisi post-hoc di RCT (non ICU) · forza Molto bassa · colore verde

**Fonti:** Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

## IGF-1

### IGF-1

**Quando scatta:** Almeno due valori di IGF-1 nella finestra (qualsiasi direzione).

**Esempio di titolo:** IGF-1 in risalita: 20 → 35 (giorni 1–3) ng/ml

**Osservazione:** Nella malattia critica l'IGF-1 è basso (resistenza al GH nella fase acuta, ipo-somatotropismo nella fase prolungata). Una risalita è coerente con il recupero dell'asse e della capacità anabolica, ma nessuna soglia o azione basata sull'IGF-1 è validata.

**Cosa fare:** Annota l'andamento come contesto: non modificare la dose di nutrienti in base all'IGF-1 da solo; leggilo insieme a PCR e UCR.

**Perché:** Il GH stimola la produzione di IGF-1 e l'anabolismo; nel critico la sua azione è bloccata, quindi un IGF-1 che risale suggerisce la ripresa dell'asse.

**Evidenza e forza:** Revisione fisiopatologica · forza Molto bassa · colore blu

**Fonti:** Van den Berghe G. On the neuroendocrinopathy of critical illness: perspectives for feeding and novel treatments. Am J Respir Crit Care Med 2016 (estremi da verificare).

## Fosforo

### Ipofosfatemia da rialimentazione

**Quando scatta:** Fosforo in calo di almeno 0,5 mg/dl (≈ 0,16 mmol/L) tra le ultime due misure a distanza di non più di 2 giorni, con valore attuale < 2,0 mg/dl (0,65 mmol/L).

**Esempio di titolo:** Ipofosfatemia da rialimentazione: fosforo 3,4 → 1,8 mg/dl

**Osservazione:** Calo di 1,6 mg/dl (> 0,16 mmol/L ≈ 0,5 mg/dl) in 1 giorno, fino a < 0,65 mmol/L (2,0 mg/dl): è la definizione di ipofosfatemia da rialimentazione usata nel Refeeding RCT. Nell'analisi di EPaNIC un calo relativo, più della sola soglia assoluta, identificava i pazienti danneggiati dalla nutrizione parenterale precoce. Attenzione: lo studio riguarda i primi 2 giorni di terapia intensiva e la nutrizione parenterale: applicarlo ad altri momenti o alla NE è un'estrapolazione.

**Cosa fare:** Non proseguire l'avanzamento: correggi fosforo, potassio e magnesio e dai tiamina (protocollo), e considera una restrizione temporanea dell'apporto calorico (< 500 kcal/die secondo De Waele e van Zanten 2022): nel Refeeding RCT ha migliorato gli esiti in questi pazienti, e in questa condizione il REE non va usato come target. Riprendi l'avanzamento quando il fosforo si stabilizza.

**Perché:** La ripresa dell'alimentazione fa salire l'insulina e sposta fosfato, potassio e magnesio nelle cellule (e consuma tiamina). Un calo rapido del fosforo indica che il metabolismo non sta tenendo il passo con l'apporto, cioè poca "prontezza" a essere alimentati.

**Evidenza e forza:** Analisi post-hoc di RCT / RCT · forza Bassa-moderata · colore rosso

**Fonti:** Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2 — Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere). — De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5 — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

### Calo relativo del fosforo

**Quando scatta:** Stesso calo di almeno 0,5 mg/dl in non più di 2 giorni, ma con valore attuale ≥ 2,0 mg/dl.

**Esempio di titolo:** Calo relativo del fosforo: 3,4 → 2,6 mg/dl

**Osservazione:** Calo di 0,8 mg/dl (> 0,16 mmol/L ≈ 0,5 mg/dl) in 1 giorno. Nell'analisi di EPaNIC un calo relativo, più della sola soglia assoluta, identificava i pazienti danneggiati dalla nutrizione parenterale precoce. Attenzione: lo studio riguarda i primi 2 giorni di terapia intensiva e la nutrizione parenterale: applicarlo ad altri momenti o alla NE è un'estrapolazione.

**Cosa fare:** Evita di aumentare ancora l'apporto finché non hai ricontrollato il fosforo (entro 24 h); correggi il deficit e valuta tiamina. Se il valore scende sotto 2,0 mg/dl vale il ragionamento della ipofosfatemia da rialimentazione.

**Perché:** La ripresa dell'alimentazione fa salire l'insulina e sposta fosfato, potassio e magnesio nelle cellule (e consuma tiamina). Un calo rapido del fosforo indica che il metabolismo non sta tenendo il passo con l'apporto, cioè poca "prontezza" a essere alimentati.

**Evidenza e forza:** Analisi post-hoc di RCT · forza Bassa · colore ambra

**Fonti:** Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2 — Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere). — De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5 — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

## Spesa energetica (REE)

### REE misurato

**Quando scatta:** Almeno due valori di REE misurato (calorimetria, Weir, VO₂×7, VCO₂×8,19 o Fick) nella finestra.

**Esempio di titolo:** REE misurato in aumento: 1050 → 1330 (giorni 1–3) kcal

**Osservazione:** In ricovero prolungato la spesa energetica media sale fino a circa il giorno 10 e poi declina (andamento bifasico); esistono traiettorie ipo-, normo- e ipermetaboliche, quindi una prescrizione fissa diventa presto inadeguata.

**Cosa fare:** Riallinea l'energia erogata al nuovo REE: il consenso indica ≈70% del REE misurato in fase precoce e ≈100% con la stabilizzazione. Ripeti la misura ai cambi di fase.

**Perché:** La spesa energetica segue l'intensità della risposta di stress e la massa metabolicamente attiva: sale con l'ipermetabolismo iniziale e cala con la perdita di massa e la risoluzione dello stress.

**Evidenza e forza:** Studio osservazionale · forza Bassa · colore blu

**Fonti:** Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x

### Nessun REE misurato

**Quando scatta:** Almeno 3 giornate registrate e nessun REE misurato nell'ultima.

**Esempio di titolo:** Nessun REE misurato nell'andamento

**Osservazione:** Il riferimento energetico è la stima 25 kcal/kg, con accuratezza limitata. Il protocollo e il consenso indicano la calorimetria indiretta come riferimento dopo la stabilizzazione, e la spesa cambia nel tempo.

**Cosa fare:** Se disponibile, misura il REE (calorimetria o scambi gassosi) e ripetilo ai cambi di fase.

**Perché:** Senza misura non si distingue un paziente ipo- da uno ipermetabolico, con rischio di sotto- o sovra-alimentazione.

**Evidenza e forza:** Consenso di esperti · forza Bassa · colore blu

**Fonti:** Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio). — Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w

## Insulina e apporto

### Fabbisogno insulinico in aumento

**Quando scatta:** Insulina in aumento oltre il 10% mentre l'energia erogata aumenta oltre il 10%.

**Esempio di titolo:** Fabbisogno insulinico in aumento con apporto in aumento: 20 → 40 (giorni 1–3) UI/die

**Osservazione:** La review 2026 elenca iperglicemia grave, calo del fosforo e feeding intolerance tra i segnali di deterioramento metabolico dopo un'escalation. Non c'è una soglia validata.

**Cosa fare:** Valuta se l'avanzamento è troppo rapido per la fase: mantieni (o rallenta) l'apporto e ricontrolla glicemie e fosforo.

**Perché:** L'apporto in eccesso rispetto alla capacità di utilizzo aumenta la glicemia e il fabbisogno di insulina, segno di insulino-resistenza.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore ambra

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

### Fabbisogno insulinico in calo

**Quando scatta:** Insulina in calo oltre il 10% mentre l'energia erogata non cala.

**Esempio di titolo:** Fabbisogno insulinico in calo con apporto stabile o in aumento: 30 → 10 (giorni 2–4) UI/die

**Osservazione:** Un'insulino-resistenza che migliora mentre l'apporto non cala è coerente con la transizione verso la stabilità metabolica.

**Cosa fare:** Segnale favorevole: se gli altri indicatori concordano, l'avanzamento graduale è plausibile.

**Perché:** Con la riduzione dello stress e dell'infiammazione il tessuto risponde meglio all'insulina.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

## Muscolo (ecografia)

### Muscolo del quadricipite

**Quando scatta:** Almeno due sessioni di ecografia a distanza di almeno 3 giorni. Confronta prima e ultima misura di QMLT e area RF con la variabilità tra le 3 immagini: sopra l'errore e in calo → attenzione; sopra l'errore e in aumento → favorevole; entro l'errore → informativo.

**Esempio di titolo:** Muscolo del quadricipite: QMLT 22,1 → 19,3 (-12,7%), area RF 3,02 → 2,52 (-16,7%) in 9 giorni

**Osservazione:** Le riduzioni seriali di spessore o area sono evidenza oggettiva di deplezione muscolare in corso, anche prima che si raggiungano le soglie di bassa massa. Variabilità di acquisizione nelle tue misure: fino al 1,1%: la variazione supera questo errore. Nello studio Nutriti (bioimpedenza, 72 pazienti) la massa muscolare calava in media dell'8,4% in 7 giorni e la perdita non correlava con il debito calorico o proteico.

**Cosa fare:** Non attribuire la perdita al solo deficit nutrizionale: verifica anche infiammazione (PCR), UCR e bilancio azotato, controlla l'edema, e considera mobilizzazione e riabilitazione precoci insieme all'apporto proteico. Una perdita rapida in presenza di UCR in aumento rafforza il quadro di catabolismo persistente.

**Perché:** In fase acuta il muscolo si degrada per proteolisi guidata da infiammazione, immobilità e resistenza anabolica; l'apporto di nutrienti la attenua solo in parte, mentre il carico meccanico stimola la sintesi.

**Evidenza e forza:** Studio osservazionale · forza Bassa · colore ambra

**Fonti:** Bode A, Russell L, Hawes C, Bury C. Muscle ultrasound for nutrition assessment: practical clinical protocols. Nutr Clin Pract 2026 (online). doi:10.1002/ncp.70198 — Deana C, Gunst J, De Rosa S et al. Bioimpedance-assessed muscle wasting and its relation to nutritional intake during the first week of ICU: a pre-planned secondary analysis of the Nutriti study. Ann Intensive Care 2024;14:29. doi:10.1186/s13613-024-01262-w — Procedura di misura di calorimetria indiretta ed ecografia del quadricipite (protocollo di misura interno, v1.0).

## Quadro d'insieme

### Quadro d'insieme: possibile resistenza

**Quando scatta:** Almeno due indicatori tra bilancio azotato, UCR e PCR disponibili, e UCR e PCR in aumento insieme, oppure fosforo in calo con UCR o PCR in aumento, oppure bilancio in peggioramento con PCR in aumento.

**Esempio di titolo:** Quadro d'insieme: possibile resistenza anabolica / nuovo stress

**Osservazione:** Bilancio azotato ▲, UCR ▲, PCR ▲, fosforo in calo. Più indicatori vanno nella direzione sfavorevole.

**Cosa fare:** Mantieni o riduci all'ultima esposizione tollerata, non avanzare, cerca la causa (infezione, chirurgia, shock, intolleranza digestiva) e ricontrolla in 48 h. Riavanza solo dopo una nuova stabilità.

**Perché:** Con infiammazione attiva e ureagenesi in aumento, apportare di più non viene utilizzato e può peggiorare l'ambiente metabolico; la review propone il ritorno all'ultima esposizione tollerata come strategia da testare.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore rosso

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

### Quadro d'insieme: risposta metabolica favorevole

**Quando scatta:** Almeno due indicatori tra bilancio azotato, UCR e PCR disponibili: bilancio in miglioramento o sopra −5, UCR non in aumento, PCR non in aumento, fosforo senza calo.

**Esempio di titolo:** Quadro d'insieme: risposta metabolica favorevole

**Osservazione:** Bilancio azotato ▲, UCR =, PCR ▼.

**Cosa fare:** La fase sembra in transizione verso la stabilità: valuta un avanzamento graduale (energia verso il 100% del REE, proteine verso il target del profilo) solo se tolleranza GI e fosforo lo permettono; rivaluta dopo ogni passo.

**Perché:** Bilancio che migliora, ureagenesi stabile e infiammazione in calo indicano che l'utilizzo dei nutrienti sta aumentando: è la finestra in cui l'avanzamento ha più probabilità di essere utile.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

### Quadro d'insieme: segnali misti

**Quando scatta:** Almeno due indicatori disponibili ma né il quadro sfavorevole né quello favorevole.

**Esempio di titolo:** Quadro d'insieme: segnali misti

**Osservazione:** Bilancio azotato =, UCR =, PCR =.

**Cosa fare:** Nessun cambio automatico: mantieni, individua l'indicatore discordante e ricontrolla tutto in 48 h.

**Perché:** Quando gli indicatori non concordano, nessuno di essi è validato abbastanza da guidare da solo la dose.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore blu

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

## Riferimenti completi

- Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x

- van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

- Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6

- Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1

- Konstantinides FN et al. Urinary urea nitrogen: too insensitive for calculating nitrogen balance studies in surgical clinical nutrition. JPEN 1991;15:189-193.

- Dickerson RN. Nitrogen balance and protein requirements for critically ill older patients. Nutrients 2016 (revisione; estremi da completare).

- Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note).

- Heyland DK et al. Identifying critically ill patients who benefit the most from nutrition therapy: the development and initial validation of a novel risk assessment tool (NUTRIC). Crit Care 2011;15(6):R268.

- Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

- Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207

- Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

- Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere).

- Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare).

- Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

- Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w

- Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare).

- Van den Berghe G. On the neuroendocrinopathy of critical illness: perspectives for feeding and novel treatments. Am J Respir Crit Care Med 2016 (estremi da verificare).

- Procedura di misura di calorimetria indiretta ed ecografia del quadricipite (protocollo di misura interno, v1.0).

- Bode A, Russell L, Hawes C, Bury C. Muscle ultrasound for nutrition assessment: practical clinical protocols. Nutr Clin Pract 2026 (online). doi:10.1002/ncp.70198

- Duan JY, Zheng WH, Zhou H, Xu Y, Huang HB. Energy delivery guided by indirect calorimetry in critically ill patients: a systematic review and meta-analysis. Crit Care 2021;25:88. doi:10.1186/s13054-021-03508-6

- De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5

- Koekkoek WAC, Xiaochen G, van Dijk D, van Zanten ARH. Resting energy expenditure by indirect calorimetry versus the ventilator-VCO2 derived method in critically ill patients: the DREAM-VCO2 prospective comparative study. Clin Nutr ESPEN 2020;39:137-143.

- Deana C, Gunst J, De Rosa S et al. Bioimpedance-assessed muscle wasting and its relation to nutritional intake during the first week of ICU: a pre-planned secondary analysis of the Nutriti study. Ann Intensive Care 2024;14:29. doi:10.1186/s13613-024-01262-w