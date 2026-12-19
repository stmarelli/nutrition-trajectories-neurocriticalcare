# Revisione dei consigli di tendenza — Nutrition Trajectories in NeuroCriticalCare v1.0

Documento generato dal codice dell'app (aggiornato al 19 dicembre 2026): ogni voce riporta il testo che l'app mostra quando la regola scatta, calcolato su pazienti fittizi costruiti per far scattare ciascuna regola. Serve per rivedere formulazioni, soglie e fonti; ogni modifica va riportata nel codice (`index.html`, funzione `trendAdvice`).

## Come leggere le regole

I consigli di tendenza spiegano l'andamento e che cosa controllare. Se salire, mantenere o ridurre energia e proteine lo propone il «Consiglio di oggi», le cui regole sono in [Regole_fase_e_decisione.md](Regole_fase_e_decisione.md). Alcuni consigli di tendenza contengono però cautele specifiche: su PCR in salita, fosforo in calo, urea in salita e bilancio azotato sopra +3 g N/die.

Ogni indicatore viene confrontato sugli ultimi 3 valori disponibili (primo contro ultimo) e l'app scrive sempre la variazione: in percentuale, oppure come differenza per bilancio azotato e proteine. Nessun andamento viene definito «stabile».

Per pesare sul consiglio la variazione deve raggiungere una soglia: 10% per la maggior parte degli indicatori, 2 g N/die per il bilancio azotato, 0,2 g/kg per le proteine. Sono scelte operative dell'app, non derivano da studi; finestra, percentuale e soglia del bilancio si modificano in Parametri. Fosforo e muscolo hanno regole proprie, descritte nelle rispettive voci.

**Evidenza** indica il disegno della fonte; **forza** è una valutazione indicativa dell'app (Moderata, Bassa, Molto bassa), non un GRADE formale. Nessuna regola è un algoritmo validato.

## Punti ancora aperti

- Le soglie che pesano sul consiglio (finestra di 3 valori, 10%, 2 g N/die, 0,2 g/kg) sono scelte operative ancora da confermare.
- La regola sul fosforo applica a qualsiasi momento un criterio studiato nei primi 2 giorni di terapia intensiva (Lauwers 2025, nutrizione parenterale precoce): è un'estrapolazione dichiarata nel testo.
- La regola sulla PCR si basa su uno studio in pazienti medici non intensivi (Merker): nel critico il ruolo della PCR come modificatore della risposta non è validato.
- Per IGF-1 non c'è alcuna soglia né azione: la voce è solo un contesto fisiopatologico.
- Il consiglio sul bilancio azotato ancora negativo richiama il protocollo di reparto (dopo il giorno 7, proteine al target o fino a 1,5 g/kg), mentre se salire lo dice il Consiglio di oggi: va controllato che le due indicazioni, lette insieme, funzionino come voluto.
- Alcuni riferimenti hanno estremi da completare o da verificare: sono segnati come tali nell'elenco in fondo.

## Bilancio azotato

### Bilancio azotato in miglioramento

**Quando scatta:** Il bilancio azotato aumenta di almeno 2 g N/die tra il primo e l'ultimo degli ultimi 3 valori.

**Esempio di titolo:** Bilancio azotato in miglioramento: -5,7 → 1,6 (+7,3, giorni 1–3) g N/die

**Consiglio:** Ricontrolla il bilancio tra 48–72 h per confermare il miglioramento.

**Che cosa significa:** Nelle meta-analisi è il miglioramento nel tempo, non il valore iniziale, ad associarsi a minore mortalità (i sopravvissuti guadagnavano in media circa +4 g/die); nel neuro-critico il miglioramento si associava a minore mortalità intraospedaliera e a esiti funzionali migliori (dati osservazionali). I pazienti con bilancio migliorato ricevevano anche più proteine e calorie.

**Perché:** Un bilancio che migliora indica che l'apporto e l'utilizzo degli amminoacidi si stanno riallineando alla proteolisi. La direzione è più informativa del singolo valore anche perché il calcolo ha un errore (fino a ±12 g/die nel singolo paziente usando la sola urea urinaria).

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore verde

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note). — Konstantinides FN et al. Urinary urea nitrogen: too insensitive for calculating nitrogen balance studies in surgical clinical nutrition. JPEN 1991;15:189-193.

#### Variante: il valore attuale è ancora −5 g N/die o meno

**Esempio di titolo:** Bilancio azotato in miglioramento: -14,8 → -9,7 (+5,1, giorni 1–3) g N/die

**Consiglio:** Ricontrolla il bilancio tra 48–72 h per confermare il miglioramento. Il valore resta sotto −5 g N/die: controlla erogato reale, energia e andamento di urea e UCR.

### Bilancio azotato in peggioramento

**Quando scatta:** Il bilancio azotato diminuisce di almeno 2 g N/die nello stesso confronto.

**Esempio di titolo:** Bilancio azotato in peggioramento: 4,1 → 0,4 (-3,7, giorni 1–3) g N/die

**Consiglio:** Prima di cambiare le proteine verifica: (1) erogato reale contro prescritto (interruzioni della NE, residui eliminati); (2) energia almeno al ~70% del REE, perché nei lavori il bilancio migliorava con più proteine e più calorie; (3) nuovo stress o PCR in salita (in tal caso non aumentare le proteine); (4) qualità del dato (urea inizio/fine 24 h, diuresi, effluente CRRT, diarrea). Se l'urea sale rapidamente dopo un aumento proteico, non aumentare ancora.

**Che cosa significa:** Il peggioramento può avere due cause opposte: apporto realmente insufficiente, oppure aumento della proteolisi per un nuovo stress (infezione, chirurgia, febbre), in cui la perdita non si riduce con la nutrizione. La causa decide la risposta.

**Perché:** Il bilancio azotato somma ciò che entra e ciò che esce soprattutto come urea; un calo può dipendere sia da meno azoto in ingresso sia da più azoto in uscita da catabolismo muscolare.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

### Bilancio azotato ancora negativo

**Quando scatta:** Variazione sotto 2 g N/die e valore attuale di −5 g N/die o meno.

**Esempio di titolo:** Bilancio azotato ancora negativo: -6,0 → -5,9 (+0,1, giorni 1–3) g N/die

**Consiglio:** Controlla erogato reale, energia, PCR e andamento di urea e UCR. Il protocollo, dopo il giorno 7 con bilancio moderato-severo, porta le proteine al target o fino a 1,5 g/kg se tollerato.

**Che cosa significa:** Un bilancio negativo che non migliora nel tempo si associa a esiti peggiori (dati osservazionali), ma in fase acuta parte della perdita non è comprimibile con la nutrizione (resistenza anabolica).

**Perché:** Nelle prime fasi la proteolisi è guidata dall'infiammazione e dalla risposta endocrina di stress, non dalla carenza di substrato: la nutrizione la attenua solo in parte.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note). — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio). — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

#### Variante: le proteine sono già al massimo del target del profilo

**Esempio di titolo:** Bilancio azotato ancora negativo: -5,6 → -5,5 (+0,1, giorni 1–3) g N/die

**Consiglio:** Le proteine sono già al massimo del target del profilo: la perdita residua riflette catabolismo poco comprimibile. Controlla energia (REE misurato), controllo glicemico, infiammazione (PCR) e mobilizzazione; non aumentare le proteine solo per correggere il numero.

### Bilancio azotato sopra −5 g N/die senza variazioni rilevanti

**Quando scatta:** Variazione sotto 2 g N/die e valore attuale sopra −5 g N/die.

**Esempio di titolo:** Bilancio azotato: 0,4 → 0,4 (0,0, giorni 1–3) g N/die

**Consiglio:** Ricontrolla il bilancio ogni settimana, o prima se cambia il quadro clinico.

**Che cosa significa:** Bilancio vicino alla parità: è l'obiettivo del protocollo (in pari, fino a +3 g/die).

**Perché:** Un bilancio in pari indica che apporto e perdite si equilibrano; un bilancio molto positivo può riflettere sovrastima dell'apporto o sottostima delle perdite.

**Evidenza e forza:** Protocollo di reparto · forza Bassa · colore verde

**Fonti:** Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

#### Variante: il valore è sopra +3 g N/die

**Esempio di titolo:** Bilancio azotato: 8,7 → 8,7 (0,0, giorni 1–3) g N/die

**Consiglio:** Riduci l'apporto proteico come da protocollo e ricontrolla.

**Che cosa significa:** Il valore è sopra +3 g/die: il protocollo indica di ridurre l'apporto proteico.

## Urea e urea/creatinina

### Urea più che raddoppiata

**Quando scatta:** L'urea plasmatica attuale è almeno il doppio del primo valore della finestra.

**Esempio di titolo:** Urea più che raddoppiata: 30 → 65 (+117%, giorni 1–3) mg/dl

**Consiglio:** Escludi disidratazione, sanguinamento digestivo e peggioramento renale; rivaluta l'apporto proteico (non aumentarlo finché l'urea non si stabilizza).

**Che cosa significa:** Nell'analisi di RE-EFFORT un raddoppio dell'urea si associava a un rischio di morte a 30 giorni di 1,34 volte, e l'urea saliva di più con dosi proteiche maggiori (analisi esplorativa).

**Perché:** Più amminoacidi deaminati significa più urea prodotta (maggiore attività del ciclo dell'urea), segnale che non vengono utilizzati per sintesi proteica.

**Evidenza e forza:** Analisi post-hoc di RCT · forza Bassa · colore ambra

**Fonti:** Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1

### UCR in aumento dopo un aumento delle proteine

**Quando scatta:** BUN/Cr in aumento di almeno il 10% mentre le proteine sono salite di almeno 0,2 g/kg nella stessa finestra.

**Esempio di titolo:** UCR in aumento dopo un aumento delle proteine: 20,4 → 32,1 (+57%, giorni 1–3)

**Consiglio:** Non aumentare ulteriormente le proteine finché l'UCR non si stabilizza; ricontrolla urea e creatinina a 48 h, escludendo disidratazione, sanguinamento GI e peggioramento della funzione renale. È una strategia proposta dalla review 2026 come ipotesi da testare.

**Che cosa significa:** Le proteine sono salite di 0,75 g/kg nello stesso periodo. Un aumento dell'UCR può indicare più amminoacidi in ingresso nel ciclo dell'urea di quanti il corpo riesca a utilizzare. Non esiste una soglia validata per ridurre la dose.

**Perché:** Gli amminoacidi in eccesso rispetto alla capacità di sintesi vengono ossidati e il loro azoto finisce in urea; l'UCR sale perché aumenta il numeratore.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore ambra

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1 — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

### UCR in aumento nei primi giorni

**Quando scatta:** BUN/Cr in aumento di almeno il 10% senza aumento delle proteine, fino al giorno 10.

**Esempio di titolo:** UCR in aumento nei primi giorni: 20,4 → 26,2 (+29%, giorni 1–2)

**Consiglio:** Leggilo insieme a proteine erogate, PCR e fase. Se sale con PCR in aumento è più probabile stress/infiammazione; se sale con PCR in calo e proteine al target, considera che l'apporto superi la capacità di utilizzo. Escludi disidratazione e sanguinamento GI.

**Che cosa significa:** Nel ricovero prolungato l'UCR sale nei primi 7–10 giorni (picco di ureagenesi) e poi cresce lentamente (Paulus 2025; Zijlstra; Oosterveld 2026): un aumento in questo periodo è l'andamento atteso.

**Perché:** Nella fase acuta la resistenza anabolica riduce l'utilizzo degli amminoacidi e più azoto passa nel ciclo dell'urea.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore blu

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare). — Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w

### UCR in aumento prolungato

**Quando scatta:** BUN/Cr in aumento di almeno il 10% senza aumento delle proteine, dopo il giorno 10.

**Esempio di titolo:** UCR in aumento prolungato: 20,4 → 32,1 (+57%, giorni 12–14)

**Consiglio:** Valuta la massa muscolare (ecografia, se disponibile), rivaluta l'energia con il REE misurato e le proteine rispetto alla fase, e considera mobilizzazione/riabilitazione. Escludi cause non catabolitiche (disidratazione, sanguinamento, funzione renale o epatica, CRRT, corticosteroidi).

**Che cosa significa:** Oltre i primi 10 giorni un UCR che continua a salire accompagna la persistent critical illness. Attenzione: il rapporto sale anche perché la creatinina scende con la perdita di massa muscolare (la creatinina urinaria cala di circa 1%/die nei ricoveri lunghi).

**Perché:** Con il perdurare della malattia il muscolo continua a degradarsi e il denominatore (creatinina) si riduce: il rapporto cresce anche senza maggior produzione di urea.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore ambra

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare).

### UCR in calo

**Quando scatta:** BUN/Cr in calo di almeno il 10%.

**Esempio di titolo:** UCR in calo: 46,6 → 29,2 (-37%, giorni 1–3)

**Consiglio:** Ricontrolla urea e creatinina dopo ogni cambio di apporto: l'UCR aiuta a capire se le proteine in più vengono utilizzate.

**Che cosa significa:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5.

**Perché:** Meno amminoacidi in eccesso entrano nel ciclo dell'urea: significa che una quota maggiore viene utilizzata.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore verde

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6

#### Variante: il valore resta sopra 35

**Esempio di titolo:** UCR in calo ma ancora > 35: 70,0 → 46,6 (-33%, giorni 1–3)

**Che cosa significa:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5. Il valore resta sopra 35 (BUN/Cr), soglia di catabolismo proteico aumentato (Stoppe 2024).

**Colore:** blu

### UCR con variazione sotto soglia

**Quando scatta:** BUN/Cr con variazione inferiore al 10%.

**Esempio di titolo:** UCR: 23,3 → 22,2 (-5%, giorni 1–3)

**Consiglio:** Ricontrolla urea e creatinina dopo ogni cambio di apporto: l'UCR aiuta a capire se le proteine in più vengono utilizzate.

**Che cosa significa:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5.

**Perché:** Meno amminoacidi in eccesso entrano nel ciclo dell'urea: significa che una quota maggiore viene utilizzata.

**Evidenza e forza:** Revisione di studi osservazionali · forza Bassa · colore verde

**Fonti:** Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6

#### Variante: il valore è sopra 35

**Esempio di titolo:** UCR sopra 35: 43,7 → 43,1 (-1%, giorni 1–3)

**Che cosa significa:** Un UCR basso o in calo è stato proposto come marcatore dei pazienti che rispondono alla proteina; è stabile o in calo nei responder soprattutto dopo i giorni 3–5. Il valore resta sopra 35 (BUN/Cr), soglia di catabolismo proteico aumentato (Stoppe 2024).

**Colore:** blu

## PCR e infiammazione

### PCR in aumento

**Quando scatta:** PCR in aumento di almeno il 10% nella finestra. Se è registrata l'albumina, al testo si aggiunge una nota: non usarla per aggiustare la dose (Yeh 2018).

**Esempio di titolo:** PCR in aumento: 100 → 190 (+90%, giorni 1–3) mg/L

**Consiglio:** Cerca la causa (infezione, nuova chirurgia, complicanza). Finché la PCR sale, non leggere un bilancio azotato negativo o un UCR alto come "proteine insufficienti" e non aumentare apporto proteico e calorico; ricontrolla a 48 h.

**Che cosa significa:** Infiammazione alta (> 100 mg/L). Nei pazienti medici dello studio EFFORT, con PCR > 100 mg/L il supporto nutrizionale non ridusse la mortalità: nel critico il ruolo della PCR come modificatore della risposta non è validato.

**Perché:** L'infiammazione sostiene la proteolisi muscolare, l'insulino-resistenza e riduce la risposta anabolica agli amminoacidi: dare di più non ferma il catabolismo e aumenta l'urea.

**Evidenza e forza:** Analisi post-hoc di RCT (non ICU) · forza Molto bassa · colore ambra

**Fonti:** Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

### PCR in calo

**Quando scatta:** PCR in calo di almeno il 10%.

**Esempio di titolo:** PCR in calo: 200 → 120 (-40%, giorni 1–3) mg/L

**Consiglio:** Leggila insieme a UCR, bilancio azotato e tolleranza gastrointestinale; ricontrolla a 48 h.

**Che cosa significa:** Infiammazione alta (> 100 mg/L). Una PCR in calo è coerente con la transizione verso la stabilità metabolica descritta nella review 2026.

**Perché:** Con la risoluzione dell'infiammazione migliorano insulino-resistenza e utilizzo degli amminoacidi: la nutrizione può essere più efficace.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

### PCR con variazione sotto soglia

**Quando scatta:** PCR con variazione inferiore al 10%.

**Esempio di titolo:** PCR: 80 → 83 (+4%, giorni 1–3) mg/L, infiammazione moderata (10–100 mg/L)

**Consiglio:** Nessuna azione specifica.

**Che cosa significa:** Usa la PCR come contesto della risposta alla nutrizione, non come soglia per modificare la dose.

**Perché:** La PCR è un marcatore di fase acuta: indica quanto è attiva la risposta infiammatoria, che condiziona catabolismo e insulino-resistenza.

**Evidenza e forza:** Analisi post-hoc di RCT (non ICU) · forza Molto bassa · colore verde

**Fonti:** Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare). — Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087

#### Variante: il valore è sopra 100 mg/L

**Esempio di titolo:** PCR: 150 → 155 (+3%, giorni 1–3) mg/L, infiammazione alta (> 100 mg/L)

**Consiglio:** Con infiammazione alta una risposta anabolica piena è meno probabile: evita escalation aggressive e valuta la tolleranza.

**Colore:** blu

## IGF-1

### IGF-1

**Quando scatta:** Almeno due valori di IGF-1 nella finestra, in qualsiasi direzione.

**Esempio di titolo:** IGF-1 in risalita: 20 → 35 (+75%, giorni 1–3) ng/ml

**Consiglio:** Annota l'andamento come contesto: non modificare la dose di nutrienti in base all'IGF-1 da solo; leggilo insieme a PCR e UCR.

**Che cosa significa:** Nella malattia critica l'IGF-1 è basso (resistenza al GH nella fase acuta, ipo-somatotropismo nella fase prolungata). Una risalita è coerente con il recupero dell'asse e della capacità anabolica, ma nessuna soglia o azione basata sull'IGF-1 è validata.

**Perché:** Il GH stimola la produzione di IGF-1 e l'anabolismo; nel critico la sua azione è bloccata, quindi un IGF-1 che risale suggerisce la ripresa dell'asse.

**Evidenza e forza:** Revisione fisiopatologica · forza Molto bassa · colore blu

**Fonti:** Van den Berghe G. On the neuroendocrinopathy of critical illness: perspectives for feeding and novel treatments. Am J Respir Crit Care Med 2016;194(11):1337-1348. doi:10.1164/rccm.201607-1516CI

## Spesa energetica (REE)

### REE misurato

**Quando scatta:** Almeno due valori di REE misurato nella finestra (calorimetria, Weir, VO₂, VCO₂ o Fick).

**Esempio di titolo:** REE misurato in aumento: 1050 → 1330 (+27%, giorni 1–3) kcal

**Consiglio:** L'obiettivo energetico del consiglio di oggi si calcola sul REE di riferimento; ripeti la misura ai cambi di fase.

**Che cosa significa:** In ricovero prolungato la spesa energetica media sale fino a circa il giorno 10 e poi declina (andamento bifasico); esistono traiettorie ipo-, normo- e ipermetaboliche, quindi una prescrizione fissa diventa presto inadeguata.

**Perché:** La spesa energetica segue l'intensità della risposta di stress e la massa metabolicamente attiva: sale con l'ipermetabolismo iniziale e cala con la perdita di massa e la risoluzione dello stress.

**Evidenza e forza:** Studio osservazionale · forza Bassa · colore blu

**Fonti:** Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x

#### Variante: la variazione è inferiore al 10%

**Esempio di titolo:** REE misurato: 1400 → 1414 (+1%, giorni 1–3) kcal

**Consiglio:** Ripeti la calorimetria se il quadro clinico cambia (nuova infezione, febbre, sedazione, ipotermia).

### Nessun REE misurato

**Quando scatta:** Almeno 3 giornate registrate, meno di due REE misurati e nessuna misura nell'ultima giornata.

**Esempio di titolo:** Nessun REE misurato nell'andamento

**Consiglio:** Se disponibile, misura il REE (calorimetria o scambi gassosi) e ripetilo ai cambi di fase.

**Che cosa significa:** Il riferimento energetico è la stima 25 kcal/kg, con accuratezza limitata. Il protocollo e il consenso indicano la calorimetria indiretta come riferimento dopo la stabilizzazione, e la spesa cambia nel tempo.

**Perché:** Senza misura non si distingue un paziente ipo- da uno ipermetabolico, con rischio di sotto- o sovra-alimentazione.

**Evidenza e forza:** Consenso di esperti · forza Bassa · colore blu

**Fonti:** Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio). — Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w

## Insulina e apporto

### Fabbisogno insulinico in aumento

**Quando scatta:** Insulina in aumento di almeno il 10% mentre anche l'energia erogata aumenta di almeno il 10%.

**Esempio di titolo:** Fabbisogno insulinico in aumento con apporto in aumento: 20 → 40 (+100%, giorni 1–3) UI/die

**Consiglio:** Controlla glicemie e fosforo: l'avanzamento potrebbe essere troppo rapido per la fase.

**Che cosa significa:** La review 2026 elenca iperglicemia grave, calo del fosforo e feeding intolerance tra i segnali di deterioramento metabolico dopo un'escalation. Non c'è una soglia validata.

**Perché:** L'apporto in eccesso rispetto alla capacità di utilizzo aumenta la glicemia e il fabbisogno di insulina, segno di insulino-resistenza.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore ambra

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

### Fabbisogno insulinico in calo

**Quando scatta:** Insulina in calo di almeno il 10% mentre l'energia erogata non cala.

**Esempio di titolo:** Fabbisogno insulinico in calo (apporto +13%): 30 → 10 (-67%, giorni 1–3) UI/die

**Consiglio:** Segnale favorevole: continua a controllare le glicemie.

**Che cosa significa:** Un'insulino-resistenza che migliora mentre l'apporto non cala è coerente con la transizione verso la stabilità metabolica.

**Perché:** Con la riduzione dello stress e dell'infiammazione il tessuto risponde meglio all'insulina.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9

## Fosforo

### Ipofosfatemia da rialimentazione

**Quando scatta:** Fosforo in calo di almeno 0,5 mg/dl (≈ 0,16 mmol/L) tra le ultime due misure, distanti non più di 2 giorni, con valore attuale sotto 2,0 mg/dl (0,65 mmol/L).

**Esempio di titolo:** Ipofosfatemia da rialimentazione: fosforo 3,4 → 1,8 mg/dl

**Consiglio:** Non proseguire l'avanzamento: correggi fosforo, potassio e magnesio e dai tiamina (protocollo), e considera una restrizione temporanea dell'apporto calorico (< 500 kcal/die secondo De Waele e van Zanten 2022): nel Refeeding RCT ha migliorato gli esiti in questi pazienti, e in questa condizione il REE non va usato come target. Riprendi l'avanzamento quando il fosforo si stabilizza.

**Che cosa significa:** Calo di 1,6 mg/dl (> 0,16 mmol/L ≈ 0,5 mg/dl) in 1 giorno, fino a < 0,65 mmol/L (2,0 mg/dl): è la definizione di ipofosfatemia da rialimentazione usata nel Refeeding RCT. Nell'analisi di EPaNIC un calo relativo, più della sola soglia assoluta, identificava i pazienti danneggiati dalla nutrizione parenterale precoce. Attenzione: lo studio riguarda i primi 2 giorni di terapia intensiva e la nutrizione parenterale: applicarlo ad altri momenti o alla NE è un'estrapolazione.

**Perché:** La ripresa dell'alimentazione fa salire l'insulina e sposta fosfato, potassio e magnesio nelle cellule (e consuma tiamina). Un calo rapido del fosforo indica che il metabolismo non sta tenendo il passo con l'apporto, cioè poca "prontezza" a essere alimentati.

**Evidenza e forza:** Analisi post-hoc di RCT / RCT · forza Bassa-moderata · colore rosso

**Fonti:** Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2 — Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere). — De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5 — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

### Calo relativo del fosforo

**Quando scatta:** Stesso calo, con valore attuale di almeno 2,0 mg/dl.

**Esempio di titolo:** Calo relativo del fosforo: 3,4 → 2,6 mg/dl

**Consiglio:** Evita di aumentare ancora l'apporto energetico finché non hai ricontrollato il fosforo (entro 24 h); correggi il deficit e valuta tiamina. Se il valore scende sotto 2,0 mg/dl vale il ragionamento della ipofosfatemia da rialimentazione.

**Che cosa significa:** Calo di 0,8 mg/dl (> 0,16 mmol/L ≈ 0,5 mg/dl) in 1 giorno. Nell'analisi di EPaNIC un calo relativo, più della sola soglia assoluta, identificava i pazienti danneggiati dalla nutrizione parenterale precoce. Attenzione: lo studio riguarda i primi 2 giorni di terapia intensiva e la nutrizione parenterale: applicarlo ad altri momenti o alla NE è un'estrapolazione.

**Perché:** La ripresa dell'alimentazione fa salire l'insulina e sposta fosfato, potassio e magnesio nelle cellule (e consuma tiamina). Un calo rapido del fosforo indica che il metabolismo non sta tenendo il passo con l'apporto, cioè poca "prontezza" a essere alimentati.

**Evidenza e forza:** Analisi post-hoc di RCT · forza Bassa · colore ambra

**Fonti:** Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2 — Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere). — De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5 — Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x — Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).

## Muscolo (ecografia)

### Muscolo del quadricipite

**Quando scatta:** Almeno due sessioni di ecografia distanti almeno 3 giorni. Si confrontano la prima e l'ultima misura di QMLT e area del retto femorale con la variabilità tra le immagini: in calo oltre l'errore → attenzione; entrambe in aumento oltre l'errore → favorevole; negli altri casi → informativo.

**Esempio di titolo:** Muscolo del quadricipite: QMLT 21,5 → 18,3 (-15,0%), area RF 3,40 → 2,46 (-27,6%) in 7 giorni

**Consiglio:** Non attribuire la perdita al solo deficit nutrizionale: verifica anche infiammazione (PCR), UCR e bilancio azotato, controlla l'edema, e considera mobilizzazione e riabilitazione precoci insieme all'apporto proteico. Una perdita rapida in presenza di UCR in aumento rafforza il quadro di catabolismo persistente.

**Che cosa significa:** Le riduzioni seriali di spessore o area sono evidenza oggettiva di deplezione muscolare in corso, anche prima che si raggiungano le soglie di bassa massa. Variabilità di acquisizione nelle tue misure: fino al 1,6%: la variazione supera questo errore. Nello studio Nutriti (bioimpedenza, 72 pazienti) la massa muscolare calava in media dell'8,4% in 7 giorni e la perdita non correlava con il debito calorico o proteico.

**Perché:** In fase acuta il muscolo si degrada per proteolisi guidata da infiammazione, immobilità e resistenza anabolica; l'apporto di nutrienti la attenua solo in parte, mentre il carico meccanico stimola la sintesi.

**Evidenza e forza:** Studio osservazionale · forza Bassa · colore ambra

**Fonti:** Bode A, Russell L, Hawes C, Bury C. Muscle ultrasound for nutrition assessment: practical clinical protocols. Nutr Clin Pract 2026 (online). doi:10.1002/ncp.70198 — Deana C, Gunst J, De Rosa S et al. Bioimpedance-assessed muscle wasting and its relation to nutritional intake during the first week of ICU: a pre-planned secondary analysis of the Nutriti study. Ann Intensive Care 2024;14:29. doi:10.1186/s13613-024-01262-w — Procedura di misura di calorimetria indiretta, ecografia del quadricipite e prelievi (protocollo di misura interno).

#### Variante: le misure sono in aumento oltre l'errore

**Esempio di titolo:** Muscolo del quadricipite: QMLT 18,3 → 21,5 (+17,6%), area RF 2,46 → 3,40 (+38,2%) in 7 giorni

**Consiglio:** Segnale favorevole di recupero: prosegui la mobilizzazione e ripeti la misura alla visita successiva.

**Colore:** verde

#### Variante: la variazione è entro l'errore di misura

**Esempio di titolo:** Muscolo del quadricipite: QMLT 21,5 → 21,5 (0,0%), area RF 3,40 → 3,40 (0,0%) in 7 giorni

**Consiglio:** Variazione non distinguibile dall'errore di misura: ripeti nella finestra successiva con la stessa tecnica e lo stesso punto.

**Che cosa significa:** Le riduzioni seriali di spessore o area sono evidenza oggettiva di deplezione muscolare in corso, anche prima che si raggiungano le soglie di bassa massa. Variabilità di acquisizione nelle tue misure: fino al 1,3%: la variazione è entro l'errore di misura, quindi non è distinguibile da un cambiamento nullo. Nello studio Nutriti (bioimpedenza, 72 pazienti) la massa muscolare calava in media dell'8,4% in 7 giorni e la perdita non correlava con il debito calorico o proteico.

**Colore:** blu

## Quadro d'insieme

### Quadro d'insieme: possibile resistenza

**Quando scatta:** Almeno due indicatori tra bilancio azotato, UCR e PCR, e in più: UCR e PCR in aumento insieme, oppure fosforo in calo con UCR o PCR in aumento, oppure bilancio in peggioramento con PCR in aumento.

**Esempio di titolo:** Quadro d'insieme: possibile resistenza anabolica / nuovo stress

**Consiglio di oggi:** Energia: «Restringi temporaneamente». Proteine: «Riduci l'apporto proteico». Cerca la causa (infezione, chirurgia, shock, intolleranza digestiva) e ricontrolla in 48 h.

**Che cosa significa:** Bilancio azotato +7,7 g N/die, UCR +57%, PCR +90%, fosforo in calo. Più indicatori vanno nella direzione sfavorevole.

**Perché:** Con infiammazione attiva e ureagenesi in aumento, apportare di più non viene utilizzato e può peggiorare l'ambiente metabolico; la review propone il ritorno all'ultima esposizione tollerata come strategia da testare.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore rosso

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

### Quadro d'insieme: risposta metabolica favorevole

**Quando scatta:** Almeno due indicatori: bilancio azotato in miglioramento o sopra −5, UCR non in aumento, PCR non in aumento, fosforo senza calo.

**Esempio di titolo:** Quadro d'insieme: risposta metabolica favorevole

**Consiglio di oggi:** Energia: «Puoi salire di un gradino». Proteine: «Puoi salire verso il target». Conferma l'andamento ricontrollando gli indicatori in 48 h.

**Che cosa significa:** Bilancio azotato +7,3 g N/die, UCR -5%, PCR -40%. Gli indicatori vanno nella direzione favorevole.

**Perché:** Un bilancio azotato che migliora o non è molto negativo, con urea/creatinina e PCR non in aumento, è compatibile con un utilizzo dei nutrienti che sta migliorando.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore verde

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

#### Variante: il paziente è ancora in fase acuta

**Esempio di titolo:** Quadro d'insieme: risposta metabolica favorevole

**Consiglio di oggi:** Energia: «Mantieni, non salire». Proteine: «Mantieni, non salire». Conferma l'andamento ricontrollando gli indicatori in 48 h.

**Che cosa significa:** Bilancio azotato +7,3 g N/die, UCR -5%, PCR -40%. Gli indicatori vanno nella direzione favorevole. Il paziente però è ancora in fase acuta.

### Quadro d'insieme: segnali misti

**Quando scatta:** Almeno due indicatori, senza le condizioni dei due quadri precedenti.

**Esempio di titolo:** Quadro d'insieme: segnali misti

**Consiglio di oggi:** Energia: «Mantieni, non salire». Proteine: «Mantieni, non salire». Individua l'indicatore discordante e ricontrolla tutto in 48 h.

**Che cosa significa:** Bilancio azotato 0,0 g N/die, UCR +43%, PCR -45%. Gli indicatori non concordano.

**Perché:** Quando gli indicatori non concordano, nessuno di essi è validato abbastanza da guidare da solo la dose.

**Evidenza e forza:** Ipotesi di ricerca, non validata · forza Molto bassa · colore blu

**Fonti:** van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9 — Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6 — Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207 — Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2

## Riferimenti citati in questo documento

- Zhu YB, Yao Y, Xu Y, Huang HB. Nitrogen balance and outcomes in critically ill patients: a systematic review and meta-analysis. Front Nutr 2022 (22 ago). doi:10.3389/fnut.2022.961207
- Kim TJ et al. Optimizing nitrogen balance is associated with better outcomes in neurocritically ill patients. Nutrients 2020;12(10):3137. doi:10.3390/nu12103137 (estremi dalle tue note).
- Konstantinides FN et al. Urinary urea nitrogen: too insensitive for calculating nitrogen balance studies in surgical clinical nutrition. JPEN 1991;15:189-193.
- van Zanten ARH, Stoppe C, Kouw IWK et al. Towards personalised protein prescription in critically ill patients during metabolic stress and recovery: a narrative review. Crit Care 2026 (in press). doi:10.1186/s13054-026-06327-9
- Protocollo di reparto PRO.Nria.2, rev. 0 del 15.05.2026 (gestione nutrizionale del paziente neuro-rianimatorio).
- Haines RW et al. Association between urea trajectory and protein dose in critically ill adults: a secondary exploratory analysis of the EFFORT protein trial. Crit Care 2024;28:24. doi:10.1186/s13054-024-04799-1
- Paulus MC et al. The urea-to-creatinine ratio as an emerging biomarker in critical care: a scoping review and meta-analysis. Crit Care 2025;29:175. doi:10.1186/s13054-025-05396-6
- Zijlstra HW et al. Time course of plasma urea and urinary urea excretion in patients with a prolonged ICU stay. Sci Rep (estremi da completare).
- Oosterveld T et al. Time course of energy expenditure in persistent critical illness: a prospective multicentre study. Crit Care 2026;30:273. doi:10.1186/s13054-026-06102-w
- Merker M et al. Association of baseline inflammation with effectiveness of nutritional support among patients with disease-related malnutrition: a secondary analysis of the EFFORT randomized clinical trial (pazienti medici non intensivi; estremi da completare).
- Yeh DD et al. Serum levels of albumin and prealbumin do not correlate with nutrient delivery in surgical intensive care unit patients. Nutr Clin Pract 2018;33(3):419-425. doi:10.1002/ncp.10087
- Van den Berghe G. On the neuroendocrinopathy of critical illness: perspectives for feeding and novel treatments. Am J Respir Crit Care Med 2016;194(11):1337-1348. doi:10.1164/rccm.201607-1516CI
- Wischmeyer PE et al. Personalized nutrition therapy in critical care: 10 expert recommendations. Crit Care 2023;27:261. doi:10.1186/s13054-023-04539-x
- Lauwers C et al. Early phosphate changes as potential indicator of unreadiness for artificial feeding: a secondary analysis of the EPaNIC RCT. Crit Care 2025;29:48. doi:10.1186/s13054-025-05273-2
- Doig GS et al. Restricted versus continued standard caloric intake during the management of refeeding syndrome in critically ill adults: a randomised, parallel-group, multicentre, single-blind controlled trial. Lancet Respir Med 2015;3(12):943-952 (citato in Lauwers 2025; lavoro originale da rileggere).
- De Waele E, van Zanten ARH. Routine use of indirect calorimetry in critically ill patients: pros and cons. Crit Care 2022;26:123. doi:10.1186/s13054-022-04000-5
- Bode A, Russell L, Hawes C, Bury C. Muscle ultrasound for nutrition assessment: practical clinical protocols. Nutr Clin Pract 2026 (online). doi:10.1002/ncp.70198
- Deana C, Gunst J, De Rosa S et al. Bioimpedance-assessed muscle wasting and its relation to nutritional intake during the first week of ICU: a pre-planned secondary analysis of the Nutriti study. Ann Intensive Care 2024;14:29. doi:10.1186/s13613-024-01262-w
- Procedura di misura di calorimetria indiretta, ecografia del quadricipite e prelievi (protocollo di misura interno).
