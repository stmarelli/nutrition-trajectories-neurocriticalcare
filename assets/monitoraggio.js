/* Pagina «Cosa dosare e quando»: dalle condizioni inserite, quali esami e misure sono in scadenza, quali sono a posto e quali servono solo in certi casi.
   Le scadenze di «Da fare» seguono il protocollo di reparto (PRO.Nria.2, 6.3, 6.6-6.10, 6.12); dove Berger 2019 (tab. 2, testo letto) chiede controlli più
   frequenti, la voce lo dice senza cambiare la scadenza. Ciò che serve solo all'app per proporre la fase sta in un riquadro separato.
   «Ultima volta» = ultima giornata in cui il campo è stato compilato nell'app: un esame fatto e non inserito risulta mancante. */
(function () {
  'use strict';
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });
  const STRETTA = 2.5;   // mg/dl (≈ 0,8 mmol/L): sotto questo valore l'app tiene il fosfato quotidiano (scelta dell'app)

  // Regole con l'etichetta della fonte: compaiono qui e nella scheda «Regole e letteratura»
  NT.MON = [
    ['Elettroliti e rialimentazione', [
      R('prot', 'All\'ingresso: K, Mg, PO₄, Ca, glicemia, urea, creatinina, trigliceridi, bilancio idrico (se possibile) e peso. Ogni giorno nei primi 3 giorni: P, Mg, Na, K e funzione renale (nei primi 7 se il rischio di rialimentazione è elevato). Poi ogni settimana: azoto urinario, urea e creatinina, albumina, Mg, PO₄, Ca, trigliceridi, AST/ALT, peso, bilancio idrico (6.8).', ['protocollo']),
      R('prot', 'Con rischio di rialimentazione moderato o severo: fosfato ogni giorno almeno nei primi 3 giorni, o fino a normalizzazione e raggiungimento della NE target (6.3). Ogni mattina si rivedono P, Mg, K, Na, glicemia e funzione renale del giorno prima (6.10).', ['protocollo']),
      R('fonte', 'Berger 2019: fosfato entro 6–12 ore dall\'ammissione, poi ogni giorno nella prima settimana; si può scendere a due volte a settimana se il paziente è stabile, l\'obiettivo nutrizionale è stabile e non c\'è CRRT. Potassio ogni 6 ore nelle prime 24; sodio, cloro e magnesio ogni giorno. Con rischio di rialimentazione, fosfato e potassio due volte al giorno nelle prime 48 ore.', ['berger19']),
      R('app', 'L\'app tiene il fosfato quotidiano anche con l\'ultimo valore sotto 2,5 mg/dl (0,8 mmol/L) e dopo un rientro in fase acuta.', []),
    ]],
    ['Glicemia, lipidi e fegato', [
      R('fonte', 'Berger 2019: glicemia ogni 4–6 ore nelle prime 24 ore, poi almeno due volte al giorno; trigliceridi e AST/ALT due volte a settimana. Trigliceridi in aumento: rivedere subito l\'apporto, in particolare lipidi e propofol; oltre 5,6 mmol/L (circa 500 mg/dl) indagare.', ['berger19']),
      R('fonte', 'Glicemia > 10 mmol/L nonostante insulina adeguata e trigliceridi > 4,5 mmol/L (circa 400 mg/dl) sono segnali di intolleranza metabolica.', ['stoppe26']),
      R('adatt', 'Con propofol, NP o trigliceridi > 400 mg/dl l\'app porta i trigliceridi a ogni 3 giorni (e gli AST/ALT con la NP).', ['berger19']),
    ]],
    ['Azoto, peso e tolleranza', [
      R('fonte', 'Berger 2019: urea plasmatica tre volte a settimana; urea urinaria una volta a settimana se non c\'è insufficienza renale.', ['berger19']),
      R('prot', 'Ristagno gastrico ogni 6 ore (6.6). Con insufficienza renale acuta: attenzione all\'urea dopo ogni aumento delle proteine, al bilancio idrico e al sodio (6.12).', ['protocollo']),
      R('app', 'Con AKI o CRRT l\'app chiede urea e creatinina ogni giorno. Ripropone il bilancio azotato anche quando le proteine cambiano di almeno 0,2 g/kg rispetto all\'ultimo calcolato.', []),
    ]],
    ['Vitamine, oligoelementi e altri dosaggi', [
      R('prot', 'Dopo la 2ª settimana: 25-OH vitamina D, folati e vitamina B12 (6.8).', ['protocollo']),
      R('app', 'Vitamina D dal giorno 15, poi ogni settimana, in tutti i pazienti. Il punto 6.7 parla del giorno 21 nei pazienti a rischio: si segue la seconda settimana, come in reparto.', ['protocollo']),
      R('fonte', 'Rame, selenio e zinco in casi selezionati: ustioni, CRRT oltre 2 settimane.', ['berger19', 'espen23', 'deman25']),
      R('fonte', 'Berger 2019: ammoniemia se lo stato di coscienza peggiora senza spiegazione; prealbumina una volta a settimana insieme alla PCR (non richiesta dal protocollo, non inserita nell\'app).', ['berger19']),
    ]],
    ['Misure e traiettoria', [
      R('app', 'La proposta di fase usa solo marcatori di al massimo 2 giorni: per questo l\'app suggerisce PCR, urea e creatinina almeno ogni 2 giorni, anche quando il protocollo non li chiede.', []),
      R('app', 'Calorimetria, ecografia, IGF-1, ormoni ed emocromo con formula seguono le finestre del protocollo di misura (ricerca). IGF-1 e ormoni non guidano la prescrizione.', []),
    ]],
  ];

  // Differenze tra protocollo e letteratura: mostrate, non risolte
  NT.MON_DIFF = [
    'Trigliceridi e AST/ALT: ogni settimana nel protocollo, due volte a settimana in Berger 2019.',
    'Urea plasmatica: ogni settimana dopo i primi giorni nel protocollo, tre volte a settimana in Berger 2019.',
    'Fosfato e magnesio: settimanali dopo i primi giorni nel protocollo; in Berger 2019 il fosfato resta quotidiano per la prima settimana e il magnesio ogni giorno.',
  ];

  const ha = (d, k) => d[k] != null && d[k] !== '';
  // Ultima giornata (fino a n) in cui l'esame è completo: «gruppi» = per ognuno serve almeno un campo
  const ultima = (p, n, gruppi) => dayNums(p).filter(g => g <= n && gruppi.every(a => a.some(k => ha(p.days[g], k)))).pop();
  const ultimoVal = (p, n, k) => { const g = ultima(p, n, [[k]]); return g == null ? null : p.days[g][k]; };

  // Il peso viene ricopiato dalla giornata precedente: conta come nuova pesata solo il giorno in cui il valore cambia
  const ultimaPesata = (p, n) => { let ult, prec; for (const g of dayNums(p).filter(g => g <= n)) { const v = p.days[g].peso; if (ha(p.days[g], 'peso') && v !== prec) { ult = g; prec = v; } } return ult; };

  // Le voci con la frequenza di oggi: ogni = giorni tra un controllo e l'altro, da = prima giornata in cui serve
  function voci(p, n, d) {
    const rischio = refeeding(p).level !== 'basso', fin = rischio ? 7 : 3, inizio = n <= fin, dec = NT.decisione(p, n, d), c = derived(p, d);
    const pUlt = ultimoVal(p, n, 'p'), fosfBasso = pUlt != null && pUlt < STRETTA, rientro = !!dec.st.rientro;
    const sottoNE = rischio && c.pctRee != null && dec.obiettivo && c.pctRee < dec.obiettivo.pct[0];
    const crrt = d.crrt === 'Sì', renale = crrt || (!!d.aki && d.aki !== 'No'), np = d.via === 'NP' || d.via === 'NE + NP';
    const tgAlto = ultimoVal(p, n, 'tg') > 400, tgStretti = d.propofol > 0 || np || tgAlto;
    const inizioTxt = `primi ${fin} giorni${rischio ? ', rischio di rialimentazione ' + refeeding(p).level : ''}`;
    const v = (nome, gruppi, ogni, perche, extra) => ({ nome, gruppi, ogni, perche, da: 1, ...extra });

    const fosfPerche = inizio ? inizioTxt : fosfBasso ? `ultimo fosfato ${fmt(pUlt, 1)} mg/dl` : sottoNE ? 'rischio di rialimentazione e NE non ancora a obiettivo' : crrt ? 'CRRT in corso (Berger 2019)' : rientro ? 'rientro in fase acuta' : 'settimanale (6.8); Berger 2019: quotidiano la prima settimana';
    const lista = [
      v('Fosfato', [['p']], inizio || fosfBasso || sottoNE || crrt || rientro ? 1 : 7, fosfPerche),
      v('Magnesio', [['mg']], inizio || rientro ? 1 : 7, inizio ? inizioTxt : rientro ? 'rientro in fase acuta' : 'settimanale (6.8); Berger 2019: ogni giorno'),
      v('Potassio', [['k']], 1, 'revisione di ogni mattina (6.10)'),
      v('Sodio', [['na']], 1, 'revisione di ogni mattina (6.10)'),
      v('Calcio', [['ca']], 7, 'ingresso e poi settimanale (6.8)'),
      v('Urea e creatinina', [['creat'], ['urea_f', 'urea_i']], inizio || renale ? 1 : 7, renale ? 'AKI o CRRT' : inizio ? inizioTxt : 'settimanale (6.8); Berger 2019: urea tre volte a settimana'),
      v('Glicemia', [['glic_media', 'glic_max']], 1, 'ogni giorno (6.10); Berger 2019: almeno due volte al giorno'),
      v('Trigliceridi', [['tg']], tgStretti ? 3 : 7, tgStretti ? [d.propofol > 0 ? 'propofol' : '', np ? 'NP' : '', tgAlto ? 'ultimo valore > 400 mg/dl' : ''].filter(Boolean).join(', ') : 'settimanale (6.8); Berger 2019: due volte a settimana'),
      v('AST e ALT', [['ast'], ['alt']], np ? 3 : 7, np ? 'NP' : 'settimanale (6.8); Berger 2019: due volte a settimana'),
      v('Albumina', [['alb']], 7, 'settimanale (6.8); segue l\'infiammazione, non lo stato nutrizionale'),
      v('Azoto urinario (24 h)', [['uun', 'uun_tot', 'tun']], 7, crrt ? 'settimanale; in CRRT serve anche l\'urea nell\'effluente' : 'settimanale (6.8) e dopo un cambio di proteine'),
      v('Peso', [['peso']], 7, 'ingresso e poi settimanale (6.8); un peso identico al precedente non conta come nuova pesata'),
      v('Bilancio idrico', [['bilancio']], 7, 'ingresso e poi settimanale (6.8)'),
    ];
    if (d.via === 'SNG' || d.via === 'NE + NP') lista.push(v('Ristagno gastrico', [['grv']], 1, 'ogni 6 ore con NE gastrica (6.6)'));
    for (const [nome, k] of [['25-OH vitamina D', 'vitd'], ['Folati', 'folati'], ['Vitamina B12', 'b12']])
      lista.push(v(nome, [[k]], 7, 'dopo la 2ª settimana (6.8)', { da: 15 }));
    return { lista, rischio, crrt, renale, np, rientro };
  }

  // Stato di ogni voce alla giornata n
  NT.monStato = function (p, n, d) {
    const x = voci(p, n, d), out = { fare: [], ok: [], poi: [], app: [], ctx: x };
    for (const v of x.lista) {
      const g = v.nome === 'Peso' ? ultimaPesata(p, n) : ultima(p, n, v.gruppi);
      if (n < v.da) { out.poi.push({ ...v, ult: g }); continue; }
      let dovuto = g == null || n - g >= v.ogni, perche = v.perche;
      // bilancio azotato: anche dopo un cambio dell'apporto proteico
      if (v.nome.startsWith('Azoto') && !dovuto && g < n) {
        const a = derived(p, p.days[g]).protKg, b = derived(p, d).protKg;
        if (a != null && b != null && Math.abs(b - a) >= 0.2 - 1e-9) { dovuto = true; perche = `proteine cambiate (${fmt(a, 2)} → ${fmt(b, 2)} g/kg)`; }
      }
      (dovuto ? out.fare : out.ok).push({ ...v, ult: g, perche });
    }
    // utile alla proposta di fase (scelta dell'app): solo se il protocollo non lo chiede già oggi
    const gPcr = ultima(p, n, [['pcr']]);
    if (gPcr == null || n - gPcr >= 2) out.app.push({ nome: 'PCR', ult: gPcr });
    const gU = ultima(p, n, [['creat'], ['urea_f', 'urea_i']]);
    if ((gU == null || n - gU >= 2) && !out.fare.some(v => v.nome === 'Urea e creatinina')) out.app.push({ nome: 'Urea e creatinina', ult: gU });
    return out;
  };

  // Calorimetria ed ecografia dalle «prossime misure», più l'IGF-1 nelle finestre dell'ecografia e gli ormoni in quelle della calorimetria
  function strumentali(p, n) {
    const out = NT.prossime(p, n).filter(x => x.k === 'Calorimetria' || x.k === 'Ecografia muscolare').map(x => ({ nome: x.k, tone: x.tone, t: x.t }));
    const w = FIN_ECO.find(([, lo, hi]) => hi >= n && !dayNums(p).some(g => g >= lo && g <= hi && ha(p.days[g], 'igf1')));
    if (w) out.push({ nome: 'IGF-1', tone: w[1] - 1 <= n ? 'todo' : 'info', t: `${w[1] - 1 <= n ? 'da eseguire' : 'prossima finestra'}: giorni ${w[1]}–${w[2]} (protocollo di misura, non guida la prescrizione)` });
    const h = FIN_CAL.find(([, lo, hi]) => hi >= n && !dayNums(p).some(g => g >= lo && g <= hi && ['cortisolo', 'acth', 'ft3', 'ft4', 'tsh'].some(k => ha(p.days[g], k))));
    if (h) out.push({ nome: 'Ormoni ed emocromo con formula', tone: h[1] - 1 <= n ? 'todo' : 'info', t: `${h[1] - 1 <= n ? 'da eseguire' : 'prossima finestra'}: giorni ${h[1]}–${h[2]} (protocollo di misura, non guida la prescrizione)` });
    return out;
  }

  const SEGNO = { ok: '✓', todo: '!', info: 'i' };
  const ck = items => `<ul class="ck cols">${items.map(x => `<li class="${x.tone}"><span class="b">${SEGNO[x.tone]}</span><span><b>${esc(x.nome)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>`;
  const ogniTxt = g => g === 1 ? 'ogni giorno' : `ogni ${g} giorni`;
  const ultTxt = (g, n) => g == null ? 'mai inserito' : g === n ? 'inserito oggi' : 'ultimo al giorno ' + g;
  const riga = r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`;
  const refs = keys => `<p class="src">${[...new Set(keys)].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p>`;

  const fonti = () => `<div class="card"><details class="ins info"><summary>Protocollo e letteratura</summary>${NT.MON.map(([t, rr]) => `<p><b>${esc(t)}</b></p><ul class="rl">${rr.map(riga).join('')}</ul>`).join('')}`
    + `<p><b>Dove protocollo e letteratura non coincidono</b></p><ul class="rl">${NT.MON_DIFF.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${refs(NT.MON.flatMap(b => b[1].flatMap(r => r.src)))}</details>`
    + `<p class="hint">«Ultimo» indica l'ultima giornata in cui il valore è stato inserito nell'app: un esame fatto e non inserito risulta mancante. Le scadenze sono un promemoria, le richieste le decide il medico. <a href="#/regole">Tutte le regole e le fonti</a>.</p></div>`;

  /* ---------- Pagina ---------- */
  NT.dosare = function (p) {
    const ns = dayNums(p);
    if (!ns.length) return `<div class="card">${NT.qh('flask', 'All\'ingresso', 'Da richiedere subito')}<p>Potassio, magnesio, fosfato, calcio, glicemia, urea, creatinina, trigliceridi, bilancio idrico (se possibile) e peso (protocollo 6.8).</p>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button></div>` + fonti();
    const n = ns[ns.length - 1], d = p.days[n], s = NT.monStato(p, n, d), x = s.ctx;
    const chips = [x.rischio ? ['warn', 'rischio di rialimentazione'] : ['ok', 'rialimentazione: rischio basso'], x.crrt ? ['warn', 'CRRT'] : x.renale ? ['warn', 'AKI'] : null,
      x.np ? ['warn', 'NP'] : null, d.propofol > 0 ? ['info', 'propofol'] : null, x.rientro ? ['bad', 'rientro in fase acuta'] : null].filter(Boolean);
    const fare = s.fare.map(v => ({ nome: v.nome, tone: 'todo', t: `${ogniTxt(v.ogni)} · ${ultTxt(v.ult, n)} · ${v.perche}` }));
    const ok = s.ok.map(v => ({ nome: v.nome, tone: 'ok', t: `${ultTxt(v.ult, n)}, prossimo al giorno ${v.ult + v.ogni}` }));
    const app = s.app.map(v => ({ nome: v.nome, tone: 'info', t: `${ultTxt(v.ult, n)}: serve un valore di al massimo 2 giorni` }));
    const crrtGg = ns.filter(g => p.days[g].crrt === 'Sì').length;
    const poi = s.poi.map(v => ({ nome: v.nome, tone: 'info', t: `dal giorno ${v.da}` }));
    const oligo = { nome: 'Rame, selenio, zinco', tone: 'info', t: crrtGg > 14 ? `CRRT da ${crrtGg} giorni: considera di misurarli` : 'solo con ustioni o CRRT oltre 2 settimane' };
    poi.push(...(crrtGg > 14 ? [] : [oligo]), { nome: 'Ammoniemia', tone: 'info', t: 'solo se la coscienza peggiora senza spiegazione o la funzione epatica è alterata' });
    const card = (icona, eb, titolo, corpo) => `<div class="card">${NT.qh(icona, eb, titolo)}${corpo}</div>`;
    return card('flask', 'Cosa dosare · giornata ' + n, fare.length ? `Da fare (${fare.length})` : 'Nulla in scadenza',
        `<div class="gate-top">${chips.map(c => `<span class="chip ${c[0]}">${esc(c[1])}</span>`).join('')}</div>`
        + (fare.length ? ck(crrtGg > 14 ? fare.concat(oligo) : fare) : '<p class="dx">Gli esami del protocollo risultano aggiornati.</p>' + (crrtGg > 14 ? ck([oligo]) : ''))
        + `<a class="btn full" href="#/p/${p.id}/q/${n}">${ic('clipboard', 18)} Inserisci i valori della giornata ${n}</a>`)
      + (app.length ? card('trend', 'Scelta dell\'app', 'Utile per proporre la fase', ck(app)) : '')
      + card('activity', 'Misure strumentali', 'Calorimetria, ecografia, IGF-1, ormoni', strumentali(p, n).length ? ck(strumentali(p, n)) : '<p class="dx">Nessuna misura in programma.</p>')
      + card('check', 'A posto e più avanti', 'Prossime scadenze', (ok.length ? ck(ok) : '') + `<details class="ins info"><summary>Più avanti o solo in certi casi</summary>${ck(poi)}</details>`)
      + fonti();
  };

  // Sezione per la scheda delle regole (usata da assets/regole.js)
  NT.monSezione = () => ({ id: 'dosare', titolo: 'Cosa dosare e quando', intro: 'Le scadenze della pagina «Cosa dosare e quando»: protocollo di reparto, con la letteratura dove chiede di più.',
    blocchi: NT.MON, extra: 'Differenze tra protocollo e letteratura: ' + NT.MON_DIFF.join(' · ') });
})();
