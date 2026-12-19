/* Pagina «Calorimetria»: quale REE usa oggi l'app e quanto fidarsene, quando conviene rimisurare, andamento delle misure con ciò che è cambiato tra l'una e l'altra.
   Il calcolo del REE resta in index.html (derived, reeMethods) e in assets/traj.js (reeRiportato): qui si legge e si disegna.
   Le soglie di qualità e di «rimisura» qui sotto servono solo agli avvisi: non cambiano il REE usato né la decisione. Una misura da ripetere è segnalata anche fuori da questa pagina. */
(function () {
  'use strict';
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });
  const DSOFA = 2, DTEMP = 1;   // variazioni dopo l'ultima misura che fanno proporre di rimisurare (scelte dell'app)

  // Regole con l'etichetta della fonte: compaiono qui e nella scheda «Regole e letteratura»
  NT.CAL = [
    ['Quando misurare', [
      R('fonte', 'ESPEN 2023: nel paziente ventilato il dispendio va determinato con la calorimetria indiretta; se non c\'è, con la VCO₂ del ventilatore o la VO₂ da catetere polmonare, e solo dopo con le equazioni predittive.', ['espen23']),
      R('fonte', 'Calorimetria al giorno 3, poi 5–6, poi a ogni cambiamento rilevante: sepsi, intervento, svezzamento, terapia sostitutiva renale, variazione dei sedativi.', ['corso26ree']),
      R('fonte', 'Nel neurocritico una variazione di gravità (SOFA) è un segnale per rimisurare.', ['schmidbauer26']),
      R('mis', 'Calendario del protocollo di misura (ricerca): giorni 3–4, 6–8, 9–11, 13–15.', ['manuale']),
      R('app', 'L\'app propone di rimisurare con: evento acuto, cambio di fase, SOFA cambiato di almeno 2 punti, temperatura di almeno 1 °C, stato di coscienza diverso, CRRT avviata o sospesa, misura più vecchia della validità impostata nei Parametri.'),
    ]],
    ['Quando fidarsi di una misura', [
      R('mis', 'Nessun cambio di FiO₂, PEEP o modalità e nessuna manovra stimolante nei 30 minuti precedenti; niente misura con PIC non controllata (indicativamente 20–22 mmHg) o con perdite d\'aria; RQ atteso 0,7–1,1.', ['manuale']),
      R('fonte', 'Con FiO₂ > 0,7 e PEEP > 12 cmH₂O le misure di VO₂ e VCO₂ non sono affidabili.', ['dewaele22']),
      R('fonte', 'Achamrah 2021: FiO₂ ≤ 70% e PEEP ≤ 10 cmH₂O; nessuna variazione di ventilatore, temperatura, vasoattivi o sedativi (oltre il 20%) nell\'ora precedente; VO₂ e VCO₂ che variano meno del 10%; RQ tra 0,67 e 1.', ['achamrah21']),
      R('app', 'Colore della misura: rosso se non rispetta il protocollo di misura (da ripetere); giallo con FiO₂ > 70% o PEEP > 10 cmH₂O (limiti più stretti di Achamrah 2021); verde se condizioni pre-misura e steady state sono registrati come rispettati.'),
      R('app', 'Una misura in rosso resta il riferimento: l\'app la segnala «da ripetere» accanto al valore, nel Cruscotto e tra le misure da fare.'),
    ]],
    ['Come usare il valore', [
      R('fonte', 'ESPEN 2023: fino al 70% del dispendio misurato nella fase acuta precoce, 80–100% dopo il giorno 3.', ['espen23']),
      R('fonte', 'Meta-analisi di 8 RCT (991 pazienti): guidare l\'energia con la calorimetria riduce la mortalità a breve termine (RR 0,77; IC 95% 0,60–0,98), senza differenze su ventilazione e degenza.', ['duan21']),
      R('fonte', 'La sola VCO₂ (× 8,19) ha sovrastimato la calorimetria in media di 511 kcal/die (31 pazienti, 414 misure).', ['dream20']),
      R('fonte', 'Oosterveld 2026 (433 pazienti con degenza di almeno 10 giorni): REE mediano 25 kcal/kg/die (21,6–29,1), andamento bifasico con picco intorno al giorno 10. Le tre traiettorie (ipo-, normo- e ipermetabolica) sono esplorative: l\'app non classifica il paziente.', ['oosterveld26']),
    ]],
    ['Che cosa sposta il dispendio nel neurocritico', [
      R('fonte', 'Trauma cranico grave in fase acuta: aumento fino al 200% del basale; iperattività simpatica parossistica: picchi fino a tre volte il normale.', ['arabi26']),
      R('fonte', 'Coma con curarizzazione o barbiturici: REE misurato tipicamente al 100–125% del predetto; controllo della temperatura a 33–35 °C: circa −20%.', ['arabi26']),
    ]],
  ];

  // Indicazioni che non coincidono: mostrate, non risolte
  NT.CAL_DIFF = [
    'PEEP: limite di 12 cmH₂O (con FiO₂ > 70%) nel protocollo di misura, di 10 in Achamrah 2021.',
    'Stabilità prima della misura: 30 minuti nel protocollo di misura, un\'ora in Achamrah 2021.',
    'RQ atteso: 0,7–1,1 nel protocollo di misura, 0,67–1 in Achamrah 2021.',
    'Calendario: finestre fisse (giorni 3, 7, 10, 14) nel protocollo di misura; giorno 3, poi 5–6 e poi a ogni cambiamento nel corso.',
  ];

  // Qualità di una misura: tono 'bad' (da ripetere), 'warn' (cautela), 'ok', 'mute' (condizioni non registrate)
  NT.calQualita = function (d) {
    const no = [], forse = [];
    if (d.cal_pre === 'No') no.push('condizioni pre-misura non rispettate');
    if (d.cal_fio2 > 70 && d.cal_peep > 12) no.push('FiO₂ > 70% con PEEP > 12 cmH₂O');
    else {
      if (d.cal_fio2 > 70) forse.push('FiO₂ oltre 70%');
      if (d.cal_peep > 10) forse.push('PEEP oltre 10 cmH₂O');
    }
    const rq = pos(d.vo2) && pos(d.vco2) ? d.vco2 / d.vo2 : null;
    if (rq != null && (rq < 0.7 || rq > 1.1)) no.push(`RQ ${fmt(rq, 2)} fuori da 0,7–1,1`);
    if (d.cal_pic >= 20) no.push('PIC di 20 mmHg o più');
    if (d.cal_steady === 'No') no.push('steady state non raggiunto');
    const registrate = d.cal_pre === 'Sì' && d.cal_steady === 'Sì';
    return { tono: no.length ? 'bad' : forse.length ? 'warn' : registrate ? 'ok' : 'mute', note: no.concat(forse) };
  };
  const QTXT = { ok: 'condizioni rispettate', warn: 'cautela', bad: 'da ripetere', mute: 'condizioni non registrate' };

  // Giornate con una misura (calorimetria, oppure VO₂ e VCO₂ insieme)
  const misurate = p => dayNums(p).filter(g => NT.isIC(p.days[g])).map(g => {
    const d = p.days[g], c = derived(p, d);
    return { g, d, c, ree: pos(d.ree_ic) ? d.ree_ic : c.refKcal, q: NT.calQualita(d) };
  });

  // Perché il dispendio potrebbe essere cambiato dopo l'ultima misura (fino alla giornata n)
  NT.calMotivi = function (p, n) {
    const ns = dayNums(p).filter(g => g <= n), g = ns.filter(x => NT.isIC(p.days[x])).pop();
    if (g == null) return [];
    const a = p.days[g], dopo = ns.filter(x => x > g), out = [];
    const ult = k => { const x = dopo.filter(y => p.days[y][k] != null && p.days[y][k] !== '').pop(); return x == null ? null : p.days[x][k]; };
    const evs = dopo.filter(x => NT.eventiDi(p.days[x]).length);
    if (evs.length) out.push(`evento acuto al giorno ${evs.join(', ')}`);
    const tr = NT.traiettoria(p), fa = tr.find(x => x.n === g), fo = tr.filter(x => x.n <= n).pop();
    if (fa && fo && fa.fase >= 0 && fo.fase >= 0 && fa.fase !== fo.fase) out.push(`fase cambiata (${NT.FASI[fa.fase]} → ${NT.FASI[fo.fase]})`);
    const sofa = ult('sofa'), temp = ult('temp'), cosc = ult('cosc'), crrt = ult('crrt');
    if (a.sofa != null && sofa != null && Math.abs(sofa - a.sofa) >= DSOFA) out.push(`SOFA ${a.sofa} → ${sofa}`);
    if (pos(a.temp) && pos(temp) && Math.abs(temp - a.temp) >= DTEMP - 1e-9) out.push(`temperatura ${fmt(a.temp, 1)} → ${fmt(temp, 1)} °C`);
    if (a.cosc && cosc && cosc !== a.cosc) out.push(`coscienza: ${a.cosc.toLowerCase()} → ${cosc.toLowerCase()}`);
    if (crrt && (crrt === 'Sì') !== (a.crrt === 'Sì')) out.push(crrt === 'Sì' ? 'CRRT avviata' : 'CRRT sospesa');
    if (n - g > S('ree_validita')) out.push(`misura di ${n - g} giorni fa (validità impostata: ${S('ree_validita')})`);
    return out;
  };

  // Ultima misura fino alla giornata n, se va ripetuta (resta comunque il riferimento)
  NT.calDaRipetere = function (p, n) {
    const g = dayNums(p).filter(x => x <= n && NT.isIC(p.days[x])).pop();
    if (g == null) return null;
    const q = NT.calQualita(p.days[g]);
    return q.tono === 'bad' ? { g, note: q.note } : null;
  };

  const card = (icona, eb, titolo, corpo, cls) => `<div class="card${cls ? ' ' + cls : ''}">${NT.qh(icona, eb, titolo)}${corpo}</div>`;
  const segno = v => v > 0 ? '+' : '';

  /* ---------- Il riferimento di oggi ---------- */
  function oggi(p, n, d, m) {
    const c = derived(p, d), dec = NT.decisione(p, n, d), o = dec.obiettivo, motivi = NT.calMotivi(p, n), ultima = m[m.length - 1];
    const gRif = NT.isIC(d) ? n : c.refRip ? c.refRip.g : null, rif = m.find(x => x.g === gRif), rip = NT.calDaRipetere(p, n);
    const stato = NT.isIC(d) ? ['ok', 'misurato oggi'] : c.refRip ? ['info', `misura del giorno ${c.refRip.g}`]
      : ultima ? ['warn', `la misura del giorno ${ultima.g} non è usata`] : ['warn', 'mai misurato'];
    const ampio = o.pct[0] !== o.pct[1];
    const tiles = `<div class="tiles">`
      + NT.tileF('REE di riferimento', (c.refMeasured ? '' : '~') + fmt(c.refKcal), `kcal/die · ${fmt(c.refKcal / c.cw, 1)} kcal/kg · ${esc(c.refLabel)}`, c.refMeasured && !motivi.length && !rip ? 'ok' : 'warn', m.map(x => [x.g, x.ree]))
      + NT.tileF('Obiettivo di oggi', fmt(o.lo) + (ampio ? '–' + fmt(o.hi) : ''), `kcal/die · ${o.pct[0]}${ampio ? '–' + o.pct[1] : ''}% · fase ${NT.FASI[dec.fase] ? NT.FASI[dec.fase].toLowerCase() : 'non determinata'}${dec.st.rientro ? ' (rientro)' : ''}`, 'info', [])
      + `</div>`;
    const fin = FIN_CAL.find(([, lo, hi]) => hi >= n && !m.some(x => x.g >= lo && x.g <= hi));
    const finTxt = !fin ? 'Le finestre del calendario sono completate o superate.'
      : n >= fin[1] ? `Finestra ${fin[0]} aperta (giorni ${fin[1]}–${fin[2]}): misura da eseguire.` : `Prossima finestra del calendario: ${fin[0]}, giorni ${fin[1]}–${fin[2]}.`;
    const chips = [stato, motivi.length ? ['warn', 'conviene rimisurare'] : null, rip ? ['bad', 'misura da ripetere'] : rif ? [rif.q.tono, { ok: 'condizioni rispettate', warn: 'misura con cautela', mute: 'condizioni non registrate' }[rif.q.tono]] : null].filter(Boolean);
    const corpo = `<div class="gate-top">${chips.map(x => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join('')}</div>`
      + (motivi.length ? `<p class="dx"><b>Dopo l'ultima misura:</b> ${esc(motivi.join('; '))}.</p>` : '')
      + (rip ? `<p class="dx"><b>La misura del giorno ${rip.g} va ripetuta:</b> ${esc(rip.note.join('; '))}.${gRif === rip.g ? ' Resta il riferimento finché non la ripeti.' : ''}</p>`
        : rif && rif.q.note.length ? `<p class="dx"><b>La misura in uso è da leggere con cautela:</b> ${esc(rif.q.note.join('; '))}.</p>` : '')
      + `<p class="dx">${finTxt}${c.kcalTot != null ? ` Erogato alla giornata ${n}: ${fmt(c.kcalTot)} kcal (${fmt(c.pctRee)}% del riferimento).` : ''}</p>`
      + `<a class="btn full" href="#/p/${p.id}/d/${n}">${ic('clipboard', 18)} Registra la misura della giornata ${n}</a>`;
    return tiles + card('activity', 'Giornata ' + n, 'Quanto fidarsi del riferimento', corpo);
  }

  /* ---------- Andamento ---------- */
  function andamento(p, m) {
    const ns = dayNums(p);
    const stime = ns.filter(g => !NT.isIC(p.days[g])).map(g => { const r = derived(p, p.days[g]).ree.find(x => x.v > 0); return r && [g, r.v]; }).filter(Boolean);
    const series = [
      { n: 'REE misurato', cls: 's1', pts: m.map(x => [x.g, x.ree]) },
      { n: 'Stima 25 kcal/kg', cls: 's2', dash: true, pts: ns.map(g => [g, 25 * derived(p, p.days[g]).cw]) },
      { n: 'Stime da ventilatore o Fick', cls: 's3', dash: true, pts: stime },
    ].filter(s => s.pts.length);
    const ev = ns.filter(g => NT.eventiDi(p.days[g]).length).map(g => `giorno ${g} (${NT.eventiDi(p.days[g]).map(NT.evNome).join(', ').toLowerCase()})`);
    const u = m[m.length - 1], pred = u ? 25 * u.c.cw : null;
    return card('trend', 'Andamento', 'Traiettoria del dispendio',
      lineChart({ title: 'REE nel tempo', unit: 'kcal/die', dec: 0, series })
      + (u ? `<p class="hint">Al giorno ${u.g} il REE misurato differiva dalla stima 25 kcal/kg di ${segno(u.ree - pred)}${fmt(u.ree - pred)} kcal (${segno(u.ree - pred)}${fmt((u.ree - pred) / pred * 100)}%).</p>` : '')
      + (ev.length ? `<p class="hint">Eventi acuti: ${esc(ev.join('; '))}.</p>` : ''), 'chart');
  }

  /* ---------- Le misure, una per una, con ciò che è cambiato ---------- */
  const VAR = [
    ['Temperatura max', d => pos(d.temp) ? fmt(d.temp, 1) + ' °C' : null], ['Noradrenalina', d => d.nora != null ? fmt(d.nora, 2) : null], ['SOFA', d => d.sofa != null ? fmt(d.sofa) : null],
    ['Coscienza', d => d.cosc || null], ['CRRT', d => d.crrt || null], ['Energia erogata', (d, c) => c.kcalTot != null ? fmt(c.kcalTot) + ' kcal' : null], ['Peso', d => d.peso != null ? fmt(d.peso, 1) + ' kg' : null],
  ];
  function voce(p, x, prima) {
    let h = `<li><a href="#/p/${p.id}/d/${x.g}"><b>Giorno ${x.g}: ${fmt(x.ree)} kcal/die</b></a> · ${fmt(x.ree / x.c.cw, 1)} kcal/kg${x.c.rqMis != null ? ' · RQ ' + fmt(x.c.rqMis, 2) : ''} <span class="chip ${x.q.tono}">${QTXT[x.q.tono]}</span>`
      + (x.q.note.length ? `<span class="rsrc">${esc(x.q.note.join('; '))}</span>` : '');
    if (!prima) return h + '</li>';
    const dk = x.ree - prima.ree, pc = dk / prima.ree * 100, verso = Math.abs(pc) <= S('trend_pct') ? 'stabile' : pc > 0 ? 'in aumento' : 'in calo';
    const righe = VAR.map(([nome, f]) => [nome, f(prima.d, prima.c), f(x.d, x.c)]).filter(([, a, b]) => (a || b) && a !== b);
    const ev = dayNums(p).filter(g => g > prima.g && g <= x.g && NT.eventiDi(p.days[g]).length);
    h += `<p class="dx">${segno(dk)}${fmt(dk)} kcal (${segno(dk)}${fmt(pc)}%) rispetto al giorno ${prima.g}: <b>${verso}</b>.${ev.length ? ` In mezzo: evento acuto al giorno ${ev.join(', ')}.` : ''}</p>`;
    if (righe.length) h += `<div class="scroll"><table><thead><tr><th>Cambiato</th><th>g.${prima.g}</th><th>g.${x.g}</th></tr></thead><tbody>${righe.map(([nome, a, b]) => `<tr><td>${nome}</td><td style="white-space:normal">${esc(a || '–')}</td><td style="white-space:normal">${esc(b || '–')}</td></tr>`).join('')}</tbody></table></div>`;
    return h + '</li>';
  }
  const elenco = (p, m) => card('clipboard', 'Misure', `Una per una (${m.length})`,
    `<ul class="rl">${m.map((x, i) => voce(p, x, m[i - 1])).reverse().join('')}</ul>`
    + `<p class="hint">Le differenze tra due misure mostrano cosa è cambiato intorno, non dimostrano la causa. «Stabile» = variazione entro il ${S('trend_pct')}% (scelta dell'app, modificabile nei Parametri).</p>`);

  /* ---------- Senza calorimetro: le alternative con i dati dell'ultima giornata ---------- */
  const NOTE = { 'Calorimetria indiretta': 'riferimento', 'Weir (VO₂ + VCO₂)': 'scambi gassosi misurati o VO₂ da Fick', 'VO₂ × 7': 'protocollo di reparto', 'VCO₂ × 8,19': 'protocollo di reparto; tende a sovrastimare',
    'Fick (VO₂ × 7)': 'dall\'emodinamica, senza VCO₂ né RQ', 'Stima guidata (Vt, FR, EtCO₂)': 'calcolo dell\'app, poco affidabile' };
  function alternative(p, n, d) {
    const c = derived(p, d);
    const righe = c.ree.map(r => ({ nome: r.m, ok: r.v > 0, t: (r.v > 0 ? `${fmt(r.v)} kcal/die` : 'manca: ' + r.miss.join(', ')) + ' · ' + (NOTE[r.m] || '') }))
      .concat({ nome: 'Stima 25 kcal/kg', ok: true, t: `${fmt(25 * c.cw)} kcal/die · equazione predittiva` });
    return `<div class="card"><details class="ins info"><summary>Le alternative con i dati della giornata ${n}</summary><ul class="ck cols">${righe.map(x => `<li class="${x.ok ? 'ok' : 'nd'}"><span class="b">${x.ok ? '✓' : '–'}</span><span><b>${esc(x.nome)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>
      <p class="hint">In ordine di preferenza: l'app usa la prima disponibile. Se oggi non c'è nulla di misurato, usa l'ultima calorimetria ancora valida.</p></details></div>`;
  }

  const riga = r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`;
  const fonti = () => `<div class="card"><details class="ins info"><summary>Regole e fonti</summary>${NT.CAL.map(([t, rr]) => `<p><b>${esc(t)}</b></p><ul class="rl">${rr.map(riga).join('')}</ul>`).join('')}`
    + `<p><b>Dove le indicazioni non coincidono</b></p><ul class="rl">${NT.CAL_DIFF.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
    + `<p class="src">${[...new Set(NT.CAL.flatMap(b => b[1].flatMap(r => r.src)))].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details></div>`;

  /* ---------- Pagina ---------- */
  NT.calorimetria = function (p) {
    const ns = dayNums(p), coda = NT.foglioCal() + NT.misure(p).procCal;
    if (!ns.length) return card('activity', 'Calorimetria', 'La prima misura al giorno 3', `<p>Il calendario del protocollo di misura parte dal giorno 3 (finestra 3–4).</p>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button>`) + fonti() + coda;
    const n = ns[ns.length - 1], d = p.days[n], m = misurate(p);
    const scambi = ns.some(g => pos(p.days[g].vo2) || pos(p.days[g].vco2));
    return oggi(p, n, d, m) + andamento(p, m) + (m.length ? elenco(p, m) : '') + NT.misure(p).cal
      + (scambi ? `<div class="cgrid">${chartCards(p, ['Spesa energetica'])}</div>` : '') + alternative(p, n, d) + fonti() + coda;
  };

  // Sezione per la scheda delle regole (usata da assets/regole.js)
  NT.calSezione = () => ({ id: 'calorimetria', titolo: 'Calorimetria', intro: 'Le regole della pagina «Calorimetria»: quando misurare, quando fidarsi e come usare il valore.',
    blocchi: NT.CAL, extra: 'Dove le indicazioni non coincidono: ' + NT.CAL_DIFF.join(' · ') });
})();
