/* Traiettorie del paziente: fasi, eventi, tolleranza metabolica, risposta all'ultimo gradino, rivalutazione e grafico.
   Questo file contiene solo calcoli e disegno: usa le funzioni dell'app (derived, dayNums, tendenza, fmt, esc, S, targets...) al momento
   dell'uso. Le fasi sono un'ipotesi di lavoro costruita su proxy clinici: in letteratura non esiste un marcatore validato per riconoscerle
   (corso di settembre 2026, van Zanten 2026, Arabi 2026); nessuna soglia qui sotto è validata per guidare da sola la dose di nutrienti. */
(function () {
  'use strict';
  const NT = window.NT = {};

  /* ---------- Fasi ed eventi ---------- */
  NT.FASI = ['Acuta', 'Subacuta', 'Recupero'];
  NT.FASI_SUB = ['catabolica precoce, instabile', 'stabilizzazione', 'recupero e riabilitazione'];
  const LEGACY = { 'Instabilità acuta': 0, 'Transizione verso stabilità': 1, 'Recupero': 2, 'Deterioramento / nuovo stress': 0 };
  NT.faseIdx = s => { const i = NT.FASI.indexOf(s); return i >= 0 ? i : (s in LEGACY ? LEGACY[s] : -1); };
  NT.EVENTI = [['shock', 'Shock o peggioramento emodinamico'], ['sepsi', 'Nuova infezione o sepsi'], ['chir', 'Intervento chirurgico'],
    ['pic', 'Ipertensione endocranica o ischemia ritardata'], ['resp', 'Peggioramento respiratorio'], ['sed', 'Più sedazione, curarizzazione o ipotermia'], ['altro', 'Altro evento acuto']];
  NT.evNome = k => (NT.EVENTI.find(e => e[0] === k) || [k, k])[1];
  NT.eventiDi = d => { const s = String(d && d.ev || '').split(',').filter(Boolean); return s.length ? s : (d && d.infez === 'Sì' ? ['altro'] : []); };
  const isIC = d => pos(d.ree_ic) || (pos(d.vo2) && pos(d.vco2));     // calorimetria o VO₂/VCO₂ misurati (la stima guidata non conta)
  NT.isIC = isIC;
  const isEco = (d, c) => c.qmlt != null || c.csa != null;

  // Dati salvati con le versioni precedenti: fasi a quattro valori e campo "infez" diventano fase + evento
  NT.migra = db => {
    let n = 0;
    for (const p of db.patients) for (const g of Object.keys(p.days || {})) {
      const d = p.days[g], i = NT.faseIdx(d.fase);
      if (d.fase && i >= 0 && d.fase !== NT.FASI[i]) { if (d.fase === 'Deterioramento / nuovo stress' && !d.ev) d.ev = 'altro'; d.fase = NT.FASI[i]; n++; }
      if ('infez' in d) { if (d.infez === 'Sì' && !d.ev) d.ev = 'altro'; delete d.infez; n++; }
    }
    return n;
  };

  const giInt = d => (pos(d.grv) && d.grv >= 500) || pos(d.vomito) || (pos(d.diarrea) && d.diarrea >= 3) || d.distens === 'Sì';
  NT.giInt = giInt;

  /* ---------- REE di riferimento portato avanti ---------- */
  // Giorno di una giornata (per identità dell'oggetto; per la bozza del modulo si usa NT.giornoBozza)
  const dayOf = (p, d) => { for (const k of Object.keys(p.days || {})) if (p.days[k] === d) return +k; return NT.giornoBozza != null ? NT.giornoBozza : null; };
  NT.reeRiportato = function (p, d) {
    const n = dayOf(p, d); if (n == null) return null;
    const ns = dayNums(p).filter(g => g < n && isIC(p.days[g]));
    if (!ns.length) return null;
    const g = ns[ns.length - 1];
    if (n - g > S('ree_validita')) return null;
    const dg = p.days[g], v = pos(dg.ree_ic) ? dg.ree_ic : derived(p, dg).refKcal;
    const evento = dayNums(p).some(x => x > g && x <= n && NT.eventiDi(p.days[x]).length);
    return v > 0 ? { g, kcal: v, evento } : null;
  };

  /* ---------- Marcatori del giorno, soglie minime e concordanza ---------- */
  // Soglie: scelte dell'app (ipotesi di lavoro, non validate) salvo dove indicato in docs/Regole_fase_e_decisione.md.
  //  · noradrenalina: dose alta ≥ 0,2 µg/kg/min (consenso 2023); un aumento conta come peggioramento solo se ≥ 0,05 rispetto al giorno prima;
  //  · SOFA: ≥ 9 senza miglioramento = disfunzione d'organo importante (consenso 2023, lì usato per il rischio proteico); peggiora se aumenta di ≥ 2 punti;
  //  · PCR, UCR, insulina: variazione relativa ≥ trend_pct su trend_finestra valori (parametri) E variazione assoluta minima (sotto);
  //  · fosforo, due soglie con ruoli diversi: < 2,0 mg/dl (0,65 mmol/L) o calo ≥ 0,5 mg/dl (≈ 0,16 mmol/L) = intolleranza e rischio di rialimentazione, soprattutto all'inizio o a ogni aumento
  //    dell'apporto; < 0,8 mmol/L (≈ 2,5 mg/dl) = non ancora pronto per la fase tardiva (si ferma l'avanzamento, senza far tornare indietro).
  NT.SOGLIE = { nora: 0.05, noraAlta: 0.2, sofaPeggio: 2, sofaAlto: 9, sofaMiglio: 2, sofaBasso: 2, pcrAbs: 10, ucrAbs: 2, insHAbs: 0.5, insAbs: 4, fosfCalo: 0.5, fosfMin: 2.0, fosfTardiva: 0.8, nbOk: -5, vecchio: 2, pcrValida: 7 };

  const trend = (p, n, d, f, absMin, calcola = tendenza) => { const t = calcola(serieOggi(p, n, d, f)); if (t && t.dir !== 0 && absMin != null && Math.abs(t.delta) < absMin) t.dir = 0; return t; };
  const dirTxt = (t, u, k) => `${t.dir > 0 ? 'in aumento, ' : t.dir < 0 ? 'in calo, ' : ''}${variazione(t)} (${fmt(t.a[1], k || 0)} → ${fmt(t.b[1], k || 0)}${u ? ' ' + u : ''})`;

  // Ogni marcatore ha uno stato: 'ok' (concorde con l'avanzamento), 'sfav' (situazione sfavorevole ma non in peggioramento), 'peggio' (peggioramento oltre la soglia minima), null (dato non disponibile).
  // Gruppi: H = emodinamica e organi, R = risposta metabolica e tolleranza, F = funzione (conta solo per il recupero).
  NT.marcatori = function (p, n, d) {
    const S0 = NT.SOGLIE, ns = dayNums(p).filter(x => x < n), pd = ns.length ? p.days[ns[ns.length - 1]] : null, out = [];
    const add = (k, nome, g, stato, t, rec) => out.push({ k, nome, g, stato, t, rec: !!rec });
    const fresco = tt => tt && tt.b[0] >= n - S0.vecchio;                      // dato di oggi o di al massimo 2 giorni prima
    // emodinamica
    if (d.nora != null) {
      const pr = pd && pd.nora != null ? pd.nora : null;
      if (pr != null && d.nora - pr >= S0.nora - 1e-9) add('nora', 'Noradrenalina', 'H', 'peggio', `in aumento (${fmt(pr, 2)} → ${fmt(d.nora, 2)} µg/kg/min)`);
      else if (d.nora >= S0.noraAlta) add('nora', 'Noradrenalina', 'H', 'sfav', `dose alta (${fmt(d.nora, 2)} µg/kg/min, ≥ 0,2)`);
      else if (d.nora > 0) add('nora', 'Noradrenalina', 'H', 'ok', `bassa${pr != null && d.nora < pr ? ' e in riduzione' : ''} (${fmt(d.nora, 2)} µg/kg/min)`);
      else add('nora', 'Noradrenalina', 'H', 'ok', pr != null && pr > 0 ? 'vasopressori appena sospesi' : 'nessun vasopressore');
    } else add('nora', 'Noradrenalina', 'H', null, 'non inserita');
    // organi: SOFA
    if (d.sofa != null) {
      const pr = pd && pd.sofa != null ? pd.sofa : null, dl = pr != null ? d.sofa - pr : null;
      if (dl != null && dl >= S0.sofaPeggio) add('sofa', 'SOFA', 'H', 'peggio', `in peggioramento (${pr} → ${d.sofa})`);
      else if (dl != null && dl <= -1) add('sofa', 'SOFA', 'H', 'ok', `in miglioramento (${pr} → ${d.sofa})`);
      else if (d.sofa >= S0.sofaAlto) add('sofa', 'SOFA', 'H', 'sfav', `${d.sofa} (≥ 9) senza miglioramento`);
      else add('sofa', 'SOFA', 'H', 'ok', pr != null ? `${pr} → ${d.sofa} (${segnato(dl, 0)})` : `${d.sofa}`);
    } else add('sofa', 'SOFA', 'H', null, 'non inserito');
    // eventi acuti e CRRT appena avviata: peggioramento clinico
    for (const k of NT.eventiDi(d)) add('ev', 'Evento acuto', 'H', 'peggio', NT.evNome(k).toLowerCase());
    if (d.crrt === 'Sì' && pd && pd.crrt !== 'Sì') add('crrt', 'CRRT', 'H', 'peggio', 'appena avviata (supporto d\'organo in escalation)');
    // infiammazione: PCR
    const tP = trend(p, n, d, x => x.pcr, S0.pcrAbs, tendenzaPCR);
    if (tP && fresco(tP)) add('pcr', 'PCR', 'R', tP.dir > 0 ? 'peggio' : 'ok', dirTxt(tP, 'mg/L'));
    else add('pcr', 'PCR', 'R', null, tP ? `ultimo valore al giorno ${tP.b[0]}` : d.pcr != null ? 'un solo valore: serve un secondo per il trend' : 'non inserita');
    // catabolismo: rapporto urea/creatinina (BUN/Cr)
    const tU = trend(p, n, d, (x, y) => y.bunCr, S0.ucrAbs);
    if (tU && fresco(tU)) add('ucr', 'Urea/creatinina', 'R', tU.dir > 0 ? 'peggio' : 'ok', dirTxt(tU, '', 1));
    else add('ucr', 'Urea/creatinina', 'R', null, tU ? `ultimo valore al giorno ${tU.b[0]}` : 'servono urea e creatinina di almeno due giorni');
    // insulina
    const cI = d.ins_h != null ? 'ins_h' : d.ins != null ? 'ins' : null;
    if (cI) {
      const tI = trend(p, n, d, x => x[cI], cI === 'ins_h' ? S0.insHAbs : S0.insAbs);
      if (tI && fresco(tI)) add('ins', 'Insulina', 'R', tI.dir > 0 ? 'peggio' : 'ok', dirTxt(tI, cI === 'ins_h' ? 'UI/h' : 'UI/die', 1));
      else add('ins', 'Insulina', 'R', null, 'un solo valore: serve un secondo per il trend');
    } else add('ins', 'Insulina', 'R', null, 'non inserita');
    // bilancio azotato
    const nbOggi = derived(p, d).nbUso, tN = tendenza(serieOggi(p, n, d, (x, y) => y.nbUso), S('nb_delta'));
    if (nbOggi == null) add('nb', 'Bilancio azotato', 'R', null, 'non calcolabile');
    else if (tN && fresco(tN) && tN.dir < 0) add('nb', 'Bilancio azotato', 'R', 'peggio', `in peggioramento (${fmt(tN.a[1], 1)} → ${fmt(tN.b[1], 1)} g N/die)`);
    else if (tN && fresco(tN) && tN.dir > 0) add('nb', 'Bilancio azotato', 'R', 'ok', `in miglioramento (${fmt(tN.a[1], 1)} → ${fmt(tN.b[1], 1)} g N/die)`);
    else if (nbOggi > S0.nbOk) add('nb', 'Bilancio azotato', 'R', 'ok', `${fmt(nbOggi, 1)} g N/die (≥ −5)${tN && fresco(tN) ? ', variazione ' + variazione(tN, 1) : ''}`);
    else add('nb', 'Bilancio azotato', 'R', 'sfav', `${fmt(nbOggi, 1)} g N/die, catabolismo ${nbCat(nbOggi)} e non in miglioramento`);
    // fosforo
    const pp = serieOggi(p, n, d, x => x.p), pl = pp.length ? pp[pp.length - 1] : null, pv = pp.length > 1 ? pp[pp.length - 2][1] : null;
    if (pl && pl[0] >= n - S0.vecchio) {
      const mm = pl[1] / 3.097;                                               // mg/dl → mmol/L
      if (pl[1] < S0.fosfMin) add('fosforo', 'Fosforo', 'R', 'peggio', `${fmt(pl[1], 1)} mg/dl (${fmt(mm, 2)} mmol/L, < 0,65): rischio di rialimentazione`);
      else if (pv != null && pv - pl[1] >= S0.fosfCalo) add('fosforo', 'Fosforo', 'R', 'peggio', `in calo (${fmt(pv, 1)} → ${fmt(pl[1], 1)} mg/dl): ipofosfatemia relativa`);
      else if (mm < S0.fosfTardiva) add('fosforo', 'Fosforo', 'R', 'sfav', `${fmt(pl[1], 1)} mg/dl (${fmt(mm, 2)} mmol/L): sotto 0,8, non ancora pronto per la fase tardiva`);
      else add('fosforo', 'Fosforo', 'R', 'ok', `${fmt(pl[1], 1)} mg/dl (${fmt(mm, 2)} mmol/L), senza calo`);
    } else add('fosforo', 'Fosforo', 'R', null, pl ? `ultimo valore al giorno ${pl[0]}` : 'non inserito');
    // tolleranza gastrointestinale
    const giD = d.grv != null || d.vomito != null || d.diarrea != null || d.distens != null;
    add('gi', 'Tolleranza GI', 'R', NT.giInt(d) ? 'peggio' : giD ? 'ok' : null, NT.giInt(d) ? 'intolleranza oggi' : giD ? 'buona' : 'non inserita');
    // funzione: serve solo per il recupero
    add('mobil', 'Mobilizzazione', 'F', d.mobil == null ? null : d.mobil === 'Nessuna' ? 'sfav' : 'ok', d.mobil == null ? 'non inserita' : d.mobil === 'Nessuna' ? 'non ancora possibile' : d.mobil === 'Passiva' ? 'passiva' : 'attiva', d.mobil === 'Attiva');
    add('cosc', 'Coscienza', 'F', d.cosc == null ? null : d.cosc === 'Sedazione profonda o coma' ? 'sfav' : 'ok', d.cosc == null ? 'non inserita' : d.cosc.toLowerCase(), d.cosc === 'Sveglio e collaborante');
    if (d.via === 'PO') add('via', 'Alimentazione', 'F', 'ok', 'per os', true);
    return out;
  };

  /* ---------- Fase suggerita dai dati ---------- */
  // Il candidato del giorno (0 acuta, 1 subacuta, 2 recupero) nasce dalla concordanza di tutti i marcatori disponibili:
  //  · Acuta: un peggioramento clinico (noradrenalina, SOFA, evento, CRRT), un segnale clinico sfavorevole persistente (nora ≥ 0,2, SOFA ≥ 9 senza miglioramento),
  //    oppure almeno DUE marcatori di risposta in peggioramento (PCR, urea/creatinina, insulina, fosforo, tolleranza GI): un marcatore da solo non basta (van Zanten 2026).
  //  · Un solo marcatore di risposta sfavorevole = discordanza: la fase si mantiene e non si avanza («mantieni quando la risposta è incerta»).
  //  · Subacuta: tutti i marcatori disponibili concordi (nessuno in peggioramento o sfavorevole) con dati minimi: noradrenalina, SOFA e almeno un marcatore di risposta.
  //  · Recupero: in più nessun vasopressore, SOFA migliorato di ≥ 2 punti dal picco (o ≤ 2), almeno due segnali di recupero (mobilizzazione attiva, per os, sveglio) e nessun segnale funzionale sfavorevole.
  // L'avanzamento di fase richiede più giorni consecutivi di concordanza (parametro fase_giorni); il peggioramento è immediato.
  NT.faseSuggerita = function (p, n, d, prevFase) {
    const S0 = NT.SOGLIE, prevN = dayNums(p).filter(x => x < n).pop(), pd = prevN != null ? p.days[prevN] : null;
    if (prevFase == null) prevFase = pd ? NT.faseIdx(pd.fase) : -1;
    const marc = NT.marcatori(p, n, d), g = k => marc.filter(m => m.g === k), H = g('H'), R = g('R'), F = g('F'), dato = m => m.stato != null;
    const st = (arr, s) => arr.filter(m => m.stato === s);
    const pH = st(H, 'peggio'), sH = st(H, 'sfav'), pR = st(R, 'peggio'), sR = st(R, 'sfav');
    const mNora = marc.find(m => m.k === 'nora'), mSofa = marc.find(m => m.k === 'sofa'), mMob = marc.find(m => m.k === 'mobil');
    const mancano = [];
    if (!dato(mNora)) mancano.push('noradrenalina');
    if (!dato(mSofa)) mancano.push('SOFA');
    if (!R.some(dato)) mancano.push('PCR, urea/creatinina o insulina di almeno due giorni');
    if (!dato(mMob)) mancano.push('mobilizzazione');
    const datiOk = dato(mNora) && dato(mSofa) && R.some(dato);
    const avversi = pH.length + sH.length + pR.length + sR.length;
    const crit = marc.filter(dato).map(m => ({ k: m.k, stato: m.stato, g: m.g, f: m.stato === 'peggio' ? (prevFase >= 1 ? 3 : 0) : m.stato === 'sfav' ? 0 : m.rec ? 2 : 1,
      t: `${m.nome}: ${m.t}`, forte: m.stato === 'peggio' || (m.g === 'H' && m.stato === 'sfav') }));
    const cnt = [0, 1, 2, 3].map(f => crit.filter(x => x.f === f).length);
    let cand = null, veto = false;
    if (pH.length || sH.length || pR.length >= 2) cand = 0;
    else if (pR.length === 1 || sR.length) { veto = true; cand = prevFase >= 0 ? prevFase : null; }
    else if (datiOk) {
      cand = 1;
      const picco = Math.max(...serieOggi(p, n, d, x => x.sofa).map(q => q[1]));
      const sofaOk = d.sofa != null && (picco - d.sofa >= S0.sofaMiglio || d.sofa <= S0.sofaBasso);
      const noraZero = d.nora === 0 && (!pd || pd.nora == null || pd.nora === 0);
      if (noraZero && sofaOk && F.filter(m => m.rec).length >= 2 && !F.some(m => m.stato === 'sfav')) cand = 2;
    }
    return { fase: cand, cand, rientro: cand === 0 && prevFase >= 1, crit, cnt, mancano, prevFase, marc, veto,
      aperto: avversi ? false : datiOk ? true : null, avversi: marc.filter(m => m.g !== 'F' && (m.stato === 'peggio' || m.stato === 'sfav')) };
  };

  /* ---------- Traiettoria delle fasi, giorno per giorno ---------- */
  // Fase del giorno: quella impostata da te; altrimenti quella suggerita dai dati con persistenza (avanza di un gradino solo dopo fase_giorni giorni
  // consecutivi di concordanza; scende subito se c'è instabilità, dopo fase_giorni giorni se mancano solo i segnali di recupero); altrimenti quella del giorno prima.
  // Rientro = peggioramento che riporta in Acuta un paziente che era già in Subacuta o Recupero.
  function passo(p, n, d, hist) {
    const last = hist.length ? hist[hist.length - 1] : null, prev = last ? last.fase : -1, ep = last ? last.ep : false, N = Math.max(1, Math.round(S('fase_giorni')));
    const ev = NT.eventiDi(d), sug = NT.faseSuggerita(p, n, d, prev), man = NT.faseIdx(d.fase), cand = sug.cand;
    const conc = ok => { let k = 1; for (let i = hist.length - 1; i >= 0 && k < N; i--) { if (hist[i].cand != null && ok(hist[i].cand)) k++; else break; } return k; };
    let fase, da, attesa = null;
    if (man >= 0) { fase = man; da = 'impostata'; }
    else if (cand == null) { fase = prev; da = prev >= 0 ? 'riportata' : 'non determinata'; }
    else if (prev < 0 || cand === 0 || cand === prev) { fase = cand; da = 'suggerita'; }
    else {
      const su = cand > prev, verso = su ? prev + 1 : prev - 1, k = conc(c => su ? c >= verso : c <= verso);
      if (k >= N) { fase = verso; da = 'suggerita'; } else { fase = prev; da = 'riportata'; attesa = { k, N, verso }; }
    }
    const rientro = prev >= 1 && fase === 0 && sug.rientro;
    return { n, fase, da, ev, rientro, ep: rientro ? true : fase >= 1 ? false : ep, sug, cand, attesa };
  }
  const cache = new WeakMap();
  NT.traiettoria = function (p, fino) {
    const stamp = (p.updated || 0) + '|' + JSON.stringify(db.settings) + '|' + JSON.stringify(p.days).length;
    let m = cache.get(p);
    if (!m || m.stamp !== stamp) cache.set(p, m = { stamp, r: {} });
    const k = fino == null ? 'all' : fino;
    if (m.r[k]) return m.r[k];
    const out = [];
    for (const n of dayNums(p)) { if (fino != null && n >= fino) break; out.push(passo(p, n, p.days[n], out)); }
    return (m.r[k] = out);
  };
  // Stato di un giorno anche non salvato (bozza del modulo), dato lo storico precedente
  NT.stato = function (p, n, d) { return passo(p, n, d, NT.traiettoria(p, n)); };

  /* ---------- Tolleranza metabolica (Schmidbauer 2026) ---------- */
  // Intolleranza = fosfato < 0,65 mmol/L e/o insulina > 1 UI/h. Livelli di apporto del protocollo di quel centro (non validati):
  // 100% del REE se insulina ≤ 1 UI/h e fosfato ≥ 0,65; 50% se 2–4 UI/h; 25% se > 4 UI/h e/o fosfato < 0,65. Tra 1 e 2 UI/h lo studio non indica un livello.
  const TIER = { piena: ['ok', 'Piena', 100], intermedia: ['info', 'Intermedia', null], ridotta: ['warn', 'Ridotta', 50], minima: ['bad', 'Minima', 25] };
  NT.tolleranza = function (d, c) {
    const pm = pos(d.p) ? d.p / 3.097 : null;                               // mg/dl → mmol/L
    const ih = d.ins_h != null ? d.ins_h : null;
    let tier = null;
    if ((pm != null && pm < 0.65) || (ih != null && ih > 4)) tier = 'minima';
    else if (ih != null && ih >= 2) tier = 'ridotta';
    else if (ih != null && ih > 1) tier = 'intermedia';
    else if (ih != null) tier = 'piena';
    const t = tier ? TIER[tier] : null;
    return { tier, tone: t ? t[0] : 'info', nome: t ? t[1] : 'non valutabile', cap: t ? t[2] : null, ih, pm };
  };

  /* ---------- Livelli, ultimo livello tollerato, risposta all'ultimo gradino ---------- */
  const righeFino = (p, n, d) => dayNums(p).filter(x => x < n).map(x => [x, p.days[x]]).concat(d ? [[n, d]] : []);
  const intoll = (p, dg) => {
    const c = derived(p, dg), t = NT.tolleranza(dg, c), m = [];
    if (t.tier === 'minima' || t.tier === 'ridotta') m.push('tolleranza metabolica ' + t.nome.toLowerCase());
    if (pos(dg.p) && dg.p < 2.0) m.push('fosforo < 2,0 mg/dl');
    if (giInt(dg)) m.push('intolleranza gastrointestinale');
    return m;
  };
  // Ultimo giorno in cui apporto e segni di tolleranza erano a posto: è il livello a cui tornare dopo un peggioramento
  NT.livelloTollerato = function (p, n, d) {
    const r = righeFino(p, n, d);
    for (let i = r.length - 1; i >= 0; i--) {
      const [g, dg] = r[i], c = derived(p, dg), next = r[i + 1] ? r[i + 1][1] : null;
      if (c.kcalTot == null && c.protKg == null) continue;
      if (NT.eventiDi(dg).length || intoll(p, dg).length || (next && !NT.eventiDi(next).length && intoll(p, next).length)) continue;   // l'intolleranza del giorno dopo conta solo se non c'è un evento acuto a spiegarla
      return { n: g, kcal: c.kcalTot, prot: c.protKg, pct: c.pctRee, oggi: g === n };
    }
    return null;
  };
  NT.gradino = function (p, n, d) {
    const liv = righeFino(p, n, d).map(([g, dg]) => ({ g, dg, c: derived(p, dg) }));
    let step = null;
    for (let i = liv.length - 1; i >= 1; i--) {
      const a = liv[i - 1], b = liv[i];
      const dk = a.c.kcalTot != null && b.c.kcalTot != null ? b.c.kcalTot - a.c.kcalTot : 0, dp = a.c.protKg != null && b.c.protKg != null ? b.c.protKg - a.c.protKg : 0;
      const kUp = dk >= 100, pUp = dp >= 0.2 - 1e-9;          // gradino = +100 kcal o +0,2 g/kg rispetto al giorno prima (scelta operativa dell'app)
      if (kUp || pUp) { step = { i, kUp, pUp, a, b }; break; }
    }
    if (!step || n - step.b.g > 4) return null;                // solo gli aumenti degli ultimi giorni dicono qualcosa sullo stato attuale
    const base = step.a, fin = liv.slice(step.i, step.i + 4), items = [], pct = S('trend_pct');
    const ultimi = f => fin.map(x => f(x.dg, x.c)).filter(v => v != null && isFinite(v));
    const push = (tipo, t) => items.push({ tipo, t });
    const ub = base.c.bunCr, uf = ultimi((d2, c2) => c2.bunCr).pop();
    if (ub != null && uf != null) { const rel = (uf - ub) / ub * 100; push(rel >= pct ? (step.pUp ? 'no' : 'nd') : 'ok', `Urea/creatinina ${fmt(ub, 1)} → ${fmt(uf, 1)}${rel >= pct ? ' (in aumento)' : ''}`); }
    const pb = base.dg.p, pmin = Math.min(...ultimi(d2 => d2.p).concat([Infinity]));
    if (pb != null && isFinite(pmin)) push(pb - pmin >= 0.5 || pmin < 2.0 ? 'no' : 'ok', `Fosforo ${fmt(pb, 1)} → ${fmt(pmin, 1)} mg/dl`);
    const tb = NT.tolleranza(base.dg, base.c), tf = fin.map(x => NT.tolleranza(x.dg, x.c)).filter(t => t.tier);
    if (tf.length) { const ord = ['piena', 'intermedia', 'ridotta', 'minima'], peg = tf.reduce((m, t) => ord.indexOf(t.tier) > ord.indexOf(m.tier) ? t : m, tf[0]);
      push(tb.tier && ord.indexOf(peg.tier) > ord.indexOf(tb.tier) ? 'no' : peg.tier === 'minima' || peg.tier === 'ridotta' ? 'no' : 'ok', `Tolleranza metabolica: ${tb.tier ? tb.nome.toLowerCase() + ' → ' : ''}${peg.nome.toLowerCase()}`); }
    else { const ib = base.dg.ins, imax = Math.max(...ultimi(d2 => d2.ins).concat([-Infinity]));
      if (ib != null && isFinite(imax)) push(imax > ib * (1 + pct / 100) && imax - ib >= 5 ? 'no' : 'ok', `Insulina ${fmt(ib)} → ${fmt(imax)} UI/die`); }
    const giDati = fin.some(x => x.dg.grv != null || x.dg.vomito != null || x.dg.diarrea != null || x.dg.distens != null);
    if (giDati) push(fin.some(x => giInt(x.dg)) ? 'no' : 'ok', fin.some(x => giInt(x.dg)) ? 'Intolleranza gastrointestinale' : 'Tolleranza gastrointestinale buona');
    const pcrb = base.dg.pcr, pcrf = ultimi(d2 => d2.pcr).pop();
    if (pcrb != null && pcrf != null) push('nd', `PCR ${fmt(pcrb)} → ${fmt(pcrf)} mg/L (può non dipendere dall'apporto)`);
    const dopo = fin.length - 1;
    const esito = dopo < 1 ? 'presto' : items.some(x => x.tipo === 'no') ? 'non tollerato' : items.filter(x => x.tipo === 'ok').length >= 2 ? 'tollerato' : 'incerto';
    return { giorno: step.b.g, da: { kcal: base.c.kcalTot, prot: base.c.protKg }, a: { kcal: step.b.c.kcalTot, prot: step.b.c.protKg }, kUp: step.kUp, pUp: step.pUp, items, esito, dopo };
  };

  // Target proteico del giorno: con CRRT in fase subacuta o di recupero vale quello del protocollo (6.12), altrimenti quello del profilo.
  // Il protocollo lo scrive per l'insufficienza renale cronica: applicarlo al danno acuto è una scelta dell'app.
  NT.targetProt = function (p, n, d, st) {
    const s = st || NT.stato(p, n, d), T = targets(p);
    const crrt = d.crrt === 'Sì' && !s.rientro && (s.fase === 1 || s.fase === 2);
    return crrt ? { crrt, nome: 'target in CRRT', prot: [1.8, 2.5] } : { crrt, nome: 'target del profilo', prot: T ? T.prot : null };
  };

  /* ---------- Decisione su energia e proteine ---------- */
  NT.decisione = function (p, n, d) {
    const c = derived(p, d), T = targets(p), st = NT.stato(p, n, d), sug = st.sug, fase = st.fase;
    const sr = f => serieOggi(p, n, d, f);
    // PCR: vale finché l'ultima misura ha al massimo 7 giorni (il prelievo è settimanale)
    const tP2 = tendenzaPCR(sr(x => x.pcr)), tPCR = tP2 && tP2.b[0] >= n - NT.SOGLIE.pcrValida ? tP2 : null, tU = tendenza(sr((x, cc) => cc.bunCr)), tUrea = tendenza(sr((x, cc) => cc.ureaP));
    const tNB = tendenza(sr((x, cc) => cc.nbUso), S('nb_delta')), tProt = tendenza(sr((x, cc) => cc.protKg), 0.2);
    const ph = sr(x => x.p).slice(-2), phDrop = ph.length === 2 && ph[1][0] - ph[0][0] <= 2 && ph[0][1] - ph[1][1] >= 0.5;
    const gi = giInt(d), giDati = d.grv != null || d.vomito != null || d.diarrea != null || d.distens != null;
    const tol = NT.tolleranza(d, c), lt = NT.livelloTollerato(p, n, d), gr = NT.gradino(p, n, d);
    const mE = [], mP = [], both = (tipo, t) => { mE.push({ tipo, t }); mP.push({ tipo, t }); };
    const stop = a => a.some(m => m.tipo === 'stop'), nVai = a => a.filter(m => m.tipo === 'vai').length;
    // --- fase ed eventi ---
    if (st.rientro) both('stop', 'Rientro in fase acuta' + (st.ev.length ? ': ' + st.ev.map(NT.evNome).join(', ').toLowerCase() : ''));
    else if (fase === 0) both('stop', 'Fase acuta: non forzare l\'avanzamento');
    else if (fase === 1 || fase === 2) both('vai', `Fase ${NT.FASI[fase].toLowerCase()}${st.da === 'suggerita' ? ' (suggerita dai dati)' : ''}`);
    else both('info', 'Fase non determinabile: indica noradrenalina, SOFA e mobilizzazione');
    if (tPCR) both(tPCR.dir > 0 ? 'stop' : tPCR.dir < 0 ? 'vai' : 'info', `PCR ${tPCR.dir > 0 ? 'in aumento, ' : tPCR.dir < 0 ? 'in calo, ' : ''}${variazione(tPCR)} (${fmt(tPCR.a[1])} → ${fmt(tPCR.b[1])} mg/L, giorni ${tPCR.a[0]}–${tPCR.b[0]})`);
    // --- tolleranza: fosforo, insulina, gastrointestinale, RQ (riguardano l'energia) ---
    const grave = pos(d.p) && d.p < 2.0;
    if (grave) mE.push({ tipo: 'stop', t: `Fosforo ${fmt(d.p, 1)} mg/dl (< 2,0): ipofosfatemia da rialimentazione` });
    else if (phDrop) mE.push({ tipo: 'stop', t: `Calo relativo del fosforo (${fmt(ph[0][1], 1)} → ${fmt(ph[1][1], 1)} mg/dl)` });
    if (tol.tier === 'ridotta' || tol.tier === 'minima') mE.push({ tipo: 'stop', t: `Tolleranza metabolica ${tol.nome.toLowerCase()}: insulina ${tol.ih != null ? fmt(tol.ih, 1) + ' UI/h' : 'n.d.'}${tol.pm != null ? ', fosfato ' + fmt(tol.pm, 2) + ' mmol/L' : ''}` });
    else if (tol.tier === 'piena') mE.push({ tipo: 'vai', t: `Tolleranza metabolica piena (insulina ${fmt(tol.ih, 1)} UI/h)` });
    else if (tol.tier === 'intermedia') mE.push({ tipo: 'info', t: `Insulina ${fmt(tol.ih, 1)} UI/h: livello intermedio (l'articolo di riferimento non indica una quota)` });
    if (gi) mE.push({ tipo: 'stop', t: 'Intolleranza gastrointestinale oggi' }); else if (giDati) mE.push({ tipo: 'vai', t: 'Tolleranza gastrointestinale buona' });
    if (pos(d.glic_max) && d.glic_max > 180) mE.push({ tipo: 'stop', t: `Glicemia massima ${fmt(d.glic_max)} mg/dl (> 180 ≈ 10 mmol/L): intolleranza metabolica se persiste nonostante insulina adeguata` });
    if (pos(d.tg) && d.tg > 400) mE.push({ tipo: 'stop', t: `Trigliceridi ${fmt(d.tg)} mg/dl (> 400 ≈ 4,5 mmol/L): riduci l'apporto energetico, in particolare i lipidi` });
    // rampa di rialimentazione: tolleranza di 0,5 kcal/kg attorno al tetto
    const ramp = NT.rampa(p, n, c), sopra = !!ramp && c.kcalKg != null && c.kcalKg > ramp.kg + 0.5, alTetto = !!ramp && !sopra && c.kcalKg != null && c.kcalKg >= ramp.kg - 0.5;
    const tetto = ramp ? `${fmt(ramp.kg, ramp.kg % 1 ? 1 : 0)} kcal/kg (≈ ${fmt(ramp.kcal)} kcal/die)` : '';
    if (ramp) mE.push({ tipo: sopra ? 'stop' : 'info', t: `Rischio di rialimentazione ${ramp.level}, ${ramp.avvio == null ? 'nutrizione non ancora iniziata' : `giorno ${ramp.giorno} di nutrizione (dal giorno ${ramp.avvio})`}: non oltre ${tetto}` });
    if (fase >= 0) mE.push({ tipo: 'info', t: `Riferimento per la fase in kcal/kg/die (Stoppe, Lee, Arabi 2026, non validato): ${['5–10, apporto di mantenimento', '15–20, da raggiungere in circa 3 giorni', '20–25, anche di più con la riabilitazione'][fase]}` });
    if (c.rqMis != null && c.rqMis > 1.0) mE.push({ tipo: 'stop', t: `Quoziente respiratorio ${fmt(c.rqMis, 2)} (> 1,0): sospetta lipogenesi da eccesso, dopo aver escluso artefatti` });
    if (gr && gr.esito === 'non tollerato') both('stop', `L'ultimo aumento (giorno ${gr.giorno}) non è stato tollerato`);
    else if (gr && gr.esito === 'tollerato') both('vai', `L'ultimo aumento (giorno ${gr.giorno}) è stato tollerato`);
    // --- urea / UCR / bilancio azotato (riguardano le proteine) ---
    // UCR in aumento dopo un aumento proteico: fino al giorno 10 sale anche per la fase acuta (Paulus 2025) e si mantiene, dopo si torna indietro. Il limite al giorno 10 è una scelta operativa dell'app.
    const ucrDopoProt = !!(tU && tU.dir > 0 && tProt && tProt.dir > 0), ucrTardi = ucrDopoProt && n > 10;
    const ureaDoppia = !!(tUrea && tUrea.b[1] / tUrea.a[1] >= 2);
    if (tU) mP.push(tU.dir > 0 ? { tipo: 'stop', t: `UCR in aumento, ${variazione(tU)} (${fmt(tU.a[1], 1)} → ${fmt(tU.b[1], 1)})${ucrDopoProt ? ' dopo un aumento delle proteine' : ''}` }
      : { tipo: 'vai', t: `UCR ${tU.dir < 0 ? 'in calo, ' : ''}${variazione(tU)} (${fmt(tU.a[1], 1)} → ${fmt(tU.b[1], 1)})` });
    if (ureaDoppia) mP.push({ tipo: 'stop', t: 'Urea più che raddoppiata' });
    let riduciP = false;
    if (c.nbUso != null) {
      if (c.nbUso > 3) { riduciP = true; mP.push({ tipo: 'stop', t: `Bilancio azotato ${fmt(c.nbUso, 1)} g N/die (> +3): riduci le proteine (protocollo)` }); }
      else if (tNB && tNB.dir > 0) mP.push({ tipo: 'vai', t: `Bilancio azotato in miglioramento, ${variazione(tNB, 1)} (${fmt(tNB.a[1], 1)} → ${fmt(tNB.b[1], 1)})` });
      else if (c.nbUso <= -5) mP.push({ tipo: 'info', t: `Bilancio azotato ${fmt(c.nbUso, 1)} g N/die: catabolismo ${nbCat(c.nbUso)}` });
      else mP.push({ tipo: 'vai', t: `Bilancio azotato ${fmt(c.nbUso, 1)} g N/die (≥ −5)` });
    } else mP.push({ tipo: 'info', t: c.nb != null ? 'Bilancio azotato non usato: in CRRT senza urea e volume dell\'effluente è sovrastimato' : 'Bilancio azotato non calcolabile: servono urea urinaria, diuresi e urea plasmatica' });

    // ---------- energia ----------
    const pctObj = NT.pctFase(fase, st.rientro), ref = c.refKcal;
    const obiettivo = { pct: pctObj, lo: ref * pctObj[0] / 100, hi: ref * pctObj[1] / 100, misurato: c.refMeasured, label: c.refLabel };
    const rngTxt = `${pctObj[0]}${pctObj[0] !== pctObj[1] ? '–' + pctObj[1] : ''}% del REE (≈ ${fmt(obiettivo.lo)}${pctObj[0] !== pctObj[1] ? '–' + fmt(obiettivo.hi) : ''} kcal/die, ${c.refMeasured ? 'REE misurato' : c.refLabel})`;
    const lvTxt = lt && !lt.oggi ? ` Ultimo livello tollerato: giorno ${lt.n}${lt.kcal != null ? ', ' + fmt(lt.kcal) + ' kcal' : ''}${lt.prot != null ? ', ' + fmt(lt.prot, 2) + ' g/kg' : ''}.` : '';
    const capTxt = tol.cap && tol.cap < 100 ? ` Il protocollo di Monaco (Schmidbauer 2026) indica il ${tol.cap}% del REE con questa tolleranza.` : '';
    let en;
    if (grave) en = { az: 'riduci', tone: 'bad', titolo: 'Restringi temporaneamente', testo: 'Fosforo basso da rialimentazione: correggi fosforo, potassio, magnesio e dai tiamina; considera una restrizione calorica temporanea (< 500 kcal/die secondo De Waele e van Zanten 2022) e riprendi quando il fosforo si stabilizza.' };
    else if (sopra && (!st.rientro || (lt && lt.oggi))) en = { az: 'riduci', tone: 'warn', rampa: true, titolo: 'Sopra la rampa di rialimentazione', testo: `Con rischio di rialimentazione ${ramp.level} oggi il tetto è ${tetto}; ora ${fmt(c.kcalKg, 1)} kcal/kg, calorie non nutrizionali comprese. Dai tiamina e controlla fosforo, potassio e magnesio.` };
    else if (st.rientro && lt && lt.oggi) en = { az: 'mantieni', tone: 'warn', titolo: 'Rientro: non avanzare', testo: `Rientro in fase acuta: l'apporto di oggi è già il più basso tollerato. Non salire finché emodinamica, SOFA e PCR non migliorano in modo sostenuto. Obiettivo finché instabile: ${rngTxt}.` };
    else if (st.rientro) en = { az: 'riduci', tone: 'bad', titolo: 'Torna all\'ultimo livello tollerato', testo: `Rientro in fase acuta: la review 2026 propone di tornare all'ultima esposizione tollerata e di riavanzare solo dopo una nuova stabilità; con shock non controllato o vasopressori in aumento, dose trofica (400–600 kcal/die) o attesa.${lvTxt} Obiettivo finché instabile: ${rngTxt}.` };
    else if (c.pctRee != null && c.refMeasured && c.pctRee > 100) en = { az: 'riduci', tone: 'warn', titolo: 'Sopra il REE misurato', testo: `Erogato ${fmt(c.pctRee)}% del REE: porta l'apporto verso il 100% (meno in fase precoce). Obiettivo di fase: ${rngTxt}.${lvTxt}` };
    else if (tol.cap != null && tol.cap < 100 && c.pctRee != null && c.refMeasured && c.pctRee > tol.cap) en = { az: 'riduci', tone: 'warn', titolo: 'Apporto sopra la tolleranza metabolica', testo: `Erogato ${fmt(c.pctRee)}% del REE con tolleranza ${tol.nome.toLowerCase()}.${capTxt} Obiettivo di fase: ${rngTxt}.${lvTxt}` };
    else if (stop(mE) || nVai(mE) < 2) en = { az: 'mantieni', tone: stop(mE) ? 'warn' : 'info', titolo: 'Mantieni, non salire',
      testo: (stop(mE) ? 'Ci sono segnali che sconsigliano di avanzare.' : 'I segnali favorevoli non bastano ancora per avanzare.') + ` Obiettivo di fase: ${rngTxt}. Ricontrolla tra 24–48 h.${lvTxt}` };
    else if (alTetto) en = { az: 'mantieni', tone: 'ok', rampa: true, titolo: 'Al massimo della rampa', testo: `Rischio di rialimentazione ${ramp.level}: oggi il tetto è ${tetto} e ci sei. Si sale con la rampa, se fosforo, potassio e magnesio reggono. Obiettivo di fase: ${rngTxt}.` };
    else if (c.pctRee != null && c.pctRee >= pctObj[1] - 1) en = { az: 'mantieni', tone: 'ok', titolo: 'Sei già a obiettivo', testo: `Erogato ${fmt(c.pctRee)}% del REE: obiettivo di fase ${rngTxt}.` };
    else en = { az: 'sali', tone: 'ok', titolo: 'Puoi salire di un gradino', testo: `Segnali favorevoli e nessun segnale contrario. Obiettivo di fase: ${rngTxt}${c.pctRee != null ? `; ora ${fmt(c.pctRee)}%` : ''}. ${ramp ? '' : 'Incrementa come da protocollo (NE +20 ml/h ogni 12–24 h) e ricontrolla.'}` };
    if (ramp && !grave && !en.rampa) en.testo = `${en.testo.trim()} Rischio di rialimentazione ${ramp.level}: oggi non oltre ${tetto}.`;

    // ---------- proteine ----------
    // in CRRT basta essere nell'intervallo (da 1,8): l'app non spinge verso 2,5
    const tp = NT.targetProt(p, n, d, st), tgt = tp.prot, aTarget = !!tgt && c.protKg != null && c.protKg >= tgt[tp.crrt ? 0 : 1] - 0.05;
    const lit = fase >= 0 ? [[0.4, 0.8], [0.8, 1.0], [1.0, 1.2]][fase] : null, lit2 = fase >= 0 ? [[0.2, 0.6], [0.8, 1.0], [1.0, 1.2]][fase] : null;
    const rif = `${tgt ? `${tp.nome} ${tgt[0] === tgt[1] ? fmt(tgt[0], 1) : fmt(tgt[0], 1) + '–' + fmt(tgt[1], 1)} g/kg (protocollo${tp.crrt ? ' 6.12' : ''})` : 'profilo di rischio non completato'}${lit ? `; letteratura per la fase ≈ ${fmt(lit[0], 1)}–${fmt(lit[1], 1)} g/kg (van Zanten 2026) e ${fmt(lit2[0], 1)}–${fmt(lit2[1], 1)} g/kg (Stoppe, Lee, Arabi 2026), illustrativi e non validati` : ''}`;
    const capAKI = d.aki === 'Sì, senza CRRT' && d.crrt !== 'Sì';
    if (tp.crrt) mP.push({ tipo: 'info', t: 'CRRT: target 1,8–2,5 g/kg/die (protocollo 6.12, scritto per l\'insufficienza renale cronica); van Zanten 2026 non raccomanda un aumento automatico' });
    if (capAKI) mP.push({ tipo: 'stop', t: 'AKI senza CRRT: proteine non oltre 0,8 g/kg/die (Stoppe, Lee, Arabi 2026)' });
    // Perché si torna indietro e quale livello indicare: se urea o UCR salgono dopo più proteine, il riferimento sono le proteine di prima dell'aumento
    const perche = st.rientro ? 'Rientro in fase acuta: la review 2026 propone il ritorno all\'ultima esposizione tollerata (ipotesi di ricerca).'
      : ureaDoppia ? 'Urea più che raddoppiata: tornare all\'ultima esposizione tollerata è una scelta dell\'app (per la review 2026 è una strategia da verificare). Controlla anche disidratazione, sanguinamento digestivo e funzione renale.'
      : 'UCR in aumento dopo un aumento proteico: la review 2026 propone il ritorno all\'ultima esposizione tollerata (ipotesi di ricerca).';
    const primaP = !st.rientro && (ucrTardi || (ureaDoppia && tProt && tProt.dir > 0));
    const livP = primaP ? ` Prima dell'aumento: ${fmt(tProt.a[1], 2)} g/kg (giorno ${tProt.a[0]}).` : lt && !lt.oggi && lt.prot != null ? ` Ultimo livello tollerato: ${fmt(lt.prot, 2)} g/kg (giorno ${lt.n}).` : '';
    let pr;
    if (riduciP) pr = { az: 'riduci', tone: 'warn', titolo: 'Riduci l\'apporto proteico', testo: 'Il protocollo indica di ridurre se il bilancio azotato supera +3 g N/die.' };
    else if (capAKI && c.protKg != null && c.protKg > 0.85) pr = { az: 'riduci', tone: 'warn', titolo: 'AKI senza CRRT: tetto di 0,8 g/kg', testo: `Con danno renale acuto senza CRRT pianificata le proteine non dovrebbero superare 0,8 g/kg/die (ora ${fmt(c.protKg, 2)}): nei trial sulle proteine il segnale di possibile danno con dosi più alte è nei pazienti con AKI. Se la CRRT è pianificata il limite non si applica. Riferimenti: ${rif}.` };
    else if (st.rientro && lt && lt.oggi) pr = { az: 'mantieni', tone: 'warn', titolo: 'Rientro: non avanzare', testo: `Rientro in fase acuta: non aumentare le proteine finché il quadro non migliora in modo sostenuto. Riferimenti: ${rif}.` };
    else if (st.rientro || ureaDoppia || ucrTardi) pr = { az: 'riduci', tone: 'warn', titolo: 'Torna all\'ultimo livello tollerato', testo: `${perche}${livP} Riferimenti: ${rif}.` };
    else if (stop(mP) || nVai(mP) < 2) pr = { az: 'mantieni', tone: stop(mP) ? 'warn' : 'info', titolo: 'Mantieni, non salire', testo: (stop(mP) ? 'Ci sono segnali che sconsigliano di aumentare le proteine.' : 'I segnali favorevoli non bastano ancora per aumentare.') + (ucrDopoProt && n <= 10 ? ' L\'UCR sale dopo un aumento proteico, ma fino al giorno 10 sale anche per la fase acuta (Paulus 2025): mantieni e ricontrolla urea e creatinina.' : '') + ` Riferimenti: ${rif}.` };
    else if (aTarget) { const oltre = tp.crrt && c.protKg > tgt[1] + 0.05; pr = { az: 'mantieni', tone: oltre ? 'warn' : 'ok', titolo: !tp.crrt ? 'Sei già al target del profilo' : oltre ? 'Sopra 2,5 g/kg: non salire' : 'Sei già nel target in CRRT', testo: `Proteine ${fmt(c.protKg, 2)} g/kg.${tp.crrt && !oltre ? ' Raggiunto il limite inferiore, l\'app non spinge verso 2,5.' : ''} Riferimenti: ${rif}.` }; }
    else pr = { az: 'sali', tone: 'ok', titolo: 'Puoi salire verso il target', testo: `Aumenta a gradini (per l'app un'escalation è un aumento ≥ 0,2 g/kg) e ricontrolla urea, UCR e bilancio dopo ogni passo${tp.crrt ? '; in CRRT per il bilancio servono urea e volume dell\'effluente' : '; dopo il giorno 7, con bilancio moderato–severo, il protocollo porta al target o fino a 1,5 g/kg se tollerato'}. Riferimenti: ${rif}.` };

    const mancano = sug.mancano.slice();
    if (!tPCR && !mancano.includes('PCR')) mancano.push('due misure di PCR, l\'ultima negli ultimi 7 giorni');
    if (!tU) mancano.push('urea e creatinina di almeno due giorni');
    if (c.nbUso == null) mancano.push(c.nb != null ? 'urea e volume dell\'effluente CRRT' : 'dati del bilancio azotato');
    if (!c.refMeasured) mancano.push('REE misurato (calorimetria o VO₂/VCO₂)');
    if (tol.tier == null) mancano.push('insulina (UI/h massime) per la tolleranza metabolica');
    return { fase, faseSug: sug.fase, st, sug, tol, lt, gr, energia: Object.assign(en, { motivi: mE }), proteine: Object.assign(pr, { motivi: mP }), obiettivo, rampa: ramp, targetProt: tp, mancano,
      come: 'Le regole combinano la fase (tabella 3 di van Zanten 2026: avanzare solo dopo un miglioramento sostenuto, mantenere nell\'incertezza, tornare all\'ultimo livello tollerato con un deterioramento), l\'andamento di PCR, UCR e bilancio azotato, il fosforo (Lauwers 2025), la tolleranza metabolica da insulina e fosfato (Schmidbauer 2026), la tolleranza gastrointestinale, la risposta all\'ultimo aumento e gli obiettivi di fase: energia ≈70% del REE in fase acuta, poi 80–100% e 100% (protocollo di reparto e consenso 2023); proteine secondo il profilo di rischio del protocollo e gli intervalli illustrativi della letteratura. Sono indicazioni da ricontrollare ogni giorno: nessuna soglia è validata.',
      src: ['vanzanten26', 'stoppe26', 'stoppe24', 'schmidbauer26', 'wischmeyer23', 'protocollo', 'lauwers25', 'paulus25', 'zhu22', 'haines24', 'dewaele22', 'corso26neuro'] };
  };

  // Rampa di rialimentazione (rischio moderato o severo): tetto di energia nei primi giorni di nutrizione.
  // Per 48 h 5 kcal/kg (severo) o 10 (moderato), poi +33% del fabbisogno ogni 2 giorni (protocollo 6.2–6.3).
  // Scelte dell'app: fabbisogno = REE di riferimento, passo di 2 giorni, giorno 1 = primo giorno con energia da nutrizione inserita.
  // Giorno di nutrizione: 1 = primo giorno con energia da nutrizione inserita (anche se non è ancora iniziata)
  NT.giornoNutr = function (p, n) {
    const avvio = dayNums(p).find(g => g <= n && p.days[g].kcal > 0);
    return { avvio: avvio == null ? null : avvio, giorno: avvio == null ? 1 : n - avvio + 1 };
  };
  NT.rampa = function (p, n, c) {
    const level = refeeding(p).level; if (level === 'basso') return null;
    const { avvio, giorno } = NT.giornoNutr(p, n), pieno = c.refKcal / c.cw;
    const kg = (level === 'severo' ? 5 : 10) + Math.floor((giorno - 1) / 2) * pieno / 3;
    return kg >= pieno ? null : { level, giorno, avvio, kg, kcal: kg * c.cw };
  };

  // Obiettivo energetico di fase in % del REE (protocollo di reparto e consenso 2023): acuta o rientro 70%, subacuta 80–100%, recupero 100%
  NT.pctFase = (fase, rientro) => fase === 2 && !rientro ? [100, 100] : fase === 1 && !rientro ? [80, 100] : [70, 70];

  /* ---------- Rivalutazione dopo un evento ---------- */
  // Voci che si spuntano da sole guardando i dati inseriti dopo l'evento
  NT.rivalutazione = function (p, n, d) {
    const r = righeFino(p, n, d), st = NT.stato(p, n, d);
    let e = null;
    for (let i = r.length - 1; i >= 0; i--) if (NT.eventiDi(r[i][1]).length) { e = r[i][0]; break; }
    if (e == null || (n - e > 7 && !st.ep)) return null;
    const dopo = r.filter(([g]) => g >= e), dopoStretto = r.filter(([g]) => g > e);
    const evs = NT.eventiDi(p.days[e] || (e === n ? d : {})).map(NT.evNome);
    const lt = NT.livelloTollerato(p, e, null), items = [];
    const add = (stato, t, s, src) => items.push({ stato, t, s, src });
    add(st.fase === 0 ? 'todo' : 'ok', 'Stabilizza prima di riavanzare', st.fase === 0 ? 'Ancora in fase acuta: nessun aumento finché emodinamica, SOFA e PCR non migliorano in modo sostenuto.' : `Ora in fase ${NT.FASI[st.fase].toLowerCase()}.`, ['vanzanten26', 'patel26']);
    add(lt ? 'info' : 'nd', 'Ultimo livello tollerato prima dell\'evento', lt ? `Giorno ${lt.n}: ${lt.kcal != null ? fmt(lt.kcal) + ' kcal' : '–'}${lt.prot != null ? ', ' + fmt(lt.prot, 2) + ' g/kg' : ''}. Riparti da qui o più in basso (≈ 70% del REE finché instabile).` : 'Non determinabile: mancano energia o proteine dei giorni precedenti.', ['vanzanten26']);
    add(dopoStretto.some(([, dg]) => isIC(dg)) ? 'ok' : 'todo', 'Nuova misura del REE quando stabile', dopoStretto.some(([, dg]) => isIC(dg)) ? 'Misurato dopo l\'evento.' : 'Il REE cambia con la gravità e dopo sepsi, interventi, CRRT o cambi di sedazione: ripeti la calorimetria appena le condizioni di misura sono rispettate.', ['schmidbauer26', 'corso26ree']);
    const nIn = dopo.filter(([, dg]) => pos(dg.p) || pos(dg.k) || pos(dg.mg)).length;
    add(nIn ? 'ok' : 'todo', 'Fosforo, potassio e magnesio', nIn ? 'Misurati dopo l\'evento.' : 'Prima di risalire: il calo del fosfato segnala intolleranza all\'apporto.', ['lauwers25', 'doig15']);
    let bassi = 0; for (let i = r.length - 1; i >= 0; i--) { const c = derived(p, r[i][1]); if (c.pctRee != null && c.pctRee < 50) bassi++; else break; }
    if (bassi >= 5) add('todo', 'Apporto basso da ' + bassi + ' giorni: rischio di rialimentazione', 'Con meno del 50% del fabbisogno per più di 5 giorni il rischio è alto (criteri ASPEN): tiamina, elettroliti e risalita lenta.', ['protocollo']);
    add(dopo.some(([, dg]) => pos(dg.pcr)) ? 'ok' : 'todo', 'PCR e urea/creatinina come nuova linea di base', dopo.some(([, dg]) => pos(dg.pcr)) ? 'Disponibili dopo l\'evento.' : 'Servono per leggere la nuova traiettoria.', ['paulus25', 'merker20']);
    add(dopoStretto.some(([g, dg]) => derived(p, dg).nbUso != null) ? 'ok' : 'todo', 'Bilancio azotato 24–48 h dopo il nuovo apporto', dopoStretto.some(([g, dg]) => derived(p, dg).nbUso != null) ? 'Calcolato dopo l\'evento.' : 'Ripetilo dopo ogni cambio di apporto proteico.', ['berger19']);
    return { giorno: e, eventi: evs, ep: st.ep, items };
  };

  /* ---------- Prossime misure del protocollo ---------- */
  NT.prossime = function (p, n) {
    const righe = dayNums(p).map(g => [g, p.days[g], derived(p, p.days[g])]), out = [];
    const ic = righe.filter(([g, dg]) => isIC(dg)), eco = righe.filter(([g, dg, c]) => isEco(dg, c));
    const ultimaIC = ic.length ? ic[ic.length - 1][0] : null, tr = NT.traiettoria(p);
    // calorimetria: l'ultima misura se non è affidabile, poi le finestre del protocollo e i momenti in cui il REE può essere cambiato
    const rip = NT.calDaRipetere(p, n);
    if (rip) out.push({ k: 'Calorimetria', tone: 'todo', t: `da ripetere: la misura del giorno ${rip.g} non è affidabile (${rip.note.join('; ')})`, src: ['manuale'] });
    const finIC = FIN_CAL.find(([nome, lo, hi]) => hi >= n && !righe.some(([g, dg]) => g >= lo && g <= hi && isIC(dg)));
    if (finIC) out.push({ k: 'Calorimetria', tone: finIC[1] - 1 <= n ? 'todo' : 'info', t: finIC[1] - 1 <= n ? `da eseguire: finestra ${finIC[0]} (giorni ${finIC[1]}–${finIC[2]})` : `prossima finestra ${finIC[0]} (giorni ${finIC[1]}–${finIC[2]})`, src: ['manuale', 'corso26ree'] });
    const evDopo = ultimaIC != null ? righe.filter(([g, dg]) => g > ultimaIC && NT.eventiDi(dg).length).map(r => r[0]) : [];
    if (evDopo.length) out.push({ k: 'Calorimetria', tone: 'todo', t: `ripeti: evento acuto al giorno ${evDopo[evDopo.length - 1]} dopo l'ultima misura (giorno ${ultimaIC})`, src: ['schmidbauer26', 'corso26ree'] });
    else if (ultimaIC != null) { const fa = tr.find(x => x.n === ultimaIC), fo = tr[tr.length - 1]; if (fa && fo && fa.fase !== fo.fase) out.push({ k: 'Calorimetria', tone: 'info', t: `la fase è cambiata dopo l'ultima misura (giorno ${ultimaIC}): valuta se ripeterla`, src: ['schmidbauer26'] }); }
    // ecografia: due finestre in terapia intensiva
    const finEco = FIN_ECO.slice(0, 2).find(([nome, lo, hi]) => hi >= n && !righe.some(([g, dg, c]) => g >= lo && g <= hi && isEco(dg, c)));
    if (finEco) out.push({ k: 'Ecografia muscolare', tone: finEco[1] - 1 <= n ? 'todo' : 'info', t: finEco[1] - 1 <= n ? `da eseguire: finestra ${finEco[0]}` : `prossima finestra ${finEco[0]}`, src: ['bode26', 'manuale'] });
    // esami e bilancio azotato
    const ultNB = righe.filter(([g, dg, c]) => c.nbUso != null).map(r => r[0]).pop(), ultPCR = righe.filter(([g, dg]) => pos(dg.pcr)).map(r => r[0]).pop();
    out.push({ k: 'Bilancio azotato', tone: ultNB == null ? 'todo' : n - ultNB >= 7 ? 'todo' : 'ok', t: ultNB == null ? 'non ancora calcolato' : `ultimo al giorno ${ultNB}: ripeti 24–48 h dopo ogni cambio di apporto proteico e almeno ogni settimana`, src: ['berger19'] });
    out.push({ k: 'PCR, urea, creatinina', tone: ultPCR == null ? 'todo' : n - ultPCR >= 7 ? 'todo' : 'ok', t: ultPCR == null ? 'PCR non ancora inserita' : `ultima PCR al giorno ${ultPCR}: la traiettoria conta più del singolo valore, e una misura a 3 giorni la rende più precisa`, src: ['paulus25', 'protocollo'] });
    return out;
  };

  /* ---------- Giorno per giorno: sintesi e striscia ---------- */
  NT.giornoInfo = function (p, g) {
    const d = p.days[g]; if (!d) return '';
    const c = derived(p, d), tr = NT.traiettoria(p).find(x => x.n === g), f = tr && tr.fase >= 0 ? tr.fase : -1;
    const evs = NT.eventiDi(d).map(NT.evNome);
    const mis = [isIC(d) ? 'calorimetria' : null, isEco(d, c) ? 'ecografia' : null, pos(d.pcr) ? 'prelievo (PCR)' : null].filter(Boolean);
    return `<div class="t"><b>Giornata ${g}</b>${f >= 0 ? `<span class="chip ph${f}">${NT.FASI[f]}${tr.da === 'suggerita' ? ' (suggerita)' : ''}</span>` : '<span class="chip mute">fase non determinata</span>'}</div>
      <div class="k"><span>Energia <b>${fmt(c.kcalTot)} kcal</b> (${fmt(c.pctRee)}% REE)</span><span>Proteine <b>${fmt(c.protKg, 2)} g/kg</b></span><span>BA <b>${fmt(c.nb, 1)}</b></span><span>PCR <b>${fmt(d.pcr)}</b></span></div>
      ${tr && tr.rientro ? '<div class="alert">Rientro in fase acuta' + (evs.length ? ': ' + esc(evs.join(', ').toLowerCase()) : '') + '</div>' : evs.length ? `<div class="alert">${esc(evs.join(', '))}</div>` : ''}
      ${tr && tr.sug ? `<div class="muted">Cancello di prontezza: <b>${tr.sug.aperto === true ? 'aperto' : tr.sug.aperto === false ? 'chiuso (' + esc(tr.sug.avversi.map(m => m.nome.toLowerCase()).join(', ')) + ')' : 'dati insufficienti'}</b></div>` : ''}
      ${mis.length ? `<div class="muted">Misure: ${mis.join(', ')}</div>` : ''}
      <div style="margin-top:8px;display:flex;gap:8px"><a class="btn sm" href="#/p/${p.id}/q/${g}">Apri giornata</a><a class="btn sm" href="#/p/${p.id}/d/${g}">Versione completa</a></div>`;
  };
  NT.striscia = function (p, k) {
    const tr = NT.traiettoria(p).slice(-(k || 14));
    return tr.length ? `<div class="mini" title="Fasi degli ultimi giorni">${tr.map(x => `<i class="${x.fase >= 0 ? 'p' + x.fase : ''}${x.rientro ? ' r' : ''}"></i>`).join('')}</div>` : '';
  };

  /* ---------- Grafico della traiettoria ---------- */
  // Energia (% del REE) e proteine (g/kg) sopra, poi una striscia con fase, eventi, calorimetria, ecografia e prelievi, tutto sullo stesso asse dei giorni.
  NT.trajSvg = function (p, sel) {
    const days = dayNums(p); if (!days.length) return '';
    const tr = NT.traiettoria(p), T = targets(p), W = 360, ml = 36, mr = 8;
    const x0 = days[0], x1 = Math.max(days[days.length - 1], x0 + 6), cw = (W - ml - mr) / (x1 - x0 + 1), X = g => ml + (g - x0) * cw + cw / 2;
    const rows = days.map(g => { const d = p.days[g], c = derived(p, d); return { g, d, c }; });
    const pA = { y: 12, h: 66 }, pB = { y: 108, h: 50 }, ribbon = 170, rowH = 13, H = ribbon + rowH * 6 + 22;
    const scale = (vals, extra, mn, ph) => { const hi = Math.max(...vals, ...extra, mn), t = niceTicks(0, hi, 3), top = t[t.length - 1]; return { t, Y: v => ph.y + ph.h - v / top * ph.h }; };
    const eA = scale(rows.map(r => r.c.pctRee).filter(v => v != null), [100], 110, pA), eB = scale(rows.map(r => r.c.protKg).filter(v => v != null), T ? [T.prot[1]] : [], 1.5, pB);
    let g = '';
    for (const t of tr) if (t.fase >= 0) g += `<rect class="pb${t.fase}" x="${X(t.n) - cw / 2}" y="${pA.y}" width="${cw}" height="${ribbon + rowH * 6 - pA.y}"/>`;
    for (const [pn, sc, fm] of [[pA, eA, v => fmt(v)], [pB, eB, v => fmt(v, 1)]]) {
      g += sc.t.map(v => `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${sc.Y(v)}" y2="${sc.Y(v)}"/><text x="${ml - 4}" y="${sc.Y(v) + 3}" text-anchor="end">${fm(v)}</text>`).join('');
    }
    g += `<rect class="bd" x="${ml}" y="${eA.Y(100)}" width="${W - ml - mr}" height="${Math.max(2, eA.Y(70) - eA.Y(100))}"/>`;
    if (T) g += `<rect class="bd" x="${ml}" y="${eB.Y(T.prot[1])}" width="${W - ml - mr}" height="${Math.max(2, eB.Y(T.prot[0]) - eB.Y(T.prot[1]))}"/>`;
    g += `<text class="tl" x="${ml + 2}" y="${pA.y + 8}">% del REE</text><text class="tl" x="${ml + 2}" y="${pB.y + 8}">proteine g/kg</text>`;
    const line = (cls, f, sc) => { const pts = rows.map(r => [r.g, f(r)]).filter(q => q[1] != null && isFinite(q[1]));
      return (pts.length > 1 ? `<polyline class="${cls}" points="${pts.map(q => X(q[0]) + ',' + sc.Y(q[1])).join(' ')}"/>` : '') + pts.map(q => `<circle class="${cls === 'ln' ? 'dt' : 'dt2'}" cx="${X(q[0])}" cy="${sc.Y(q[1])}" r="3"/>`).join(''); };
    g += line('ln', r => r.c.pctRee, eA) + line('ln2', r => r.c.protKg, eB);
    // eventi: linea tratteggiata attraverso i grafici
    for (const t of tr) if (t.ev.length) g += `<line class="evl" x1="${X(t.n)}" x2="${X(t.n)}" y1="${pA.y}" y2="${ribbon + rowH * 6}"/>`;
    // striscia
    const yr = i => ribbon + rowH * i + rowH / 2;
    [['Fase', 0], ['Eventi', 1], ['IC', 2], ['Eco', 3], ['Lab', 4], ['Gate', 5]].forEach(([l, i]) => g += `<text class="tl" x="${ml - 4}" y="${yr(i) + 3}" text-anchor="end">${l}</text>`);
    for (const t of tr) {
      g += `<rect class="${t.fase >= 0 ? 'pc' + t.fase : 'pcx'}${t.da === 'suggerita' || t.da === 'riportata' ? ' pcm' : ''}" x="${X(t.n) - cw / 2 + .6}" y="${yr(0) - 4}" width="${Math.max(1, cw - 1.2)}" height="8" rx="2"/>`;
      if (t.ev.length) g += `<circle class="evg" cx="${X(t.n)}" cy="${yr(1)}" r="4.6"/><text x="${X(t.n)}" y="${yr(1) + 2.6}" text-anchor="middle" style="fill:#fff;font-weight:800;font-size:7px">${t.rientro ? '↩' : '!'}</text>`;
    }
    for (const r of rows) {
      if (isIC(r.d)) g += `<path class="mic" d="M${X(r.g)},${yr(2) - 4.5} l4.5,4.5 l-4.5,4.5 l-4.5,-4.5 z"/>`;
      if (isEco(r.d, r.c)) g += `<rect class="mus" x="${X(r.g) - 3.5}" y="${yr(3) - 3.5}" width="7" height="7" rx="1.5"/>`;
      if (pos(r.d.pcr) || pos(r.d.creat) || pos(r.d.p)) g += `<circle class="mlab" cx="${X(r.g)}" cy="${yr(4)}" r="2.8"/>`;
    }
    for (const t of tr) { const a = t.sug.aperto; g += `<circle class="${a === true ? 'gt1' : a === false ? 'gt0' : 'gtn'}" cx="${X(t.n)}" cy="${yr(5)}" r="${a == null ? 2 : 3.6}"><title>Cancello ${a === true ? 'aperto' : a === false ? 'chiuso' : 'non valutabile'}</title></circle>`; }
    g += `<line class="ax" x1="${ml}" x2="${W - mr}" y1="${ribbon + rowH * 6 + 2}" y2="${ribbon + rowH * 6 + 2}"/>`;
    const stepX = Math.max(1, Math.ceil((x1 - x0 + 1) / 12));
    for (let v = x0; v <= x1; v += stepX) g += `<text x="${X(v)}" y="${H - 6}" text-anchor="middle">${v}</text>`;
    g += `<text x="${W - mr}" y="${H - 6}" text-anchor="end" style="font-size:7.5px">giorno</text>`;
    if (sel != null && p.days[sel]) g += `<rect class="sel" x="${X(sel) - cw / 2}" y="${pA.y - 2}" width="${cw}" height="${ribbon + rowH * 6 - pA.y + 4}" rx="3"/>`;
    for (const r of rows) g += `<rect class="hit" data-act="tcDay" data-id="${p.id}" data-day="${r.g}" x="${X(r.g) - cw / 2}" y="0" width="${cw}" height="${H - 14}"><title>Giornata ${r.g}</title></rect>`;
    return `<svg class="tj" viewBox="0 0 ${W} ${H}" role="img" aria-label="Traiettoria di energia, proteine, fase ed eventi giorno per giorno">${g}</svg>`;
  };
  NT.legenda = () => '<div class="legend"><span><i class="lg0"></i>Acuta</span><span><i class="lg1"></i>Subacuta</span><span><i class="lg2"></i>Recupero</span><span>◆ calorimetria</span><span>■ ecografia</span><span>● prelievi</span><span><i class="lggt"></i>cancello aperto · ○ chiuso</span><span style="color:var(--ev)">! evento · ↩ rientro</span></div>';

  NT.ICONS = {
    gauge: '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6L4.5 19a1.6 1.6 0 0 0 1.4 2.4h12.2a1.6 1.6 0 0 0 1.4-2.4L14 9V3"/><path d="M7.5 15h9"/>',
    muscle: '<rect x="3" y="9" width="18" height="6" rx="3"/><line x1="7" y1="9" x2="7" y2="15"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="17" y1="9" x2="17" y2="15"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  };
})();
