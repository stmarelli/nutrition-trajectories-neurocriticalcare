/* Pagina «Muscolo»: valutazione del muscolo (quadricipite) durante la degenza in terapia intensiva.
   Il muscolo si legge come traiettoria: la perdita attesa dipende sia dalla fase (più alta nei giorni in fase acuta, anche in rientro, a prescindere da quando avvengono)
   sia dai giorni di ricovero (cresce progressivamente). La classe di rischio è una scelta dell'app e non è validata; le soglie di variazione sono un'euristica non validata
   (sotto il 3% errore di misura; oltre il 12% dell'area o il 15% dello spessore clinicamente rilevante, Bode 2026).
   Include il collegamento allo strumento di misura su DICOM (assets/eco.html), che condivide la tabella delle misure con l'app. */
(function () {
  'use strict';
  const NT = window.NT;
  const CH = 'nutrineuro.eco.v1';                                  // tabella dello strumento di misura (stesso browser e stessa origine dell'app)
  const SOG = { errore: 3, area: 12, spess: 15, ritardo: 7 };

  /* ---------- Dati ---------- */
  NT.muscStat = function (p) {
    const ns = dayNums(p), tr = NT.traiettoria(p);
    const righe = ns.map((g, i) => ({ g, d: p.days[g], c: derived(p, p.days[g]), t: tr[i] }));
    let ac = 0, sub = 0, rec = 0, rien = 0;
    const cum = righe.map(r => { if (r.t) { if (r.t.fase === 0) ac++; else if (r.t.fase === 1) sub++; else if (r.t.fase === 2) rec++; if (r.t.rientro) rien++; } return { g: r.g, ac, sub, rec, rien }; });
    const eco = righe.filter(r => r.c.qmlt != null || r.c.csa != null), b = eco[0] || null;
    const pct = (v, v0) => v != null && v0 ? (v - v0) / v0 * 100 : null;
    const sess = eco.map((r, i) => ({ g: r.g, d: r.d, c: r.c, t: r.t, pQ: pct(r.c.qmlt, b.c.qmlt), pA: pct(r.c.csa, b.c.csa), pRF: pct(r.c.rfMm, b.c.rfMm),
      qPrev: i ? pct(r.c.qmlt, eco[i - 1].c.qmlt) : null, aPrev: i ? pct(r.c.csa, eco[i - 1].c.csa) : null }));
    const n = ns.length ? ns[ns.length - 1] : 0, ult = cum.length ? cum[cum.length - 1] : { ac: 0, sub: 0, rec: 0, rien: 0 };
    // classe di rischio di perdita muscolare attesa (scelta dell'app): giorni in fase acuta, rientri, giorni di ricovero
    const rischio = ult.ac >= 7 || n >= 10 || (ult.rien >= 1 && ult.ac >= 5) ? 'alto' : ult.ac >= 3 || n >= 5 ? 'medio' : 'basso';
    return { righe, cum, sess, base: b, n, ac: ult.ac, sub: ult.sub, rec: ult.rec, rien: ult.rien, rischio, ultima: sess.length ? sess[sess.length - 1] : null };
  };

  // Lettura di una variazione percentuale: area (soglia 12%) o spessore (soglia 15%), con l'errore dell'acquisizione (almeno 3%)
  NT.muscLettura = (pct, tipo, cv) => {
    if (pct == null) return null;
    const err = Math.max(SOG.errore, cv || 0), rel = tipo === 'area' ? SOG.area : SOG.spess;
    if (pct <= -rel) return ['bad', 'perdita rilevante'];
    if (pct <= -err) return ['warn', 'possibile perdita'];
    if (pct >= err) return ['ok', 'in aumento'];
    return ['mute', 'entro l\'errore'];
  };

  /* ---------- Grafico: variazione del muscolo sulle fasce di fase + giorni cumulati ---------- */
  NT.muscSvg = function (p, st) {
    const ns = dayNums(p); if (!ns.length) return '';
    const W = 360, ml = 36, mr = 8, x0 = ns[0], x1 = Math.max(ns[ns.length - 1], x0 + 6), cw = (W - ml - mr) / (x1 - x0 + 1), X = g => ml + (g - x0) * cw + cw / 2;
    const pA = { y: 16, h: 112 }, pB = { y: 160, h: 56 }, H = 252;
    const vals = st.sess.flatMap(s => [s.pQ, s.pA]).filter(v => v != null), lo = Math.floor(Math.min(-25, ...vals, 0) / 10) * 10 - 0, hi = 10;
    const YA = v => pA.y + (hi - v) / (hi - lo) * pA.h, YB = v => pB.y + pB.h - v / x1 * pB.h;
    let g = '';
    for (const r of st.righe) if (r.t && r.t.fase >= 0) g += `<rect class="pb${r.t.fase}" x="${X(r.g) - cw / 2}" y="${pA.y}" width="${cw}" height="${pB.y + pB.h - pA.y}"/>`;
    for (let v = hi; v >= lo; v -= 10) g += `<line class="gl" x1="${ml}" x2="${W - 8}" y1="${YA(v)}" y2="${YA(v)}"/><text x="${ml - 4}" y="${YA(v) + 3}" text-anchor="end">${v}%</text>`;
    g += `<line class="ax" x1="${ml}" x2="${W - 8}" y1="${YA(0)}" y2="${YA(0)}"/>`;
    for (const [v, cl, t, dy] of [[-SOG.errore, 'rl', '−3%', -2], [-SOG.area, 'rl', '−12% area', -2], [-SOG.spess, 'rl', '−15% spess.', 8]]) if (v >= lo) g += `<line class="${cl}" x1="${ml}" x2="${W - 8}" y1="${YA(v)}" y2="${YA(v)}"/><text x="${W - 9}" y="${YA(v) + dy}" text-anchor="end" style="font-size:7.5px">${t}</text>`;
    g += `<text class="tl" x="${ml}" y="${pA.y - 5}">variazione rispetto alla prima misura</text>`;
    const serie = (cls, f, quad) => { const pts = st.sess.map(s => [s.g, f(s)]).filter(q => q[1] != null);
      return (pts.length > 1 ? `<polyline class="${cls}" points="${pts.map(q => X(q[0]) + ',' + YA(q[1])).join(' ')}"/>` : '')
        + pts.map(q => quad ? `<rect class="dt2" x="${X(q[0]) - 3.2}" y="${YA(q[1]) - 3.2}" width="6.4" height="6.4"><title>Giorno ${q[0]}: area ${fmt(q[1], 1)}%</title></rect>` : `<circle class="dt" cx="${X(q[0])}" cy="${YA(q[1])}" r="3.4"><title>Giorno ${q[0]}: QMLT ${fmt(q[1], 1)}%</title></circle>`).join(''); };
    g += serie('ln', s => s.pQ, false) + serie('ln2', s => s.pA, true);
    // giorni cumulati: ricovero (tratteggiato) e fase acuta
    g += `<text class="tl" x="${ml}" y="${pB.y - 6}">giorni cumulati</text>`;
    for (const v of [0, Math.round(x1 / 2), x1]) g += `<line class="gl" x1="${ml}" x2="${W - 8}" y1="${YB(v)}" y2="${YB(v)}"/><text x="${ml - 4}" y="${YB(v) + 3}" text-anchor="end">${v}</text>`;
    g += `<line class="rl" x1="${X(x0)}" y1="${YB(x0)}" x2="${X(x1)}" y2="${YB(x1)}"/>`;
    const acP = st.cum.map(c => X(c.g) + ',' + YB(c.ac)).join(' ');
    if (st.cum.length) g += `<polyline class="ln3" points="${acP}"/>` + st.cum.filter(c => st.righe.find(r => r.g === c.g).t.rientro).map(c => `<circle class="evg" cx="${X(c.g)}" cy="${YB(c.ac)}" r="3.6"/>`).join('');
    const stepX = Math.max(1, Math.ceil((x1 - x0 + 1) / 12));
    for (let v = x0; v <= x1; v += stepX) g += `<text x="${X(v)}" y="${H - 6}" text-anchor="middle">${v}</text>`;
    g += `<text x="${W - 8}" y="${H - 6}" text-anchor="end" style="font-size:7.5px">giorno</text>`;
    return `<svg class="tj" viewBox="0 0 ${W} ${H}" role="img" aria-label="Variazione del muscolo del quadricipite rispetto alla prima misura e giorni cumulati in fase acuta">${g}</svg>`;
  };
  NT.muscLegenda = () => '<div class="legend"><span><i class="lg0"></i>Acuta</span><span><i class="lg1"></i>Subacuta</span><span><i class="lg2"></i>Recupero</span><span><i class="lgb1"></i>● QMLT</span><span><i class="lgb3"></i>■ area RF</span><span style="color:var(--ph0t)">▬ giorni in fase acuta</span><span>--- giorni di ricovero</span></div>';

  /* ---------- Importazione dallo strumento di misura DICOM ---------- */
  NT.ecoRighe = function (p) {
    let tab = []; try { tab = JSON.parse(localStorage.getItem(CH) || '[]'); } catch (e) { tab = []; }
    const mio = r => String(r.codice || '').toUpperCase() === String(p.code || '').toUpperCase();
    const out = { nuove: [], uguali: 0, diverse: [], senzaGiorno: [], pennazione: 0 };
    for (const r of tab.filter(mio)) {
      if (r.muscolo === 'VL') { out.pennazione++; continue; }
      const g = parseInt(String(r.giorno).replace(/\D/g, ''), 10), d = p.days[g], s = r.lato === 'DX' ? 'd' : r.lato === 'SX' ? 's' : null;
      if (!s || !(r.numero >= 1 && r.numero <= 3)) continue;
      if (!d) { if (!out.senzaGiorno.includes(g)) out.senzaGiorno.push(g); continue; }
      for (const [m, v] of [['rf', r.rf], ['vi', r.vi], ['csa', r.area]]) {
        if (v == null) continue;
        const k = `e${s}_${m}${r.numero}`, att = d[k];
        const voce = { g, k, v, att, lato: r.lato, n: r.numero, m };
        if (att == null) out.nuove.push(voce); else if (Math.abs(att - v) < 0.005) out.uguali++; else out.diverse.push(voce);
      }
    }
    return out;
  };
  const ecoCard = (p, n) => {
    const e = NT.ecoRighe(p), tot = e.nuove.length + e.diverse.length;
    const back = encodeURIComponent(location.pathname + location.search + '#/p/' + p.id + '/muscolo');
    const url = `assets/eco.html?codice=${encodeURIComponent(p.code)}&giorno=${n || ''}&back=${back}`;
    const righe = (arr, tag) => arr.slice(0, 12).map(x => `<li><span class="b">${tag}</span><span>Giorno ${x.g} · ${x.lato} · immagine ${x.n} · ${x.m === 'csa' ? 'area' : x.m.toUpperCase()} ${fmt(x.v, 2)}${x.att != null ? ` (ora ${fmt(x.att, 2)})` : ''}</span></li>`).join('');
    return `<div class="card">${NT.qh('muscle', 'Misura sull\'immagine DICOM', 'Strumento integrato')}
      <p class="muted" style="margin:0 0 10px">Apri lo strumento, carica il file DICOM (resta sul dispositivo), traccia area e spessori di retto femorale e vasto intermedio, premi «Aggiungi alla tabella» e torna qui per importare le misure nella giornata. Funziona con il mouse, su computer.</p>
      <div class="btns"><a class="btn primary" href="${url}">${ic('search', 18)} Apri lo strumento di misura</a></div>
      <h4 class="gh">Misure in attesa di importazione</h4>
      ${tot ? `<ul class="ck">${righe(e.nuove, '+')}${righe(e.diverse, '≠')}</ul>${tot > 24 ? `<p class="hint">… e altre ${tot - 24}.</p>` : ''}
        <div class="btns"><button class="btn primary" data-act="ecoImporta" data-id="${p.id}">${ic('download', 18)} Importa ${e.nuove.length} nuove${e.diverse.length ? ` e sostituisci ${e.diverse.length} diverse` : ''}</button></div>`
        : `<p class="muted" style="margin:0">Nessuna misura da importare${e.uguali ? ` (${e.uguali} già presenti nelle giornate)` : ' per il codice «' + esc(p.code) + '»'}.</p>`}
      ${e.senzaGiorno.length ? `<p class="hint">Giorni senza giornata registrata, da creare prima: ${e.senzaGiorno.sort((a, b) => a - b).join(', ')}.</p>` : ''}
      ${e.pennazione ? `<p class="hint">${e.pennazione} misure di pennazione e fascicolo (vasto laterale) restano nello strumento: l'app non ha ancora i campi per importarle.</p>` : ''}
      <p class="hint">La tabella dello strumento sta nel browser di questo dispositivo, insieme ai dati dell'app, e contiene solo il codice del paziente e le misure. Il codice deve essere lo stesso del paziente nell'app.</p></div>`;
  };

  /* ---------- Letture ---------- */
  NT.muscLetture = function (p, st) {
    const out = [], add = (tone, k, t) => out.push({ tone, k, t }), u = st.ultima, n = st.n;
    const rt = { alto: 'alto', medio: 'medio', basso: 'basso' }[st.rischio];
    add(st.rischio === 'alto' ? 'todo' : st.rischio === 'medio' ? 'info' : 'ok', `Perdita muscolare attesa: ${rt}`, `${n} giorni di ricovero registrati, ${st.ac} in fase acuta${st.rien ? ` (${st.rien} di rientro)` : ''}, ${st.sub} in subacuta, ${st.rec} in recupero. Classe dell'app (non validata): più giorni in fase acuta, anche in rientro e a prescindere da quando avvengono, e più giorni di ricovero alzano il rischio. Riferimenti: circa 2% di muscolo al giorno nella prima settimana (Bode 2026); area del retto femorale −12,5% al giorno 7 e −17,7% al 10 (Puthucheary 2013, cifre dal capitolo ecografia del libro di lavoro); 18% in 10 giorni (Overwater 2026); più rapida nella malattia critica persistente (Haines 2019).`);
    if (!u) add('todo', 'Nessuna misura ecografica', 'Fai la prima misura appena possibile (finestra del protocollo: giorni 3–5) e ripetila: conta la variazione nello stesso punto con la stessa tecnica, non il valore singolo.');
    else {
      const da = n - u.g, cv = u.c.ecoCv;
      if (da >= SOG.ritardo && st.rischio !== 'basso') add('todo', `Ultima misura al giorno ${u.g} (${da} giorni fa)`, `Con esposizione ${rt} conviene ripetere la misura: dopo un rientro o a 7 giorni dall'ultima in fase acuta (scelta dell'app); la seconda finestra del protocollo è tra i giorni 10 e 14.`);
      const lq = NT.muscLettura(u.pQ, 'spess', cv), la = NT.muscLettura(u.pA, 'area', cv);
      const parti = [u.pQ != null ? `QMLT ${fmt(u.pQ, 1)}% (${lq[1]})` : '', u.pA != null ? `area RF ${fmt(u.pA, 1)}% (${la[1]})` : ''].filter(Boolean).join(', ');
      if (st.sess.length > 1 && parti) {
        const bad = [lq, la].some(x => x && x[0] === 'bad'), warn = [lq, la].some(x => x && x[0] === 'warn'), ok = [lq, la].every(x => !x || x[0] === 'ok');
        add(bad ? 'todo' : warn ? 'info' : ok ? 'ok' : 'info', `Rispetto alla prima misura (giorno ${st.base.g}): ${parti}`, `Soglie di Bode 2026, euristica non validata: sotto il 3% errore di misura (qui almeno ${fmt(Math.max(SOG.errore, cv || 0), 1)}% con la variabilità delle tue immagini); oltre il 12% dell'area o il 15% dello spessore clinicamente rilevante. ${bad ? 'Non attribuire la perdita al solo deficit nutrizionale: verifica PCR, UCR e bilancio azotato, controlla l\'edema; in fase acuta non forzare le proteine (vedi la decisione), appena stabile avvia mobilizzazione e riabilitazione.' : warn ? 'Possibile perdita: ripeti con lo stesso punto e la stessa tecnica.' : ''}`);
        const bassaAtt = st.rischio === 'alto' && !bad && !warn, altaImpr = st.rischio === 'basso' && bad;
        if (bassaAtt) add('info', 'Perdita minore dell\'atteso per l\'esposizione', 'L\'edema può mascherare la perdita (spessore e area aumentano con l\'acqua): controlla il bilancio idrico e il grado di edema e ripeti la misura.');
        if (altaImpr) add('todo', 'Perdita maggiore dell\'atteso per l\'esposizione', 'Cerca cause aggiuntive: infiammazione persistente, sepsi, immobilità profonda, denervazione, apporto proteico ed energetico insufficienti rispetto alla fase.');
      }
      if (u.d.eco_edema === '2' || u.d.eco_edema === '3') add('todo', `Edema grado ${u.d.eco_edema} all'ultima misura`, 'L\'acqua gonfia spessore e area e può nascondere la perdita di massa contrattile: interpreta l\'andamento con cautela.');
      if (cv != null && cv > 6) add('todo', `Variabilità tra le 3 immagini ${fmt(cv, 1)}%`, 'Sopra il 5–6% la misura è meno affidabile per seguire piccole variazioni: rifai l\'acquisizione (poca pressione della sonda, stesso punto, scala corretta).');
    }
    return out;
  };

  /* ---------- Pagina ---------- */
  NT.muscolo = function (p) {
    const ns = dayNums(p);
    if (!ns.length) return `<div class="card empty">${ic('muscle', 36)}<p><b>Nessuna giornata registrata</b><br>Inserisci le giornate: la pagina seguirà il muscolo insieme a fase e giorni di ricovero.</p></div><button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button>`;
    const st = NT.muscStat(p), u = st.ultima, n = st.n;
    const ser = f => st.sess.map(s => [s.g, f(s)]).filter(q => q[1] != null);
    const tone = pr => pr == null ? 'info' : pr <= -SOG.spess ? 'bad' : pr <= -SOG.errore ? 'warn' : 'ok';
    const rischioT = { alto: 'bad', medio: 'warn', basso: 'ok' }[st.rischio];
    const tiles = [
      NT.tileF('QMLT', u && u.c.qmlt != null ? fmt(u.c.qmlt, 1) : '–', u && u.pQ != null && st.sess.length > 1 ? `mm · ${u.pQ > 0 ? '+' : ''}${fmt(u.pQ, 1)}% dalla prima misura` : 'mm · RF + VI', u ? tone(u.pQ) : 'info', ser(s => s.c.qmlt), null, u ? u.g : null, n),
      NT.tileF('Area retto femorale', u && u.c.csa != null ? fmt(u.c.csa, 2) : '–', u && u.pA != null && st.sess.length > 1 ? `cm² · ${u.pA > 0 ? '+' : ''}${fmt(u.pA, 1)}%` : 'cm²', u ? tone(u.pA) : 'info', ser(s => s.c.csa), null, u ? u.g : null, n),
      NT.tileF('Giorni di ricovero', String(n), `${st.sess.length} ${st.sess.length === 1 ? 'misura' : 'misure'} ecografiche${u ? ' · ultima al g.' + u.g : ''}`, 'info', st.cum.map(c => [c.g, c.g]), null, n, n),
      NT.tileF('Giorni in fase acuta', String(st.ac), `${st.rien ? st.rien + ' di rientro · ' : ''}${st.sub} in subacuta, ${st.rec} in recupero`, st.ac >= 7 ? 'bad' : st.ac >= 3 ? 'warn' : 'ok', st.cum.map(c => [c.g, c.ac]), null, n, n),
      NT.tileF('Perdita attesa', st.rischio.charAt(0).toUpperCase() + st.rischio.slice(1), 'dalla fase e dai giorni di ricovero (non validato)', rischioT, [], null, n, n),
      NT.tileF('Prossima misura', !u ? 'ora' : n - u.g >= SOG.ritardo && st.rischio !== 'basso' ? 'ripeti' : 'ok', !u ? 'finestra giorni 3–5' : `ultima al giorno ${u.g}; finestre 3–5 e 10–14`, !u ? 'warn' : n - u.g >= SOG.ritardo && st.rischio !== 'basso' ? 'warn' : 'ok', [], null, n, n),
    ].join('');
    const lett = NT.muscLetture(p, st);
    const letture = `<ul class="ck">${lett.map(x => `<li class="${x.tone}"><span class="b">${{ ok: '✓', todo: '!', info: 'i' }[x.tone]}</span><span><b>${esc(x.k)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>
      <details class="ins info"><summary>Su quali fonti</summary><p>Soglie e traiettorie sono euristiche non validate come criteri diagnostici; la classe di perdita attesa è una scelta dell'app. Nessuna misura ecografica determina da sola la dose di proteine (van Zanten 2026).</p><p class="src">${['bode26', 'overwater26', 'haines19', 'puthucheary13', 'vanzanten26'].map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>`;
    const tab = st.sess.length ? `<div class="scroll"><table class="nu-d"><thead><tr><th>G.</th><th>Fase</th><th>QMLT</th><th>Δ%</th><th>Area</th><th>Δ%</th><th>CV</th><th>Lettura</th></tr></thead><tbody>${st.sess.slice().reverse().map(s => {
        const la = NT.muscLettura(s.pA, 'area', s.c.ecoCv) || NT.muscLettura(s.pQ, 'spess', s.c.ecoCv), pq = v => v == null ? '–' : (v > 0 ? '+' : '') + fmt(v, 1);
        return `<tr data-act="go" data-to="#/p/${p.id}/q/${s.g}"><td>${s.g}</td><td>${s.t && s.t.fase >= 0 ? `<i class="dph p${s.t.fase}" title="${NT.FASI[s.t.fase]}"></i>` : ''}</td><td>${fmt(s.c.qmlt, 1)}</td><td>${s === st.base ? '—' : pq(s.pQ)}</td><td>${fmt(s.c.csa, 2)}</td><td>${s === st.base ? '—' : pq(s.pA)}</td><td>${s.c.ecoCv != null ? fmt(s.c.ecoCv, 1) : '–'}</td><td>${s === st.base || !la ? 'base' : `<span class="chip ${la[0]}">${la[1]}</span>`}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="hint">Variazioni rispetto alla prima misura. QMLT = spessore RF + VI; CV = variabilità massima tra le 3 immagini (%). Tocca una riga per aprire la giornata.</p>` : '<p class="muted">Nessuna misura ancora: compila i campi di ecografia nella giornata (versione completa) o importa le misure dallo strumento DICOM.</p>';
    const m = NT.misure(p);
    return `<div class="pgrid">
      <div class="c7 nc"><div class="card"><h3>Muscolo e fase, giorno per giorno</h3><div id="mubox">${NT.muscSvg(p, st)}</div>${NT.muscLegenda()}
        <p class="hint">Le fasce sono le fasi del paziente. In alto la variazione di QMLT e area rispetto alla prima misura con le soglie (−3% errore, −12% area, −15% spessore); in basso i giorni cumulati in fase acuta (i punti pieni sono i rientri) contro i giorni di ricovero.</p></div></div>
      <div class="c5 nt"><div class="card">${NT.qh('muscle', 'Dove siamo', 'Segnali muscolari')}<div class="tiles t3">${tiles}</div></div></div>
      <div class="c5 nl"><div class="card">${NT.qh('search', 'Che cosa mostra', 'Letture')}${letture}</div></div>
      <div class="c7 nf"><div class="card"><h3>Misure ecografiche</h3>${tab}</div></div>
      <div class="c12">${NT.lppHtml(p)}</div>
      <div class="c12">${ecoCard(p, n)}</div>
      <div class="c12"><h2>Procedura di misura</h2>${m.procEco}</div></div>`;
  };

  NT.azioni = NT.azioni || {};
  NT.azioni.ecoImporta = t => {
    const p = db.patients.find(q => q.id === t.dataset.id); if (!p) return;
    const e = NT.ecoRighe(p), tutte = e.nuove.concat(e.diverse); if (!tutte.length) return;
    if (e.diverse.length && !confirm(`${e.diverse.length} valori già presenti nelle giornate verranno sostituiti. Importare?`)) return;
    for (const x of tutte) { const d = p.days[x.g]; d[x.k] = x.v; d._m = { t: Date.now(), o: db.operatore || '' }; }
    savePatient(p); render();
  };
})();
