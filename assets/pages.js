/* Pagine dell'app: home, struttura del paziente (barra di navigazione, banner) e Cruscotto.
   Il Cruscotto segue le cinque domande della nutrizione di precisione (Stoppe 2024, van Zanten 2023): chi è il paziente, in che fase si trova,
   che cosa spende e tollera, che cosa prescrivere, come verificare. Non è un algoritmo validato: ordina le informazioni per ragionare sul singolo paziente. */
(function () {
  'use strict';
  const NT = window.NT;
  const PAGINE = [['cruscotto', 'Cruscotto', 'gauge'], ['nutrizione', 'Nutrizione', 'droplet'], ['calorimetria', 'Calorimetria', 'activity'], ['esami', 'Esami', 'flask'], ['muscolo', 'Muscolo', 'muscle']];
  const EXTRA = [['giornate', 'Giornate', 'calendar'], ['profilo', 'Profilo', 'user']];
  const ALIAS = { riepilogo: 'cruscotto', tendenze: 'esami', grafici: 'esami', misure: 'calorimetria' };

  NT.nav = (p, on) => `<nav class="bnav"><div class="in">${PAGINE.map(([k, l, i]) => `<a href="#/p/${p.id}/${k}" class="${k === on ? 'on' : ''}">${ic(i, 22)}<span>${l}</span></a>`).join('')}`
    + `${EXTRA.map(([k, l, i]) => `<a href="#/p/${p.id}/${k}" class="x ${k === on ? 'on' : ''}">${ic(i, 20)}<span>${l}</span></a>`).join('')}</div></nav>`;

  // Fase di un giorno (dalla traiettoria) e giorni consecutivi nella stessa fase
  const faseOggi = p => { const tr = NT.traiettoria(p); return tr.length ? tr[tr.length - 1] : null; };
  const giorniInFase = p => { const tr = NT.traiettoria(p); let k = 0; for (let i = tr.length - 1; i >= 0 && tr[i].fase === tr[tr.length - 1].fase; i--) k++; return k; };

  NT.banner = function (p) {
    const n = dayNums(p), T = targets(p), l = faseOggi(p);
    return `<div class="banner">${avatar(p.code, 54)}<div><div class="bn-t">${esc(p.code)}</div><div class="bn-c"><span class="chip mute">${esc(p.sex)} · ${fmt(p.age)} anni</span><span class="chip mute">${esc(p.dx)}</span>`
      + `${T ? `<span class="chip ${T.nutric.high ? 'warn' : 'ok'}">NUTRIC ${T.nutric.score}</span>` : ''}${l && l.fase >= 0 ? `<span class="chip ph${l.fase}">${NT.FASI[l.fase]}</span>` : ''}${l && l.ep ? '<span class="chip bad">rientro</span>' : ''}</div></div>`
      + `<div class="bn-l"><a href="#/p/${p.id}/giornate" aria-label="Giornate">${ic('calendar', 20)}</a><a href="#/p/${p.id}/profilo" aria-label="Profilo">${ic('user', 20)}</a></div></div>`;
  };

  /* ---------- Home ---------- */
  NT.viewHome = function () {
    const giorni = db.lastBackup ? Math.floor((Date.now() - db.lastBackup) / 86400000) : null;
    const scaduto = db.patients.length > 0 && (giorni === null || giorni >= 7);
    const sev = { bad: 3, warn: 2, info: 1, ok: 0 };
    const lista = db.patients.length
      ? db.patients.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0)).map(p => {
          const n = dayNums(p), last = n.length ? p.days[n[n.length - 1]] : null, l = faseOggi(p), c = last ? derived(p, last) : null;
          const stato = last ? insights(p, n[n.length - 1], last).reduce((m, x) => sev[x.tone] > sev[m] ? x.tone : m, 'ok') : 'info';
          const rival = last ? NT.rivalutazione(p, n[n.length - 1], last) : null;
          return `<a class="card item pt" href="#/p/${p.id}">${avatar(p.code)}<div class="pt-b"><b>${esc(p.code)}</b>
            <div class="pt-s"><span class="chip mute">${esc(p.sex)} · ${fmt(p.age)} a</span><span class="chip mute">${esc(p.dx)}</span>${n.length ? `<span class="chip">giornata ${n[n.length - 1]}</span>` : '<span class="chip mute">nessuna giornata</span>'}${l && l.fase >= 0 ? `<span class="chip ph${l.fase}">${NT.FASI[l.fase]}</span>` : ''}</div>
            ${c ? `<div class="muted" style="margin-top:4px">${c.pctRee != null ? fmt(c.pctRee) + '% del REE' : ''}${c.pctRee != null && c.protKg != null ? ' · ' : ''}${c.protKg != null ? fmt(c.protKg, 2) + ' g/kg proteine' : ''}</div>` : ''}
            ${NT.striscia(p, 16)}${rival ? `<div class="alert">${ic('alert', 15)} Rivalutazione dopo evento (giorno ${rival.giorno})</div>` : ''}</div>
            <span class="dotst ${stato}" title="Stato dell'ultima lettura metabolica"></span>${ic('right', 18)}</a>`;
        }).join('')
      : `<div class="card empty full">${ic('user', 36)}<p><b>Nessun paziente ancora</b><br>Crea il primo con il pulsante in alto: basta un codice fittizio.</p></div>`;
    return { title: 'Nutrition Trajectories', sub: 'in NeuroCriticalCare', back: null, html: `<div class="home">
      <section class="hero"><h2>I tuoi pazienti</h2><p>${db.patients.length ? db.patients.length + (db.patients.length === 1 ? ' paziente seguito' : ' pazienti seguiti') + ' · la nutrizione segue la traiettoria di ognuno' : 'Nutrizione personalizzata in neuro-rianimazione, guidata dalle traiettorie'}</p>
        <div class="btns"><a class="btn" href="#/new">${ic('plus', 18)} Nuovo paziente</a><a class="btn" href="#/m3">${ic('upload', 18)} Importa da M3</a><a class="btn" href="#/calc">${ic('calc', 18)} Calcolo rapido</a>${db.patients.some(q => q.demo) ? '' : `<button class="btn" data-act="demo">${ic('activity', 18)} Prova con un paziente simulato</button>`}</div></section>
      ${lista}
      <h2>Backup dei dati</h2>
      <div class="card full"><div class="${scaduto ? 'note' : 'muted'}" style="margin:0 0 12px">${giorni === null ? 'Nessun backup ancora.' : 'Ultimo backup: ' + (giorni === 0 ? 'oggi' : giorni + ' giorni fa') + '.'}
        I dati stanno solo su questo dispositivo: se cancelli i dati del browser o cambi telefono, senza backup si perdono.</div>
        <div class="btns">
          <button class="btn" data-act="exportJson">${ic('download', 18)} Esporta backup</button>
          <button class="btn" data-act="importFile">${ic('upload', 18)} Importa backup</button>
          <button class="btn" data-act="exportCsv">${ic('file', 18)} Esporta tabella CSV</button>
          ${hasUndo() ? `<button class="btn" data-act="undoImport">${ic('left', 18)} Annulla ultimo import</button>` : ''}
        </div></div>
      <a class="btn full" href="#/regole">${ic('clipboard', 18)} Regole di fase e decisione, con la letteratura</a>
      <a class="btn full" href="#/settings">${ic('sliders', 18)} Parametri di calcolo e fonti</a></div>` };
  };

  /* ---------- Paziente ---------- */
  NT.viewPatient = function (p, tab) {
    tab = ALIAS[tab] || tab || 'cruscotto';
    const corpo = { cruscotto: NT.cruscotto, nutrizione: NT.nutrizione, calorimetria: NT.calorimetria, esami: NT.esami, muscolo: NT.muscolo, approccio: NT.approccio, ingresso: NT.ingresso, dosare: NT.dosare, giornate: tabGiornate, profilo: tabProfilo }[tab] || NT.cruscotto;
    const nome = { cruscotto: 'Cruscotto', nutrizione: 'Nutrizione fornita', calorimetria: 'Calorimetria', esami: 'Trend degli esami', muscolo: 'Ecografia muscolare', approccio: 'Approccio nutrizionale', ingresso: 'Valutazione all\'ingresso', dosare: 'Cosa dosare e quando', giornate: 'Giornate', profilo: 'Profilo' }[tab] || 'Cruscotto';
    const fab = tab === 'profilo' ? '' : `<button class="fab" data-act="newDay" data-id="${p.id}" aria-label="Nuova giornata">${ic('plus', 26)}</button>`;
    return { title: nome, sub: p.code, back: '#/', pchip: `${avatar(p.code, 26)}${esc(p.code)}`, pchipHref: '#/p/' + p.id, html: NT.banner(p) + corpo(p) + fab, bnav: NT.nav(p, tab) };
  };

  /* ---------- Cruscotto ---------- */
  const qh = (n, eb, t) => `<div class="qh"><span class="qn">${ic(n, 17)}</span><div><span class="eyebrow">${eb}</span><h3>${t}</h3></div></div>`;
  const lastVal = (p, f) => { const s = serie(p, f); return s.length ? s[s.length - 1] : null; };
  const SEVTONE = { ok: 'ok', info: 'info', warn: 'warn', bad: 'bad' };
  // Riquadro con valore, tono, andamento e età del dato (tratteggiato se più vecchio di 3 giorni rispetto all'ultima giornata)
  function tileF(label, val, sub, tone, series, ringPct, ultimo, oggi) {
    const vecchio = ultimo != null && oggi - ultimo >= 3;
    return `<div class="tile ${tone}${vecchio ? ' old' : ''}"><div class="lab"><span>${label}</span>${ultimo != null && ultimo !== oggi ? `<span class="age">g.${ultimo}</span>` : ''}</div>`
      + `<div class="row"><div><div class="val">${val}</div><div class="sub">${sub}</div></div>${ringPct != null ? ring(ringPct, tone) : ''}</div>${spark(series)}</div>`;
  }
  NT.qh = qh;
  const arrowOf = s => { if (s.length < 2) return ''; const dl = s[s.length - 1][1] - s[s.length - 2][1]; return dl > 0 ? ' <small>▲</small>' : dl < 0 ? ' <small>▼</small>' : ' <small>=</small>'; };

  NT.tileF = tileF; NT.arrowOf = arrowOf;

  NT.decisioneHtml = function (dec) {
    const blocco = (nome, x) => `<div class="dec ${x.tone}"><div class="dh"><span class="arr">${{ sali: '▲', mantieni: '=', riduci: '▼' }[x.az]}</span><div><div class="dn">${nome}</div><b>${esc(x.titolo)}</b></div></div>
      <p class="dx">${esc(x.testo)}</p><ul class="dm">${x.motivi.map(m => `<li class="m-${m.tipo}">${m.tipo === 'vai' ? '✓' : m.tipo === 'stop' ? '✕' : '•'} ${esc(m.t)}</li>`).join('')}</ul></div>`;
    const fase = dec.fase >= 0 ? NT.FASI[dec.fase] + (dec.st.rientro ? ' (rientro)' : '') : 'fase non determinabile';
    const mancano = dec.mancano.length ? `<p class="hint">Per un consiglio più completo inserisci: ${dec.mancano.join(', ')}.</p>` : '';
    return `<div class="decwrap"><div class="fh">Consiglio di oggi <span class="chip ${dec.fase >= 0 ? 'ph' + dec.fase : 'mute'}">${esc(fase)}</span><span class="chip mute">ipotesi di ricerca e protocollo · forza molto bassa</span></div>
      <div class="decgrid">${blocco('Energia', dec.energia)}${blocco('Proteine', dec.proteine)}</div>${mancano}
      <details class="ins info"><summary>Come nasce il consiglio e su quali fonti</summary><p>${esc(dec.come)}</p><p class="src">${dec.src.map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details></div>`;
  };
  // Fase suggerita nel modulo della giornata
  const gg = k => k === 1 ? '1 giorno' : k + ' giorni';
  NT.faseHtml = function (st, d) {
    const sug = st.sug, sw = ['A', 'S', 'R', '↩'], f = st.fase;
    const crit = sug.crit.map(x => `<li class="f${x.f}"><span class="ft">${sw[x.f]}</span>${esc(x.t)}</li>`).join('');
    const titolo = f < 0 ? 'Dati insufficienti per suggerire una fase' : NT.FASI[f] + (st.rientro ? ' (rientro dopo peggioramento)' : '');
    const azione = f < 0 ? '' : d.fase === NT.FASI[f] ? '<span class="chip ok">Fase impostata</span>' : `<button type="button" class="btn sm primary" data-act="applyFase" data-f="${esc(NT.FASI[f])}">Usa questa fase</button>`;
    const attesa = st.attesa ? `<p class="hint">I dati sono concordi con «${NT.FASI[st.attesa.verso]}» da ${gg(st.attesa.k)} su ${st.attesa.N} necessari: la fase non cambia finché la concordanza non è sostenuta.</p>` : '';
    const veto = sug.veto ? '<p class="hint">Un marcatore di risposta è sfavorevole: la fase si mantiene e non si avanza.</p>' : '';
    const mancano = sug.mancano.length ? `<p class="hint">Per affinare inserisci: ${sug.mancano.join(', ')}.</p>` : '';
    return `<div class="fase"><div class="fh">${ic('activity', 18)} Fase suggerita dai dati <span class="chip mute">ipotesi di ricerca, non validata</span><span class="chip ${sug.aperto === true ? 'ok' : sug.aperto === false ? 'warn' : 'mute'}">cancello ${sug.aperto === true ? 'aperto' : sug.aperto === false ? 'chiuso' : 'n.d.'}</span></div>
      <div class="fbig"><b>${esc(titolo)}</b>${azione}</div><ul class="fcrit">${crit}</ul>${attesa}${veto}${mancano}
      <p class="hint">A = acuta, S = subacuta, R = recupero, ↩ = rientro dopo un peggioramento. Si avanza solo se tutti i marcatori disponibili sono concordi per più giorni; si torna indietro subito con un peggioramento clinico o con due marcatori di risposta in peggioramento. Nessun valore è validato come soglia di fase (van Zanten 2026, Arabi 2026): la fase resta una tua valutazione.</p></div>`;
  };

  // Cancello di prontezza metabolica: stato dei marcatori di oggi e storia dei giorni di concordanza (ipotesi di ricerca da osservare nei pazienti)
  NT.gateGiorni = (p, n, st) => { let k = st.sug.aperto === true ? 1 : 0; if (!k) return 0; const tr = NT.traiettoria(p, n); for (let i = tr.length - 1; i >= 0 && tr[i].sug.aperto === true; i--) k++; return k; };
  NT.gateHtml = function (p, n, st) {
    const sug = st.sug, N = Math.max(1, Math.round(S('fase_giorni'))), k = NT.gateGiorni(p, n, st);
    const stato = sug.aperto === true ? ['ok', 'Aperto'] : sug.aperto === false ? ['warn', 'Chiuso'] : ['mute', 'Dati insufficienti'];
    const lista = gruppo => `<ul class="ck">${sug.marc.filter(m => m.g === gruppo).map(m => `<li class="${{ ok: 'ok', peggio: 'no', sfav: 'todo' }[m.stato] || 'nd'}"><span class="b">${{ ok: '✓', peggio: '✕', sfav: '!' }[m.stato] || '–'}</span><span><b>${esc(m.nome)}</b><span class="s">${esc(m.t)}</span></span></li>`).join('')}</ul>`;
    const chiuso = sug.aperto === false ? `<p class="hint">Il cancello è chiuso per: ${sug.avversi.map(m => esc(m.nome.toLowerCase())).join(', ')}.</p>` : '';
    const attesa = st.attesa ? `<div class="attesa">Candidata: <b>${NT.FASI[st.attesa.verso]}</b> · concordanza da ${gg(st.attesa.k)} su ${st.attesa.N} necessari. La fase attuale (${NT.FASI[st.fase]}) resta finché non è sostenuta.</div>` : '';
    return `<div class="card gate">${NT.qh('flask', 'Posso avanzare? · ipotesi da osservare', 'Cancello di prontezza metabolica')}
      <div class="gate-top"><span class="chip ${stato[0]}">${stato[1]}</span><span class="muted">${sug.aperto === true ? `aperto da ${gg(k)} · per avanzare servono ${gg(N)} consecutivi` : 'tutti i marcatori disponibili devono essere concordi'}</span></div>${attesa}${chiuso}
      <div class="gate-cols"><div><div class="gh">Clinica</div>${lista('H')}</div><div><div class="gh">Risposta metabolica</div>${lista('R')}</div><div><div class="gh">Funzione (per il recupero)</div>${lista('F')}</div></div>
      <details class="ins info"><summary>Come leggerlo e su quali fonti</summary>
        <p>Il cancello è aperto quando nessun marcatore disponibile peggiora o è sfavorevole, con dati minimi (noradrenalina, SOFA e almeno un marcatore di risposta). Si basa sull'idea di «prontezza metabolica»: PCR stabile o in calo, urea/creatinina piatta o in calo, bilancio azotato in miglioramento, fosforo senza calo nuovo, su 24–48 ore, oltre al fabbisogno insulinico. È un'ipotesi di ricerca nuova e non validata, pensata per osservare l'andamento nei pazienti, non per decidere da sola.</p>
        <p>Un solo marcatore sfavorevole ferma l'avanzamento ma non fa tornare indietro; due o più marcatori di risposta in peggioramento, o un peggioramento clinico, riportano subito in fase acuta. Cautela sull'urea/creatinina: sale in modo fisiologico dal giorno 3–4 e dipende da diuretici, sanguinamento digestivo, insufficienza renale e CRRT, per cui nella prima settimana può tenere chiuso il cancello (Haines 2019; Gunst 2019).</p>
        <p class="src">${['cancello', 'vanzanten26', 'arabi26', 'stoppe24', 'haines19', 'gunst19', 'overwater26'].map(x => '• ' + esc(REFS[x])).join('<br>')}</p></details></div>`;
  };

  const gradinoHtml = (dec, p, n, d) => {
    const gr = dec.gr, lt = dec.lt, liv = x => x ? `${x.kcal != null ? fmt(x.kcal) + ' kcal' : '–'}${x.prot != null ? ' · ' + fmt(x.prot, 2) + ' g/kg' : ''}` : '–';
    let h = '';
    if (lt) h += `<div class="tier ${lt.oggi ? 'ok' : 'warn'}"><span class="arr">${lt.oggi ? '✓' : '↩'}</span><div><div class="dn">Ultimo livello tollerato</div><b>${liv(lt)}</b><div class="muted">${lt.oggi ? 'è il livello di oggi' : 'giorno ' + lt.n + (lt.pct != null ? ' · ' + fmt(lt.pct) + '% del REE' : '')}</div></div></div>`;
    if (gr) {
      const tone = { tollerato: 'ok', 'non tollerato': 'bad', incerto: 'warn', presto: 'info' }[gr.esito];
      h += `<div class="tier ${tone}"><span class="arr">${{ tollerato: '✓', 'non tollerato': '✕', incerto: '?', presto: '…' }[gr.esito]}</span><div><div class="dn">Ultimo aumento · giorno ${gr.giorno}</div>
        <b>${gr.kUp ? fmt(gr.da.kcal) + ' → ' + fmt(gr.a.kcal) + ' kcal' : ''}${gr.kUp && gr.pUp ? ' · ' : ''}${gr.pUp ? fmt(gr.da.prot, 2) + ' → ' + fmt(gr.a.prot, 2) + ' g/kg' : ''}</b>
        <div class="muted">${{ tollerato: 'tollerato', 'non tollerato': 'non tollerato', incerto: 'esito incerto (pochi dati)', presto: 'troppo presto: ricontrolla tra 24–48 h' }[gr.esito]}</div></div></div>`;
      if (gr.items.length) h += `<ul class="ck">${gr.items.map(x => `<li class="${x.tipo}"><span class="b">${{ ok: '✓', no: '✕', nd: '•' }[x.tipo]}</span><span>${esc(x.t)}</span></li>`).join('')}</ul>
        <p class="hint">Confronto tra il giorno prima dell'aumento e i giorni successivi (fino a 3). È una lettura descrittiva: la risposta di un singolo paziente a un gradino non è validata come guida alla dose.</p>`;
    } else h += '<p class="muted">Nessun aumento recente di energia o proteine da valutare: appena ne fai uno, qui compare come il paziente lo ha tollerato.</p>';
    return h;
  };

  const rivalHtml = riv => !riv ? '' : `<div class="card"><div class="qh"><span class="qn">${ic('undo', 16)}</span><div><span class="eyebrow">Rivalutazione dopo evento · giorno ${riv.giorno}</span><h3>${esc(riv.eventi.join(', ') || 'Evento acuto')}</h3></div></div>
    <p class="muted" style="margin:0 0 4px">Torna indietro con la nutrizione e rivaluta il quadro. Le voci si spuntano da sole quando inserisci i dati.</p>
    <ul class="ck cols">${riv.items.map(x => `<li class="${x.stato}"><span class="b">${{ ok: '✓', todo: '!', info: 'i', nd: '–' }[x.stato]}</span><span><b>${esc(x.t)}</b><span class="s">${esc(x.s)}</span></span></li>`).join('')}</ul></div>`;

  NT.cruscotto = function (p) {
    const ns = dayNums(p);
    if (!ns.length) return `<div class="card empty">${ic('gauge', 36)}<p><b>Nessuna giornata registrata</b><br>Inserisci la prima giornata: il cruscotto mostrerà fase, traiettoria e consiglio.</p></div>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button><a class="btn full" href="#/p/${p.id}/ingresso">${ic('user', 18)} Valutazione all'ingresso</a>${targets(p) ? '' : '<div class="note">Completa il profilo di rischio (NUTRIC e rialimentazione) per avere i target personalizzati. <a href="#/p/' + p.id + '/edit">Modifica profilo</a></div>'}`;
    const n = ns[ns.length - 1], d = p.days[n], c = derived(p, d), T = targets(p), dec = NT.decisione(p, n, d), st = dec.st, f = st.fase, riv = NT.rivalutazione(p, n, d);
    const ser = fn => ns.map(g => [g, fn(p.days[g], derived(p, p.days[g]))]).filter(q => q[1] != null && isFinite(q[1]));
    const gf = giorniInFase(p);

    /* fase */
    const sug = st.sug;
    const crit = sug.crit.map(x => `<li class="f${x.f}"><span class="ft">${['A', 'S', 'R', '↩'][x.f]}</span>${esc(x.t)}</li>`).join('');
    const azione = f >= 0 && d.fase !== NT.FASI[f] ? `<button class="btn sm primary" data-act="setFaseDay" data-id="${p.id}" data-n="${n}" data-f="${NT.FASI[f]}">Conferma «${NT.FASI[f]}»</button>` : f >= 0 ? '<span class="chip ok">confermata da te</span>' : '';
    const faseCard = `<div class="card phase-hero ${f >= 0 ? 'p' + f : ''}"><span class="eyebrow">Fase di oggi · giornata ${n}</span>
      <div class="ph-big">${f >= 0 ? NT.FASI[f] : 'Da definire'}</div>
      <div class="muted">${f >= 0 ? NT.FASI_SUB[f] + ' · ' + (st.da === 'suggerita' ? 'suggerita dai dati' : st.da === 'impostata' ? 'impostata da te' : st.attesa ? 'mantenuta, in attesa di conferma' : 'riportata dal giorno prima') + ' · da ' + gf + (gf === 1 ? ' giorno' : ' giorni') : 'Inserisci noradrenalina, SOFA e almeno PCR, urea/creatinina o insulina di due giorni per far proporre una fase.'}</div>
      ${st.attesa ? `<div class="attesa">Candidata: <b>${NT.FASI[st.attesa.verso]}</b> · concordanza da ${gg(st.attesa.k)} su ${st.attesa.N} necessari</div>` : ''}
      ${st.rientro ? `<div class="rientro">${ic('undo', 20)}<div><b>Rientro in fase acuta</b><br><span class="muted">Peggioramento dopo una fase di stabilità${st.ev.length ? ': ' + esc(st.ev.map(NT.evNome).join(', ').toLowerCase()) : ''}. Torna all'ultimo livello tollerato e rivaluta (vedi sotto).</span></div></div>` : ''}
      <div style="margin:10px 0 4px">${azione}</div>
      <details class="ins info"><summary>Perché questa fase</summary>${crit ? `<ul class="fcrit">${crit}</ul>` : '<p class="muted">Nessun criterio soddisfatto.</p>'}${sug.mancano.length ? `<p class="hint">Per affinare inserisci: ${sug.mancano.join(', ')}.</p>` : ''}
        <p class="hint">Proxy clinici (SOFA, PCR, insulina, vasopressori, mobilizzazione) da van Zanten 2026 tab. 3 e dal consenso 2023. Non esiste un marcatore validato per riconoscere le fasi: è un'ipotesi di ricerca, la fase resta una tua valutazione. <a href="#/regole">Tutte le regole con la letteratura</a>.</p></details></div>`;

    /* traiettoria */
    const trajCard = `<div class="card"><h3>Traiettoria giorno per giorno</h3><div id="tjbox">${NT.trajSvg(p, n)}</div>${NT.legenda()}<div id="tcInfo" class="tcinfo">${NT.giornoInfo(p, n)}</div>
      <p class="hint">Tocca un giorno per il riepilogo. Le fasce azzurre sono 70–100% del REE e il target proteico del profilo.</p></div>`;

    /* cosa spende e cosa tollera */
    const ul = (fn) => lastVal(p, fn), oggi = n;
    const pcrS = ser((x, y) => x.pcr), pcrPk = pcrS.length ? pcrS.reduce((m, q) => q[1] > m[1] ? q : m, pcrS[0]) : null, pcrL = pcrS.length ? pcrS[pcrS.length - 1] : null;
    const tol = dec.tol, nbL = ul((x, y) => y.nb), ucrL = ul((x, y) => y.bunCr), pcrLast = ul(x => x.pcr);
    const tgtP = dec.targetProt.prot, protTone = c.protKg == null || !tgtP ? 'info' : c.protKg >= tgtP[0] - 0.05 && c.protKg <= tgtP[1] + 0.05 ? 'ok' : 'warn';
    const reeL = ul((x, y) => y.refOggi ? y.refKcal : null), pred = 25 * c.cw;
    const rip = NT.calDaRipetere(p, n), reeRip = !!(reeL && rip && rip.g === reeL[0]);   // l'ultima misura non è affidabile
    const tiles = [
      tileF('Energia / REE', c.pctRee != null ? fmt(c.pctRee) + '%' : '–', `${fmt(c.kcalTot)} kcal · ${c.refLabel}`, c.pctRee == null ? 'info' : f === 0 ? (c.pctRee <= 75 ? 'ok' : 'warn') : c.pctRee >= 70 && c.pctRee <= 105 ? 'ok' : 'warn', ser((x, y) => y.pctRee), c.pctRee, n, oggi),
      tileF('Proteine', c.protKg != null ? fmt(c.protKg, 2) + arrowOf(ser((x, y) => y.protKg)) : '–', `g/kg · ${fmt(d.prot)} g/die`, protTone, ser((x, y) => y.protKg), c.protKg != null && tgtP ? c.protKg / tgtP[0] * 100 : null, n, oggi),
      tileF('REE misurato', reeL ? fmt(reeL[1]) : '–', reeL ? `kcal/die · ${fmt(reeL[1] / c.cw, 1)} kcal/kg${c.rqMis != null ? ' · RQ ' + fmt(c.rqMis, 2) : ''}${reeRip ? ' · <b>da ripetere</b>' : ''}` : 'mai misurato: stima 25 kcal/kg', reeRip ? 'warn' : reeL ? 'ok' : 'info', ser((x, y) => y.refMeasured ? y.refKcal : null), null, reeL ? reeL[0] : null, oggi),
      tileF('Tolleranza metabolica', esc(tol.nome), tol.ih != null || tol.pm != null ? `${tol.ih != null ? fmt(tol.ih, 1) + ' UI/h' : 'insulina n.d.'}${tol.pm != null ? ' · P ' + fmt(tol.pm, 2) + ' mmol/L' : ''}` : 'inserisci insulina (UI/h) e fosforo', tol.tone, ser((x, y) => x.ins_h), null, n, oggi),
      tileF('Bilancio azotato', nbL ? fmt(nbL[1], 1) + arrowOf(ser((x, y) => y.nb)) : '–', nbL ? `g N/die · catabolismo ${nbCat(nbL[1])}` : 'dati insufficienti', !nbL ? 'info' : { normale: 'ok', lieve: 'warn', moderato: 'bad', severo: 'bad' }[nbCat(nbL[1])], ser((x, y) => y.nb), null, nbL ? nbL[0] : null, oggi),
      tileF('Urea / creatinina', ucrL ? fmt(ucrL[1], 1) + arrowOf(ser((x, y) => y.bunCr)) : '–', 'BUN/Cr · atteso 20–35, > 35 catabolismo (Stoppe 2024)', !ucrL ? 'info' : ucrL[1] > 35 ? 'warn' : 'ok', ser((x, y) => y.bunCr), null, ucrL ? ucrL[0] : null, oggi),
      tileF('PCR', pcrLast ? fmt(pcrLast[1]) + arrowOf(pcrS) : '–', pcrPk && pcrL && pcrPk[0] !== pcrL[0] ? `mg/L · picco ${fmt(pcrPk[1])} al g.${pcrPk[0]} (${fmt((pcrL[1] - pcrPk[1]) / pcrPk[1] * 100)}%)` : 'mg/L', !pcrLast ? 'info' : 'info', pcrS, null, pcrLast ? pcrLast[0] : null, oggi),
      tileF('Tolleranza GI', NT.giInt(d) ? 'Intolleranza' : (d.grv != null || d.vomito != null || d.diarrea != null) ? 'Buona' : '–', [d.grv != null ? 'GRV ' + fmt(d.grv) + ' ml' : '', d.vomito != null ? 'vomito ' + d.vomito : '', d.diarrea != null ? 'diarrea ' + d.diarrea : ''].filter(Boolean).join(' · ') || 'nessun dato', NT.giInt(d) ? 'bad' : (d.grv != null || d.vomito != null || d.diarrea != null) ? 'ok' : 'info', ser((x, y) => x.grv), null, n, oggi),
    ].join('');
    const gap = reeL && pred ? `<p class="hint">Per questo paziente la stima di 25 kcal/kg (${fmt(pred)} kcal) ${reeL[1] > pred ? 'sottostima' : 'sovrastima'} il REE misurato di ${fmt(Math.abs(reeL[1] - pred))} kcal (${fmt(Math.abs(reeL[1] - pred) / reeL[1] * 100)}%): le equazioni predittive sono imprecise nel singolo paziente neurocritico (Schmidbauer 2026).</p>` : '';

    /* chi è il paziente */
    const nu = T ? T.nutric : null, rf = refeeding(p), ecoS = ser((x, y) => y.qmlt), ecoD = ecoS.length > 1 ? (ecoS[ecoS.length - 1][1] - ecoS[0][1]) / ecoS[0][1] * 100 : null;
    const chi = `<dl><dt>Sesso · età</dt><dd>${esc(p.sex)} · ${fmt(p.age)} anni</dd><dt>Diagnosi</dt><dd>${esc(p.dx)}${p.politrauma === 'Sì' ? ' · politrauma' : ''}</dd>
      <dt>BMI · peso calc.</dt><dd>${fmt(bmi(p.peso, p.height), 1)} · ${fmt(c.cw, 1)} kg${c.abw ? ' (ABW)' : ''}</dd>
      <dt>NUTRIC</dt><dd>${nu ? nu.score + (nu.high ? ' · alto' : ' · basso') : 'da completare'}</dd><dt>Rialimentazione</dt><dd>${rf.level}</dd><dt>GLIM</dt><dd>${NT.glimTesto(NT.glim(p))}</dd>
      ${ecoS.length ? `<dt>Muscolo (QMLT)</dt><dd>${fmt(ecoS[ecoS.length - 1][1], 1)} mm${ecoD != null ? ' · ' + (ecoD > 0 ? '+' : '') + fmt(ecoD, 1) + '%' : ''}</dd>` : ''}</dl>
      ${T ? `<p class="hint">Target di partenza del protocollo: ${T.kcal[0] === T.kcal[1] ? T.kcal[0] : T.kcal[0] + '–' + T.kcal[1]} kcal/kg, ${T.prot[0] === T.prot[1] ? fmt(T.prot[0], 1) : fmt(T.prot[0], 1) + '–' + fmt(T.prot[1], 1)} g/kg. ${esc(T.note)}</p>` : '<p class="hint">Completa il profilo di rischio per avere i target. <a href="#/p/' + p.id + '/edit">Modifica profilo</a></p>'}<a class="btn full" href="#/p/${p.id}/ingresso">${ic('user', 18)} Valutazione all'ingresso</a>`;

    /* come verifico */
    const pr = NT.prossime(p, n);
    const verifica = `<ul class="ck cols">${pr.map(x => `<li class="${x.tone}"><span class="b">${{ ok: '✓', todo: '!', info: 'i' }[x.tone]}</span><span><b>${esc(x.k)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>
      <p class="hint">Dopo ogni cambio di apporto ricontrolla urea/UCR, fosforo, insulina e tolleranza gastrointestinale entro 24–48 ore, e rivaluta la fase ogni giorno.</p>`;

    return `<div class="pgrid">
      <div class="c5 gf">${qh('activity', 'In che fase si trova', 'Fase e rientri')}${faseCard}</div>
      <div class="c7 gt">${trajCard}</div>
      ${riv ? `<div class="c12">${rivalHtml(riv)}</div>` : ''}
      <div class="c12">${NT.gateHtml(p, n, st)}</div>
      ${NT.giAttivo(d) ? `<div class="c12">${NT.giHtml(p, n, d)}</div>` : ''}
      <div class="c7"><div class="card">${qh('check', 'Che cosa prescrivere', 'Consiglio di oggi')}${NT.decisioneHtml(dec)}<a class="btn full" href="#/p/${p.id}/approccio">${ic('check', 18)} Approccio nutrizionale: tiamina, vitamine, glutammina, Abound</a></div></div>
      <div class="c5"><div class="card">${qh('undo', 'Dove riparto', 'Livello tollerato e ultimo gradino')}${gradinoHtml(dec, p, n, d)}</div></div>
      <div class="c12"><div class="card">${qh('droplet', 'Che cosa spende e che cosa tollera', 'Segnali di oggi')}<div class="tiles">${tiles}</div>${gap}</div></div>
      <div class="c12"><div class="card">${qh('search', 'Come verifico', 'Prossime misure')}${verifica}<a class="btn full" href="#/p/${p.id}/dosare">${ic('flask', 18)} Cosa dosare e quando</a></div></div>
      <div class="c5 gc"><div class="card">${qh('user', 'Chi è il paziente', 'Fenotipo')}${chi}</div></div>
      <div class="c12">${daGuardare(p)}</div></div>`;
  };

  /* ---------- Paziente simulato (per provare l'app) ---------- */
  // Emorragia subaracnoidea, 14 giorni: miglioramento fino al giorno 9, shock settico al giorno 10 con rientro in fase acuta e nuova risalita.
  NT.demo = function () {
    const col = ['nora', 'sofa', 'mobil', 'temp', 'kcal', 'kcal_presc', 'prot', 'propofol', 'pcr', 'creat', 'urea_i', 'uun_tot', 'diuresi', 'p', 'ins_h', 'glic_max', 'grv'];
    const R = [
      [0.15, 9, 'Nessuna', 37.8, 450, 450, 20, 480, 40, 0.7, 28, 14, 2.0, 3.2, 0.5, 180, 20],
      [0.12, 8, 'Nessuna', 38.0, 700, 700, 35, 420, 120, 0.7, 32, 16, 2.2, 3.0, 1.0, 200, 40],
      [0.08, 7, 'Nessuna', 37.6, 900, 900, 55, 360, 210, 0.7, 38, 22, 2.4, 3.1, 1.5, 210, 40],
      [0.05, 6, 'Passiva', 37.4, 1100, 1100, 70, 300, 245, 0.7, 44, 26, 2.6, 3.0, 2.0, 220, 60],
      [0, 5, 'Passiva', 37.2, 1300, 1300, 85, 200, 180, 0.65, 50, 28, 2.8, 3.3, 1.5, 190, 50],
      [0, 4, 'Passiva', 37.0, 1450, 1450, 95, 100, 130, 0.65, 52, 30, 2.6, 3.4, 1.0, 170, 40],
      [0, 4, 'Passiva', 37.1, 1550, 1550, 100, 0, 95, 0.6, 50, 30, 2.4, 3.5, 0.5, 160, 30],
      [0, 3, 'Attiva', 37.0, 1650, 1650, 105, 0, 70, 0.6, 48, 31, 2.4, 3.4, 0.5, 150, 30],
      [0, 3, 'Attiva', 36.9, 1700, 1700, 110, 0, 55, 0.6, 46, 32, 2.4, 3.5, 0.5, 150, 30],
      [0.35, 9, 'Nessuna', 39.1, 1200, 1700, 75, 300, 160, 1.1, 50, 34, 1.2, 2.4, 2.5, 240, 550],
      [0.4, 10, 'Nessuna', 38.8, 600, 1000, 35, 360, 290, 1.5, 72, 30, 0.9, 1.8, 4.5, 280, 700],
      [0.25, 9, 'Nessuna', 38.2, 700, 1000, 40, 240, 270, 1.4, 85, 26, 1.1, 2.1, 3.0, 250, 300],
      [0.1, 7, 'Passiva', 37.6, 1000, 1100, 60, 120, 200, 1.3, 80, 24, 1.6, 2.5, 1.5, 200, 100],
      [0, 6, 'Passiva', 37.3, 1300, 1300, 75, 0, 150, 1.1, 60, 26, 2.0, 2.9, 1.0, 180, 60]];
    const days = {};
    R.forEach((r, i) => {
      const g = i + 1, d = { via: 'SNG', peso: 78, crrt: 'No' };
      col.forEach((k, j) => { if (r[j] != null) d[k] = r[j]; });
      d.urea_f = R[i + 1] ? R[i + 1][10] : r[10];
      if (g === 10) d.ev = 'shock,sepsi';
      d.aki = g === 11 || g === 12 ? 'Sì, senza CRRT' : 'No';
      d.braden = [12, 12, 13, 14, 14, 15, 15, 16, 16, 11, 10, 11, 13, 14][g - 1];
      if (g >= 6) { d.lpp = g >= 10 ? 'Stadio 2' : 'Stadio 1'; d.lpp_n = 1; d.lpp_sede = 'sacro'; d.lpp_origine = 'Insorta in degenza'; } else d.lpp = 'Nessuna';
      d.cosc = g <= 4 || (g >= 10 && g <= 12) ? 'Sedazione profonda o coma' : g === 8 || g === 9 ? 'Sveglio e collaborante' : 'Risvegliabile';
      if (g === 11) { d.vomito = 2; d.distens = 'Sì'; }
      if (g === 6) { d.sosp_h = 4; d.sosp_m = 'proc'; }
      if (g === 10) { d.sosp_h = 10; d.sosp_m = 'emod'; }
      if (g === 11) { d.sosp_h = 8; d.sosp_m = 'gi,emod'; }
      if (g === 12) { d.sosp_h = 3; d.sosp_m = 'gi'; }
      d.k = g >= 10 && g <= 12 ? 3.4 : 4.1; d.mg = 1.9;
      if ([3, 7, 13].includes(g)) Object.assign(d, { ree_ic: g === 3 ? 1650 : g === 7 ? 1720 : 2050, cal_pre: 'Sì', cal_via: 'Tubo endotracheale', cal_modo: 'Controllata', cal_fio2: 40, cal_peep: 6, cal_durata: 25, cal_steady: 'Sì', cal_uso: 'Sì' });
      if (g === 7 || g === 14) d.polpaccio = g === 7 ? 37 : 36;
      if (g === 4 || g === 11) {
        const f = g === 4 ? 1 : 0.85;       // la seconda misura mostra una perdita di circa il 15%
        for (const l of ['d', 's']) for (const i2 of [1, 2, 3]) { const dj = (i2 - 2) * 0.12; d[`e${l}_rf${i2}`] = +(12.5 * f + dj).toFixed(2); d[`e${l}_vi${i2}`] = +(9.0 * f + dj).toFixed(2); d[`e${l}_csa${i2}`] = +(3.4 * f * f + dj / 4).toFixed(2); }
        d.eco_edema = g === 4 ? '0' : '1'; d.eco_dist = 22;
      }
      // pannello del protocollo di misura ai giorni 3, 7, 10 e 14 (valori inventati, solo per provare la pagina Esami)
      const orm = { 3: [24, 18, 2.0, 1.0, 0.9, 11.5, 0.8], 7: [20, 14, 2.2, 1.0, 1.2, 8.0, 1.2], 10: [31, 20, 1.6, 0.8, 0.7, 14.0, 0.6], 14: [22, 12, 1.9, 0.9, 2.1, 9.0, 1.1] }[g];
      if (orm) ['cortisolo', 'acth', 'ft3', 'ft4', 'tsh', 'neut', 'linf'].forEach((k, j) => { d[k] = orm[j]; });
      d._m = { t: Date.now(), o: '' };
      days[g] = d;
    });
    return { id: 'demo-sah', code: 'ESEMPIO-SAH', demo: true, sex: 'M', age: 64, height: 172, peso: 78, dx: 'Emorragia subaracnoidea',
      apache: 21, sofa: 9, comorb: 1, giorniPre: 0, peso_tipo: 'Misurato', peso_ab: 79, peso_ab_mesi: 6, polpaccio: 38, edema: 'No', days, pu: Date.now(), updated: Date.now() };
  };

  /* ---------- Pagine in arrivo: per ora riusano i contenuti già presenti, nello stesso ordine ---------- */
  const misure = p => { const h = tabMisure(p), i = h.indexOf('<!--eco-->'), j = h.indexOf('<h2>Procedure'), k = h.indexOf('<!--procEco-->');
    return { cal: h.slice(0, i), eco: h.slice(i + 10, j), procCal: h.slice(j, k), procEco: h.slice(k + '<!--procEco-->'.length) }; };
  const foglioCal = () => `<div class="card">${qh('flask', 'Foglio operativo', 'Calorimetria con il Q-NRG+')}
    <p class="muted" style="margin:0 0 10px">Una pagina da tenere al letto, con i controlli nell'ordine di esecuzione: prima, preparazione dello strumento, collegamento, durante, dopo. Le voci contrassegnate con ◇ riguardano un eventuale studio osservazionale: <b>ignorale se il paziente non è arruolato</b>.</p>
    <div class="btns"><a class="btn primary" href="assets/fogli/calorimetria_qnrg.pdf" download="Calorimetria_Q-NRG_foglio_operativo.pdf">${ic('download', 18)} Scarica il PDF</a><a class="btn" href="assets/fogli/calorimetria_qnrg.html" target="_blank" rel="noopener">${ic('file', 18)} Apri la versione stampabile</a></div></div>`;
  NT.foglioCal = foglioCal;
  NT.misure = misure;

  // Azioni dei pulsanti del cruscotto (registrate dall'app dopo la definizione di ACTIONS)
  NT.azioni = {
    tcDay: t => { const p = db.patients.find(q => q.id === t.dataset.id), g = +t.dataset.day, box = document.getElementById('tcInfo'), tj = document.getElementById('tjbox');
      if (!p || !box || !tj) return; tj.innerHTML = NT.trajSvg(p, g); box.innerHTML = NT.giornoInfo(p, g); },
    demo: () => { if (db.patients.some(q => q.demo)) return; const p = NT.demo(); db.patients.push(p); save(); location.hash = '#/p/' + p.id; },
    setFaseDay: t => { const p = db.patients.find(q => q.id === t.dataset.id), d = p && p.days[t.dataset.n]; if (!d) return; d.fase = t.dataset.f; d._m = { t: Date.now(), o: db.operatore || '' }; savePatient(p); render(); },
    pickm: t => { const f = t.closest('form'), el = f.elements[t.dataset.k], set = new Set(String(el.value).split(',').filter(Boolean)); set.has(t.dataset.v) ? set.delete(t.dataset.v) : set.add(t.dataset.v);
      el.value = [...set].join(','); t.classList.toggle('on', set.has(t.dataset.v)); el.dispatchEvent(new Event('input', { bubbles: true })); },
  };
})();
