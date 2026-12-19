/* Pagina «Nutrizione fornita»: quanto arriva davvero al paziente, giorno per giorno, rispetto al fabbisogno (REE), al prescritto e all'obiettivo della sua fase.
   Mostra energia (con la quota non nutrizionale di propofol, glucosio e citrato), proteine, via, sospensioni, tolleranza gastrointestinale, deficit cumulativo
   e un riepilogo per fase. Sono letture descrittive: nessuna soglia di deficit cumulativo è validata per cambiare la dose. */
(function () {
  'use strict';
  const NT = window.NT;
  const viaCod = v => ({ Digiuno: '–', PO: 'O', NP: 'P', 'NE + NP': 'E+P' }[v] || (v ? 'E' : ''));   // E = enterale (sonda, PEG), P = parenterale, O = per os
  const motivoNome = k => (MOTIVI_SOSP.find(m => m[0] === k) || [k, k])[1];
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ---------- Dati della pagina ---------- */
  // Una riga per giornata: dati, calcoli, fase del giorno e obiettivo energetico di quella fase
  NT.nutrStat = function (p) {
    const tr = NT.traiettoria(p), T = targets(p);
    const R = dayNums(p).map((g, i) => {
      const d = p.days[g], c = derived(p, d), t = tr[i], pct = t && t.fase >= 0 ? NT.pctFase(t.fase, t.rientro) : null;
      return { g, d, c, t, pct, lo: pct ? c.refKcal * pct[0] / 100 : null, hi: pct ? c.refKcal * pct[1] / 100 : null,
        presc: pos(d.kcal_presc) && d.kcal != null ? d.kcal / d.kcal_presc * 100 : null, prescP: pos(d.prot_presc) && d.prot != null ? d.prot / d.prot_presc * 100 : null };
    });
    // deficit cumulativo: somma delle differenze giorno per giorno; i giorni senza energia inserita non contano
    let sE = 0, sF = 0, sP = 0; const cumE = [], cumF = [], cumP = [];
    for (const r of R) {
      if (r.c.kcalTot != null) { sE += r.c.kcalTot - r.c.refKcal; cumE.push([r.g, Math.round(sE)]); if (r.lo != null) { sF += r.c.kcalTot - r.lo; cumF.push([r.g, Math.round(sF)]); } }
      if (T && r.d.prot != null) { sP += r.d.prot - T.prot[0] * r.c.cw; cumP.push([r.g, Math.round(sP)]); }
    }
    let bassi = 0; for (let i = R.length - 1; i >= 0; i--) { const v = R[i].c.pctRee; if (v != null && v < 50) bassi++; else break; }   // giorni consecutivi sotto il 50% del REE
    const u3 = R.slice(-3), uP = u3.filter(r => r.presc != null), uPp = u3.filter(r => r.prescP != null);
    const sosp = u3.filter(r => pos(r.d.sosp_h)), motivi = {};
    for (const r of sosp) for (const m of String(r.d.sosp_m || '').split(',').filter(Boolean)) motivi[m] = (motivi[m] || 0) + 1;
    const avvio = R.find(r => pos(r.d.kcal));
    return { R, T, cumE, cumF, cumP, sE, sF, sP, bassi, avvio: avvio ? avvio.g : null, tp: R.length ? NT.targetProt(p, R[R.length - 1].g, R[R.length - 1].d) : null, rampa: R.length ? NT.rampa(p, R[R.length - 1].g, R[R.length - 1].c) : null,
      rP: uP.length ? sum(uP.map(r => r.d.kcal)) / sum(uP.map(r => r.d.kcal_presc)) * 100 : null, nP: uP.length,
      rPp: uPp.length ? sum(uPp.map(r => r.d.prot)) / sum(uPp.map(r => r.d.prot_presc)) * 100 : null,
      sospH: sosp.length ? sum(sosp.map(r => r.d.sosp_h)) : null, motivi };
  };

  /* ---------- Grafico: energia e proteine erogate, con REE, prescritto, obiettivo di fase e righe di contesto ---------- */
  NT.nutrSvg = function (p, sel) {
    const st = NT.nutrStat(p), R = st.R, T = st.T; if (!R.length) return '';
    const W = 360, ml = 38, mr = 8, x0 = R[0].g, x1 = Math.max(R[R.length - 1].g, x0 + 6), cw = (W - ml - mr) / (x1 - x0 + 1), X = g => ml + (g - x0) * cw + cw / 2, bw = Math.min(cw * 0.66, 17);
    const pA = { y: 18, h: 104 }, pB = { y: 150, h: 54 }, r0 = 218, rowH = 13, rows = 4, yEnd = r0 + rowH * rows, H = yEnd + 22;
    const scale = (vals, mn, ph) => { const t = niceTicks(0, Math.max(mn, ...vals), 3), top = t[t.length - 1]; return { t, Y: v => ph.y + ph.h - v / top * ph.h }; };
    const A = scale(R.flatMap(r => [r.c.kcalTot, r.c.refKcal, r.d.kcal_presc, r.hi]).filter(v => v != null && isFinite(v)), 500, pA);
    const B = scale(R.flatMap(r => [r.c.protKg, pos(r.d.prot_presc) ? r.d.prot_presc / r.c.cw : null]).concat(T ? [T.prot[1]] : []).filter(v => v != null && isFinite(v)), 1.5, pB);
    let g = '<defs><pattern id="nuh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" style="fill:var(--card)"/><line x1="0" y1="0" x2="0" y2="4" style="stroke:var(--c1);stroke-width:1.5"/></pattern></defs>';
    for (const r of R) if (r.t && r.t.fase >= 0) g += `<rect class="pb${r.t.fase}" x="${X(r.g) - cw / 2}" y="${pA.y}" width="${cw}" height="${yEnd - pA.y}"/>`;
    for (const [sc, fm] of [[A, v => fmt(v)], [B, v => fmt(v, 1)]]) g += sc.t.map(v => `<line class="gl" x1="${ml}" x2="${W - mr}" y1="${sc.Y(v)}" y2="${sc.Y(v)}"/><text x="${ml - 4}" y="${sc.Y(v) + 3}" text-anchor="end">${fm(v)}</text>`).join('');
    g += `<text class="tl" x="${ml}" y="${pA.y - 6}">energia kcal/die</text><text class="tl" x="${ml}" y="${pB.y - 6}">proteine g/kg</text>`;
    if (T) g += `<rect class="bd" x="${ml}" y="${B.Y(T.prot[1])}" width="${W - ml - mr}" height="${Math.max(2, B.Y(T.prot[0]) - B.Y(T.prot[1]))}"/>`;
    // obiettivo di fase (fascia verde) e REE di riferimento (continuo se misurato, tratteggiato se stimato)
    R.forEach((r, i) => {
      const xa = X(r.g) - cw / 2, xb = X(r.g) + cw / 2;
      if (r.lo != null) { const yh = A.Y(r.hi), hh = Math.max(3.5, A.Y(r.lo) - yh); g += `<rect class="gb" x="${xa}" y="${yh - (hh - (A.Y(r.lo) - yh)) / 2}" width="${cw}" height="${hh}"/>`; }
      const prev = R[i - 1];
      if (prev && prev.g === r.g - 1 && prev.c.refKcal !== r.c.refKcal) g += `<line class="reec" x1="${xa}" x2="${xa}" y1="${A.Y(prev.c.refKcal)}" y2="${A.Y(r.c.refKcal)}"/>`;
      g += `<line class="${r.c.refMeasured ? 'reeM' : 'reeE'}" x1="${xa}" x2="${xb}" y1="${A.Y(r.c.refKcal)}" y2="${A.Y(r.c.refKcal)}"/>`;
    });
    // barre: nutrizione (piena) + energia non nutrizionale (a righe); prescritto come tacca
    for (const r of R) {
      const { c, d } = r, xx = X(r.g) - bw / 2;
      if (c.kcalTot != null) {
        const nut = d.kcal || 0;
        if (nut > 0) g += `<rect class="b1" x="${xx}" y="${A.Y(nut)}" width="${bw}" height="${A.Y(0) - A.Y(nut)}" rx="1.5"/>`;
        if (c.kcalNonNutr > 0) g += `<rect class="b1n" x="${xx}" y="${A.Y(c.kcalTot)}" width="${bw}" height="${A.Y(nut) - A.Y(c.kcalTot)}"/>`;
      }
      if (pos(d.kcal_presc)) g += `<line class="pre" x1="${xx - 2.5}" x2="${xx + bw + 2.5}" y1="${A.Y(d.kcal_presc)}" y2="${A.Y(d.kcal_presc)}"/>`;
      if (c.protKg != null) g += `<rect class="b3" x="${xx}" y="${B.Y(c.protKg)}" width="${bw}" height="${B.Y(0) - B.Y(c.protKg)}" rx="1.5"/>`;
      if (pos(d.prot_presc)) g += `<line class="pre" x1="${xx - 2.5}" x2="${xx + bw + 2.5}" y1="${B.Y(d.prot_presc / c.cw)}" y2="${B.Y(d.prot_presc / c.cw)}"/>`;
    }
    for (const r of R) if (r.t && r.t.ev.length) g += `<line class="evl" x1="${X(r.g)}" x2="${X(r.g)}" y1="${pA.y}" y2="${yEnd}"/>`;
    // righe di contesto: via, sospensione, intolleranza gastrointestinale, eventi
    const yr = i => r0 + rowH * i + rowH / 2;
    [['Via', 0], ['Stop h', 1], ['GI', 2], ['Eventi', 3]].forEach(([l, i]) => g += `<text class="tl" x="${ml - 4}" y="${yr(i) + 3}" text-anchor="end">${l}</text>`);
    for (const r of R) {
      const { d } = r, cod = viaCod(d.via);
      if (cod) g += `<rect class="rc" x="${X(r.g) - cw / 2 + .6}" y="${yr(0) - 5}" width="${Math.max(1, cw - 1.2)}" height="10" rx="2.5"/><text class="rt" x="${X(r.g)}" y="${yr(0) + 2.6}" text-anchor="middle">${cod}</text>`;
      if (pos(d.sosp_h)) { const h = Math.max(2, Math.min(d.sosp_h, 24) / 24 * (rowH - 3)); g += `<rect class="sp" x="${X(r.g) - bw / 2}" y="${yr(1) + (rowH - 3) / 2 - h}" width="${bw}" height="${h}" rx="1"><title>Sospesa ${d.sosp_h} h</title></rect>`; }
      if (NT.giInt(d)) g += `<circle class="gi1" cx="${X(r.g)}" cy="${yr(2)}" r="4"/>`;
      else if (d.grv != null || d.vomito != null || d.diarrea != null) g += `<circle class="gi0" cx="${X(r.g)}" cy="${yr(2)}" r="2.2"/>`;
      if (r.t && r.t.ev.length) g += `<circle class="evg" cx="${X(r.g)}" cy="${yr(3)}" r="4.6"/><text x="${X(r.g)}" y="${yr(3) + 2.6}" text-anchor="middle" style="fill:#fff;font-weight:800;font-size:7px">${r.t.rientro ? '↩' : '!'}</text>`;
    }
    g += `<line class="ax" x1="${ml}" x2="${W - mr}" y1="${yEnd + 2}" y2="${yEnd + 2}"/>`;
    const stepX = Math.max(1, Math.ceil((x1 - x0 + 1) / 12));
    for (let v = x0; v <= x1; v += stepX) g += `<text x="${X(v)}" y="${H - 6}" text-anchor="middle">${v}</text>`;
    g += `<text x="${W - mr}" y="${H - 6}" text-anchor="end" style="font-size:7.5px">giorno</text>`;
    if (sel != null && p.days[sel]) g += `<rect class="sel" x="${X(sel) - cw / 2}" y="${pA.y - 2}" width="${cw}" height="${yEnd - pA.y + 4}" rx="3"/>`;
    for (const r of R) g += `<rect class="hit" data-act="nuDay" data-id="${p.id}" data-day="${r.g}" x="${X(r.g) - cw / 2}" y="0" width="${cw}" height="${H - 14}"><title>Giornata ${r.g}</title></rect>`;
    return `<svg class="tj" viewBox="0 0 ${W} ${H}" role="img" aria-label="Energia e proteine erogate giorno per giorno rispetto a REE, prescritto e obiettivo di fase">${g}</svg>`;
  };
  NT.nutrLegenda = () => '<div class="legend"><span><i class="lgb1"></i>nutrizione</span><span><i class="lgb1n"></i>non nutrizionale (propofol, glucosio, citrato)</span><span><i class="lgree"></i>REE (tratteggiato = stima)</span>'
    + '<span><i class="lgpre"></i>prescritto</span><span><i class="lggb"></i>obiettivo di fase</span><span><i class="lgb3"></i>proteine</span><span>E enterale · P parenterale · O per os · – digiuno</span></div>';

  // Riepilogo di una giornata (compare toccando una barra)
  NT.nutrInfo = function (p, g) {
    const d = p.days[g]; if (!d) return '';
    const st = NT.nutrStat(p), r = st.R.find(x => x.g === g), c = r.c, t = r.t;
    const evs = NT.eventiDi(d).map(NT.evNome), mot = String(d.sosp_m || '').split(',').filter(Boolean).map(motivoNome);
    const non = [pos(d.propofol) ? `propofol ${fmt(d.propofol * S('kcal_propofol'))}` : '', pos(d.gluc) ? `glucosio ${fmt(c.kcalGluc)}` : '', pos(d.citr) ? `citrato ${fmt(c.kcalCitr)}` : ''].filter(Boolean).join(', ');
    const gi = [d.grv != null ? 'ristagno ' + fmt(d.grv) + ' ml' : '', d.vomito != null ? 'vomito ' + d.vomito : '', d.diarrea != null ? 'scariche ' + d.diarrea : '', d.distens === 'Sì' ? 'distensione' : ''].filter(Boolean).join(', ');
    return `<div class="t"><b>Giornata ${g}</b><span>${t && t.fase >= 0 ? `<span class="chip ph${t.fase}">${NT.FASI[t.fase]}</span>` : ''}${d.via ? `<span class="chip mute">${esc(d.via)}</span>` : ''}</span></div>
      <div class="k"><span>Nutrizione <b>${fmt(d.kcal)} kcal</b></span><span>Non nutrizionale <b>${fmt(c.kcalNonNutr)} kcal</b>${non ? ` (${non})` : ''}</span></div>
      <div class="k"><span>Totale <b>${fmt(c.kcalTot)} kcal</b> = <b>${fmt(c.pctRee)}%</b> del REE (${esc(c.refLabel)}, ${fmt(c.refKcal)} kcal)</span>${r.pct ? `<span>Obiettivo di fase <b>${r.pct[0]}${r.pct[0] !== r.pct[1] ? '–' + r.pct[1] : ''}%</b> ≈ ${fmt(r.lo)}${r.lo !== r.hi ? '–' + fmt(r.hi) : ''} kcal</span>` : ''}</div>
      <div class="k"><span>Proteine <b>${fmt(d.prot)} g</b> = <b>${fmt(c.protKg, 2)} g/kg</b></span>${pos(d.kcal_presc) || pos(d.prot_presc) ? `<span>Prescritto ${pos(d.kcal_presc) ? fmt(d.kcal_presc) + ' kcal' : ''}${pos(d.kcal_presc) && pos(d.prot_presc) ? ', ' : ''}${pos(d.prot_presc) ? fmt(d.prot_presc) + ' g' : ''} → erogato <b>${r.presc != null ? fmt(r.presc) + '%' : '–'}</b>${r.prescP != null ? ' · proteine <b>' + fmt(r.prescP) + '%</b>' : ''}</span>` : ''}</div>
      ${pos(d.sosp_h) ? `<div class="k"><span>Sospesa <b>${fmt(d.sosp_h)} h</b>${mot.length ? ': ' + esc(mot.join(', ').toLowerCase()) : ''}</span></div>` : ''}
      ${gi ? `<div class="k"><span>Gastrointestinale: ${esc(gi)}${NT.giInt(d) ? ' <b>(intolleranza)</b>' : ''}</span></div>` : ''}
      ${t && t.rientro ? '<div class="alert">Rientro in fase acuta' + (evs.length ? ': ' + esc(evs.join(', ').toLowerCase()) : '') + '</div>' : evs.length ? `<div class="alert">${esc(evs.join(', '))}</div>` : ''}
      <div style="margin-top:8px;display:flex;gap:8px"><a class="btn sm" href="#/p/${p.id}/q/${g}">Apri giornata</a><a class="btn sm" href="#/p/${p.id}/d/${g}">Versione completa</a></div>`;
  };

  /* ---------- Che cosa mostra l'andamento ---------- */
  NT.nutrLetture = function (st) {
    const { R, T } = st, out = [], add = (tone, k, t) => out.push({ tone, k, t });
    const r = R[R.length - 1], c = r.c, d = r.d, prev = R[R.length - 2];
    if (c.pctRee != null && r.pct) {
      const [lo, hi] = r.pct, ob = `${lo}${lo !== hi ? '–' + hi : ''}%`, f = NT.FASI[r.t.fase].toLowerCase() + (r.t.rientro ? ' (rientro)' : '');
      if (c.pctRee < lo - 5) add('todo', 'Sotto l\'obiettivo di fase', `Oggi ${fmt(c.pctRee)}% del REE; per la fase ${f} l'obiettivo è ${ob}. Controlla se è voluto (instabilità, rientro, tolleranza${st.rampa ? ', rampa di rialimentazione' : ''}) o se la prescrizione non arriva.`);
      else if (c.pctRee > hi + 5) add('todo', 'Sopra l\'obiettivo di fase', `Oggi ${fmt(c.pctRee)}% del REE; per la fase ${f} l'obiettivo è ${ob}: evita di anticipare l'avanzamento.`);
      else add('ok', 'In linea con l\'obiettivo di fase', `Oggi ${fmt(c.pctRee)}% del REE; obiettivo della fase ${f}: ${ob}.`);
    }
    if (c.pctRee != null && c.refMeasured && c.pctRee > 110) add('todo', 'Sopra il REE misurato', `Erogato ${fmt(c.pctRee)}% del REE misurato: l'eccesso non è un vantaggio, soprattutto nei primi giorni.`);
    if (st.rP != null) {
      const motivi = Object.keys(st.motivi).map(motivoNome).join(', ').toLowerCase();
      add(st.rP < 85 ? 'todo' : 'ok', st.rP < 85 ? 'La prescrizione non arriva al paziente' : 'Prescrizione rispettata',
        `Negli ultimi ${st.nP} ${st.nP === 1 ? 'giorno' : 'giorni'} è arrivato il ${fmt(st.rP)}% dell'energia prescritta${st.rPp != null ? ` e il ${fmt(st.rPp)}% delle proteine` : ''}.${st.sospH != null ? ` Ore di sospensione: ${fmt(st.sospH)}${motivi ? ' (' + motivi + ')' : ''}.` : ''}${st.rP < 85 ? ' Cerca la causa: interruzioni, intolleranza, accesso, ritmo di avanzamento.' : ''}`);
    } else add('info', 'Prescrizione non inserita', 'Inserisci energia (e proteine) prescritte per vedere quanta ne arriva davvero al paziente.');
    const quota = c.kcalTot > 0 ? c.kcalNonNutr / c.kcalTot * 100 : null;
    if (quota != null && quota >= 10) add('info', 'Energia non nutrizionale', `Il ${fmt(quota)}% dell'energia di oggi (${fmt(c.kcalNonNutr)} kcal) viene da propofol, glucosio o citrato: se cambiano, ricalcola l'apporto nutrizionale.`);
    if (prev && Math.abs(c.kcalNonNutr - prev.c.kcalNonNutr) >= 100) add('todo', 'L\'energia non nutrizionale è cambiata', `Da ${fmt(prev.c.kcalNonNutr)} a ${fmt(c.kcalNonNutr)} kcal rispetto a ieri (propofol, glucosio, citrato): adegua la nutrizione per non sotto o sovra-alimentare.`);
    if (st.bassi >= 3) add(st.bassi >= 5 ? 'todo' : 'info', `${st.bassi} giorni sotto il 50% del REE`, st.bassi >= 5 ? 'Dopo 5 giorni con meno del 50% del fabbisogno il rischio di rialimentazione è alto (criteri ASPEN, come nel protocollo): risali lentamente, con tiamina ed elettroliti.' : 'Se l\'apporto resta così basso per 5 giorni, scatta il rischio di rialimentazione: valuta se è ancora voluto.');
    if (st.tp && st.tp.prot && c.protKg != null) {
      const [a, b] = st.tp.prot, nome = st.tp.nome, di = st.tp.crrt ? 'in CRRT' : 'del profilo';
      if (c.protKg < a - 0.05) add('info', `Proteine sotto il ${nome}`, `${fmt(c.protKg, 2)} g/kg contro ${fmt(a, 1)}${a !== b ? '–' + fmt(b, 1) : ''} g/kg ${di}: in fase acuta l'avanzamento dipende da tolleranza, UCR e bilancio azotato (vedi Cruscotto).`);
      else if (c.protKg > b + 0.05) add('info', `Proteine sopra il ${nome}`, `${fmt(c.protKg, 2)} g/kg contro ${fmt(a, 1)}${a !== b ? '–' + fmt(b, 1) : ''} g/kg ${di}.`);
      else add('ok', `Proteine nel ${nome}`, `${fmt(c.protKg, 2)} g/kg (${st.tp.crrt ? 'CRRT' : 'profilo'} ${fmt(a, 1)}${a !== b ? '–' + fmt(b, 1) : ''} g/kg).`);
    }
    if (st.cumE.length >= 3) {
      const nE = st.cumE.length, fase = st.cumF.length ? ` Rispetto all'obiettivo di fase: ${fmt(st.sF)} kcal.` : '';
      add('info', 'Deficit energetico cumulativo', `${fmt(st.sE)} kcal rispetto al REE in ${nE} giorni con dato.${fase} In fase acuta un apporto ≈ 70% del REE è voluto: nessuna soglia di deficit cumulativo è validata per cambiare la dose.`);
    }
    return out;
  };

  /* ---------- Riepilogo per fase ---------- */
  function fasiHtml(st) {
    const righe = [0, 1, 2].map(f => {
      const rr = st.R.filter(r => r.t && r.t.fase === f); if (!rr.length) return '';
      const med = fn => { const v = rr.map(fn).filter(x => x != null && isFinite(x)); return v.length ? sum(v) / v.length : null; };
      const pct = med(r => r.c.pctRee), prot = med(r => r.c.protKg), presc = med(r => r.presc), rie = rr.filter(r => r.t.rientro).length;
      const [lo, hi] = NT.pctFase(f, false), v = pct == null ? null : pct < lo - 5 ? ['warn', 'sotto'] : pct > hi + 5 ? ['warn', 'sopra'] : ['ok', 'in linea'];
      return `<tr><td><span class="chip ph${f}">${NT.FASI[f]}</span>${rie ? `<br><small>${rie} di rientro</small>` : ''}</td><td>${rr.length}</td><td>${fmt(pct)}</td><td>${fmt(prot, 2)}</td><td>${presc != null ? fmt(presc) : '–'}</td><td>${v ? `<span class="chip ${v[0]}">${v[1]}</span>` : '–'}<br><small>obiett. ${lo}${lo !== hi ? '–' + hi : ''}%</small></td></tr>`;
    }).join('');
    return righe ? `<div class="scroll"><table class="nu-ph"><thead><tr><th>Fase</th><th>Giorni</th><th>% REE</th><th>g/kg</th><th>% presc.</th><th>Obiettivo</th></tr></thead><tbody>${righe}</tbody></table></div>
      <p class="hint">Medie dei giorni con dato. Un apporto sotto l'obiettivo in fase acuta o in rientro può essere appropriato: confrontalo con la tolleranza.</p>` : '<p class="muted">Nessuna fase determinabile: inserisci noradrenalina, SOFA e mobilizzazione.</p>';
  }

  /* ---------- Giorno per giorno (tabella) ---------- */
  function giorniHtml(p, st) {
    const righe = st.R.slice().reverse().map(r => {
      const { d, c, t } = r, inOb = r.pct && c.pctRee != null ? (c.pctRee < r.pct[0] - 5 || c.pctRee > r.pct[1] + 5 ? 'cl-w' : 'cl-ok') : '';
      return `<tr data-act="go" data-to="#/p/${p.id}/q/${r.g}"><td>${r.g}${t && t.rientro ? ' <small title="rientro">↩</small>' : ''}</td><td>${t && t.fase >= 0 ? `<i class="dph p${t.fase}" title="${NT.FASI[t.fase]}"></i>` : ''}</td>`
        + `<td>${fmt(c.kcalTot)}</td><td class="${inOb}">${fmt(c.pctRee)}</td><td>${fmt(c.protKg, 2)}</td><td>${r.presc != null ? fmt(r.presc) : '–'}</td><td>${pos(d.sosp_h) ? fmt(d.sosp_h) : '–'}</td><td>${NT.giInt(d) ? '<i class="dgi"></i>' : '–'}</td></tr>`;
    }).join('');
    return `<div class="scroll"><table class="nu-d"><thead><tr><th>G.</th><th>Fase</th><th>kcal</th><th>% REE</th><th>g/kg</th><th>% presc.</th><th>Stop h</th><th>GI</th></tr></thead><tbody>${righe}</tbody></table></div>
      <p class="hint">Dal più recente. kcal comprende l'energia non nutrizionale. La % REE è verde se è nell'obiettivo della fase di quel giorno, arancione se se ne discosta di oltre 5 punti. Tocca una riga per aprire la giornata.</p>`;
  }

  /* ---------- Pagina ---------- */
  NT.nutrizione = function (p) {
    const ns = dayNums(p);
    if (!ns.length) return `<div class="card empty">${ic('droplet', 36)}<p><b>Nessuna giornata registrata</b><br>Inserisci energia e proteine erogate: la pagina mostrerà quanto arriva al paziente rispetto al fabbisogno e alla fase.</p></div>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button>`;
    const n = ns[ns.length - 1], st = NT.nutrStat(p), { R, T } = st, r = R[R.length - 1], c = r.c, d = r.d;
    const ser = fn => R.map(x => [x.g, fn(x)]).filter(q => q[1] != null && isFinite(q[1]));
    const quota = c.kcalTot > 0 ? c.kcalNonNutr / c.kcalTot * 100 : null, gi = NT.giInt(d);
    const tiles = [
      NT.tileF('Erogato / prescritto', st.rP != null ? fmt(st.rP) + '%' : '–', st.rP != null ? `ultimi ${st.nP} gg${st.rPp != null ? ' · proteine ' + fmt(st.rPp) + '%' : ''}` : 'inserisci il prescritto', st.rP == null ? 'info' : st.rP >= 85 ? 'ok' : st.rP >= 70 ? 'warn' : 'bad', ser(x => x.presc), st.rP, n, n),
      NT.tileF('Deficit energetico cumulativo', st.cumE.length ? fmt(st.sE) : '–', st.cumE.length ? `kcal vs REE · ${st.cumE.length} giorni${st.cumF.length ? ' · vs fase ' + fmt(st.sF) : ''}` : 'nessun dato di energia', 'info', st.cumE, null, n, n),
      NT.tileF('Deficit proteico cumulativo', st.cumP.length ? fmt(st.sP) : '–', st.cumP.length ? `g vs target del profilo · ${st.cumP.length} giorni` : T ? 'nessun dato di proteine' : 'completa il profilo di rischio', 'info', st.cumP, null, n, n),
      NT.tileF('Energia non nutrizionale', quota != null ? fmt(quota) + '%' : '–', quota != null ? `${fmt(c.kcalNonNutr)} kcal · propofol, glucosio, citrato` : 'nessun dato', 'info', ser(x => x.c.kcalTot > 0 ? x.c.kcalNonNutr / x.c.kcalTot * 100 : null), quota, n, n),
      NT.tileF('Via di oggi', d.via ? esc(d.via) : '–', [st.avvio != null ? 'nutrizione dal giorno ' + st.avvio : 'nutrizione non ancora avviata', pos(d.sosp_h) ? 'sospesa ' + fmt(d.sosp_h) + ' h' : ''].filter(Boolean).join(' · '), gi ? 'bad' : d.via ? 'info' : 'info', ser(x => pos(x.d.sosp_h) ? x.d.sosp_h : null), null, n, n),
      NT.tileF('Sotto il 50% del REE', st.bassi ? String(st.bassi) : '0', st.bassi ? 'giorni consecutivi · rischio di rialimentazione da 5' : 'nessuna serie in corso', st.bassi >= 5 ? 'bad' : st.bassi >= 3 ? 'warn' : 'ok', ser(x => x.c.pctRee), null, n, n),
    ].join('');
    const lett = NT.nutrLetture(st);
    const letture = `<ul class="ck">${lett.map(x => `<li class="${x.tone}"><span class="b">${{ ok: '✓', todo: '!', info: 'i' }[x.tone]}</span><span><b>${esc(x.k)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>
      <details class="ins info"><summary>Su quali fonti</summary><p>Letture descrittive dell'app, non soglie validate: gli obiettivi di fase vengono dal protocollo di reparto e dal consenso 2023 (energia ≈ 70% del REE in fase acuta, poi 80–100% e 100%); il rischio di rialimentazione dopo 5 giorni sotto il 50% dal protocollo (criteri ASPEN).</p>
        <p class="src">${['protocollo', 'wischmeyer23', 'vanzanten26', 'berger19'].map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>`;
    // deficit cumulativo
    const cum = (titolo, unit, series, ultimo) => { const s = series.filter(x => x.pts.length); if (!s.length) return '';
      return `<div class="card chart"><div class="head"><h3>${titolo}</h3><span class="muted">ultimo (g.${s[0].pts[s[0].pts.length - 1][0]}): ${fmt(s[0].pts[s[0].pts.length - 1][1])} ${unit}</span></div>
        ${lineChart({ title: titolo, unit, dec: 0, series: s, lines: [{ y: 0, l: '0' }] })}</div>`; };
    const cE = cum('Deficit energetico cumulativo', 'kcal', [{ n: 'Rispetto al REE', cls: 's1', pts: st.cumE }, { n: 'Rispetto all\'obiettivo di fase', cls: 's2', dash: true, pts: st.cumF }]);
    const cP = cum('Deficit proteico cumulativo', 'g', [{ n: 'Rispetto al target del profilo', cls: 's1', pts: st.cumP }]);
    const cumul = cE || cP ? `<div class="cgrid">${cE}${cP}</div><p class="hint">Somma giorno per giorno della differenza tra erogato e riferimento (sotto zero = deficit). I giorni senza dato non contano. Il REE è quello misurato quando disponibile, altrimenti la stima a 25 kcal/kg. In fase acuta il deficit rispetto al REE è in parte voluto: leggi la linea tratteggiata, che segue l'obiettivo della fase. Nessuna soglia di deficit cumulativo è validata per guidare la dose.</p>`
      : '<p class="muted">Servono energia e proteine erogate di almeno una giornata.</p>';
    return `<div class="pgrid">
      <div class="c7 nc"><div class="card"><h3>Erogato giorno per giorno</h3><div id="nubox">${NT.nutrSvg(p, n)}</div>${NT.nutrLegenda()}<div id="nuInfo" class="tcinfo">${NT.nutrInfo(p, n)}</div>
        <p class="hint">Tocca un giorno per il dettaglio. Le barre stanno sulle fasce di fase; la fascia verde è l'obiettivo energetico di quella fase sul REE di quel giorno.</p></div></div>
      <div class="c5 nt"><div class="card">${NT.qh('droplet', 'Quanto arriva davvero', 'Segnali di oggi')}<div class="tiles t3">${tiles}</div></div></div>
      <div class="c5 nl"><div class="card">${NT.qh('search', 'Che cosa mostra', 'Letture dell\'andamento')}${letture}</div></div>
      ${NT.giAttivo(d) ? `<div class="c12">${NT.giHtml(p, n, d)}</div>` : ''}
      <div class="c7 nf"><div class="card">${NT.qh('activity', 'Per ogni fase', 'Quanto ha ricevuto')}${fasiHtml(st)}</div></div>
      <div class="c12"><h2>Deficit cumulativo</h2>${cumul}</div>
      <div class="c12"><h2>Giorno per giorno</h2><div class="card">${giorniHtml(p, st)}</div></div>
      <div class="c12"><div class="cgrid">${chartCards(p, ['Peso', 'Tolleranza gastrointestinale'])}</div></div></div>`;
  };

  NT.azioni = NT.azioni || {};
  NT.azioni.nuDay = t => { const p = db.patients.find(q => q.id === t.dataset.id), g = +t.dataset.day, box = document.getElementById('nuInfo'), sv = document.getElementById('nubox');
    if (!p || !box || !sv) return; sv.innerHTML = NT.nutrSvg(p, g); box.innerHTML = NT.nutrInfo(p, g); };
})();
