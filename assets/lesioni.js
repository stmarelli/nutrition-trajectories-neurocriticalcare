/* Cute e lesioni da decubito: valutazione durante la degenza, con lo schema illustrato della stadiazione NPIAP 2016.
   Dati della giornata: scala di Braden, stadio più avanzato, numero, origine (presente all'ingresso o insorta in degenza) e sedi.
   Stadiazione: poster NPIAP 2016 (testo ufficiale letto). Raccomandazioni nutrizionali: linea guida internazionale EPUAP/NPIAP/PPPIA 2019 (raccomandazioni 4.6, 4.7, 4.10, testo primario letto):
   valgono per adulti con lesione e malnutrizione o a rischio, non sono specifiche per il paziente critico instabile e non sostituiscono gli obiettivi di fase. */
(function () {
  'use strict';
  const NT = window.NT;
  // Gravità per confrontare due valutazioni: la lesione profonda e la non stadiabile sono lesioni a tutto spessore o evolutive, quindi contano come uno stadio 3
  NT.LPP_RANK = { 'Nessuna': 0, 'Stadio 1': 1, 'Stadio 2': 2, 'Lesione profonda (DTPI)': 3, 'Non stadiabile': 3, 'Stadio 3': 3, 'Stadio 4': 4 };
  const SEDE = { sacro: 'sacro', talloni: 'talloni', trocanteri: 'trocanteri', ischi: 'ischi', occipite: 'occipite', dispositivo: 'da dispositivo', altro: 'altra sede' };

  NT.lppStat = function (p) {
    const ns = dayNums(p), tr = NT.traiettoria(p);
    const val = ns.map((g, i) => ({ g, d: p.days[g], t: tr[i] })).filter(r => r.d.lpp != null || r.d.braden != null).map(r => ({ g: r.g, braden: r.d.braden != null ? r.d.braden : null, stadio: r.d.lpp != null ? r.d.lpp : null,
      rank: r.d.lpp != null ? (NT.LPP_RANK[r.d.lpp] != null ? NT.LPP_RANK[r.d.lpp] : 0) : null, n: r.d.lpp_n, origine: r.d.lpp_origine, sedi: String(r.d.lpp_sede || '').split(',').filter(Boolean), t: r.t }));
    const conLesione = val.filter(v => v.rank != null), u = val.length ? val[val.length - 1] : null, ul = conLesione.length ? conLesione[conLesione.length - 1] : null;
    const pr = conLesione.length > 1 ? conLesione[conLesione.length - 2] : null;
    return { val, u, ul, pr, nuova: conLesione.some(v => v.rank > 0 && v.origine === 'Insorta in degenza') };
  };

  NT.lppLetture = function (p, st) {
    const out = [], add = (tone, k, t) => out.push({ tone, k, t });
    if (!st.val.length) { add('info', 'Nessuna valutazione della cute', 'Inserisci la scala di Braden e l\'eventuale lesione nella giornata (sezione «Cute e lesioni da decubito»). La pelle si guarda ogni giorno, insieme al muscolo: la perdita di tessuto e la fase vanno di pari passo.'); return out; }
    const ul = st.ul, b = [...st.val].reverse().find(v => v.braden != null);
    if (b) add(b.braden <= 12 ? 'todo' : b.braden <= 14 ? 'info' : b.braden <= 18 ? 'info' : 'ok', `Braden ${b.braden} (giorno ${b.g}): rischio ${b.braden <= 9 ? 'molto alto' : b.braden <= 12 ? 'alto' : b.braden <= 14 ? 'moderato' : b.braden <= 18 ? 'lieve' : 'non a rischio'}`,
      'Fasce da StatPearls (6–23, più basso = più rischio); AHRQ considera a rischio un punteggio ≤ 18. È un indicatore di rischio, non una diagnosi: ricalcolalo a ogni cambio di condizioni.');
    if (ul && ul.rank > 0) {
      const sedi = ul.sedi.length ? ' · ' + ul.sedi.map(k => SEDE[k] || k).join(', ') : '';
      add(ul.rank >= 3 ? 'todo' : 'info', `${ul.stadio}${ul.n != null && ul.n > 1 ? ` (${ul.n} lesioni)` : ''} al giorno ${ul.g}${sedi}`, 'Valuta pressione e scarico, taglio e attrito, microclima e umidità, e lo stato nutrizionale.');
      if (st.nuova) add('todo', 'Lesione insorta in degenza', 'Una lesione che compare durante il ricovero va segnalata e riesaminata: rivedi superfici, cambi di posizione, dispositivi (tubi, collare, sondino) e apporto nutrizionale.');
      if (st.pr && ul.rank > st.pr.rank) add('todo', `Peggiorata: da ${st.pr.stadio} (giorno ${st.pr.g}) a ${ul.stadio} (giorno ${ul.g})`, 'Cerca la causa: nuova instabilità emodinamica, edema, incontinenza, immobilità, apporto insufficiente.');
      if (ul.stadio === 'Lesione profonda (DTPI)') add('info', 'Lesione profonda: può evolvere in fretta', 'Dolore e variazioni di temperatura precedono il colore; può mostrare in pochi giorni l\'estensione reale o risolversi senza perdita di tessuto. Rivaluta a breve (NPIAP 2016).');
      if (ul.stadio === 'Non stadiabile') add('info', 'Non stadiabile: la base è coperta', 'Si stadia solo dopo aver rimosso slough o escara; un\'escara stabile (secca, aderente, senza eritema né fluttuazione) su un tallone o su un arto ischemico non va ammorbidita né rimossa (NPIAP 2016).');
      const fase = ul.t && ul.t.fase >= 0 ? ul.t.fase : -1;
      if (ul.rank >= 2 && fase === 0) add('info', 'Nutrizione e lesione in fase acuta', 'Le raccomandazioni nutrizionali per le lesioni (30–35 kcal/kg, 1,2–1,5 g/kg) valgono per adulti malnutriti o a rischio e non sono specifiche per il paziente critico instabile: in fase acuta o in rientro prevalgono gli obiettivi di fase (energia ≈ 70% del REE, proteine contenute). Priorità: pressione, microclima, controllo del danno.');
      else if (ul.rank >= 2 && fase >= 1) add('info', 'Nutrizione e lesione con paziente stabile', 'Con la fase stabile e tollerata si può avvicinare l\'apporto ai riferimenti della linea guida per le lesioni (30–35 kcal/kg/die, 1,2–1,5 g/kg/die; per stadio ≥ 2 supplementi ipercalorici e iperproteici con arginina, zinco e antiossidanti nei malnutriti o a rischio), compatibilmente con tolleranza, rene (con AKI senza CRRT il tetto è 0,8 g/kg) e decisione clinica.');
    } else if (ul) add('ok', 'Nessuna lesione da decubito', `Ultima valutazione al giorno ${ul.g}. Continua la valutazione quotidiana della cute.`);
    return out;
  };

  /* ---------- Schema illustrato della stadiazione (disegno originale, non una fotografia) ---------- */
  // Sezione schematica: epidermide, derma, tessuto adiposo, fascia e muscolo, osso; la lesione è una tacca di profondità crescente
  const STR = [['#e8b88a', 5, 'epidermide'], ['#f0a8a0', 15, 'derma'], ['#f7e08a', 26, 'tessuto adiposo'], ['#b5493f', 28, 'fascia e muscolo'], ['#e9e6dc', 16, 'osso']];
  function sezione(tipo) {
    const x = 6, w = 108, top = 18, H = STR.reduce((s, l) => s + l[1], 0), cx = 60;
    let y = top, g = `<rect x="0" y="0" width="120" height="${top + H + 6}" rx="6" fill="#fbf7f1"/>`;
    for (const [c, h] of STR) { g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; y += h; }
    const Y = d => top + d;                                                              // profondità dalla superficie (px)
    const tacca = (prof, larg, fondo) => `<path d="M${cx - larg / 2},${Y(0)} L${cx - larg / 2 + 6},${Y(prof)} L${cx + larg / 2 - 6},${Y(prof)} L${cx + larg / 2},${Y(0)} Z" fill="${fondo}" stroke="#7a2e26" stroke-width="1"/>`;
    if (tipo === 1) g += `<rect x="${cx - 24}" y="${Y(0) - 1}" width="48" height="5" fill="#d6332b"/><text x="${cx}" y="12" text-anchor="middle" font-size="8" fill="#7a2e26">eritema</text>`;
    if (tipo === 2) g += tacca(10, 38, '#e8574f');
    if (tipo === 3) g += tacca(46, 46, '#cf4a42');
    if (tipo === 4) g += tacca(78, 52, '#a63a33') + `<rect x="${cx - 14}" y="${Y(74)}" width="28" height="5" fill="#e9e6dc" stroke="#7a2e26" stroke-width=".6"/>`;
    if (tipo === 5) g += tacca(46, 46, '#6b5a2a') + `<rect x="${cx - 23}" y="${Y(0) - 2}" width="46" height="9" rx="2" fill="#3b2f1c"/><text x="${cx}" y="${Y(0) - 5}" text-anchor="middle" font-size="9" fill="#7a2e26">?</text>`;
    if (tipo === 6) g += `<ellipse cx="${cx}" cy="${Y(52)}" rx="26" ry="13" fill="#5b2a63" opacity=".88"/><text x="${cx}" y="12" text-anchor="middle" font-size="8" fill="#5b2a63">cute integra</text>`;
    return `<svg viewBox="0 0 120 ${top + H + 6}" role="img" aria-hidden="true">${g}</svg>`;
  }
  const SCHEMA = [
    [1, 'Stadio 1', 'Eritema non sbiancabile', 'Cute integra con area di eritema che non sbianca premendo; nella pelle scura può apparire diverso. Prima del colore possono cambiare sensibilità, temperatura o consistenza. Il viola o il marrone fa pensare a lesione profonda.'],
    [2, 'Stadio 2', 'Perdita parziale con derma esposto', 'Letto della lesione vitale, rosa o rosso e umido, oppure vescicola a contenuto sieroso integra o rotta. Non si vedono grasso né tessuti profondi, né slough o escara. Non è un danno da umidità, da adesivi o una ferita traumatica.'],
    [3, 'Stadio 3', 'Perdita a tutto spessore della cute', 'Si vede il tessuto adiposo; spesso tessuto di granulazione e bordi arrotolati; possibili slough, escara, scollamenti e tunnel. Fascia, muscolo, tendine, legamento, cartilagine e osso non sono esposti.'],
    [4, 'Stadio 4', 'Perdita di cute e tessuto', 'Fascia, muscolo, tendine, legamento, cartilagine o osso esposti o palpabili direttamente; spesso slough o escara, bordi arrotolati, scollamenti e tunnel.'],
    [5, 'Non stadiabile', 'Base coperta', 'Perdita a tutto spessore la cui profondità non si conferma perché la base è coperta da slough o escara: tolti questi si rivela uno stadio 3 o 4. Un\'escara stabile su tallone o arto ischemico non si rimuove.'],
    [6, 'Lesione profonda (DTPI)', 'Area viola o marrone persistente', 'Cute integra o no, con area rosso scuro, marrone o viola che non sbianca, oppure vescica ematica. Nasce al piano osso-muscolo per pressione e taglio, con dolore e variazione di temperatura prima del colore; può evolvere in fretta o risolversi senza perdita di tessuto.'],
  ];
  NT.lppSchema = () => `<div class="lppgrid">${SCHEMA.map(([t, nome, sub, testo]) => `<figure class="lppfig">${sezione(t)}<figcaption><b>${esc(nome)}</b><span class="muted"> · ${esc(sub)}</span><p>${esc(testo)}</p></figcaption></figure>`).join('')}</div>
    <div class="legend">${STR.map(([c, , n]) => `<span><i style="background:${c};border:1px solid var(--line2)"></i>${n}</span>`).join('')}</div>
    <p class="hint">Disegno schematico di una sezione della cute e dei tessuti sottostanti, con profondità crescente. Le definizioni seguono il sistema di stadiazione NPIAP 2016. Non sono immagini cliniche: la stadiazione si fa sul paziente, e non si usa il termine «lesione da pressione» per danni da umidità, da adesivi o ferite traumatiche.</p>`;

  // Nota di prevenzione (linea guida 2019, Quick Reference Guide e documento sul riposizionamento, testi letti; parafrasi, non riproduzione)
  NT.PREVENZIONE = [
    ['Riposizionamento individualizzato, non uno schema fisso: la frequenza dipende da mobilità e capacità di muoversi da soli, tolleranza di cute e tessuti, condizioni generali, obiettivi di cura e comfort; si cercano scarico di tutte le prominenze ossee e tecniche di movimentazione che riducono attrito e taglio (raccomandazioni 5.1–5.6; la 5.1 è forte, evidenza B1).'],
    ['Posizione: decubito laterale a 30° meglio del laterale a 90° (5.8); testata del letto il più bassa possibile, fino a un massimo di 30° quando serve (5.9): oltre i 30° la pressione su sacro e coccige aumenta. Un massimo di 30° è coerente con la testata ≥ 30° del protocollo di reparto per la nutrizione enterale: non oltre quanto serve. Evitare il decubito prono prolungato se non necessario (5.10).'],
    ['Paziente critico instabile: giri lenti e graduali, per dare tempo a emodinamica e ossigenazione di stabilizzarsi (5.17, buona pratica); se è troppo instabile per un programma regolare, piccoli spostamenti frequenti del corpo in aggiunta (5.18, evidenza C).'],
    ['Talloni: sospendere il tallone con un dispositivo dedicato o un cuscino, con scarico completo e senza pressione su tendine d\'Achille e vena poplitea (6.2, forte, B1); una medicazione profilattica è un\'aggiunta (6.4).'],
    ['Superfici: sceglierle in base a immobilità, microclima e taglio, peso, numero, gravità e sede delle lesioni e rischio (7.1); materasso in schiuma reattiva monostrato ad alta specifica rispetto a una schiuma standard (7.4, B1); valutare un materasso ad aria reattivo (7.5) o a pressione alternata (7.7).'],
    ['Dispositivi (tubo, sondino, collare, fissaggi): scegliere misura e forma corrette, controllare la tensione dei fissaggi, esaminare la cute sotto e intorno ai dispositivi, ruotarli o riposizionarli, rimuoverli appena possibile e usare una medicazione profilattica sotto il dispositivo (8.1–8.5).'],
    ['Cute: valutazione completa appena possibile dopo l\'ammissione e a ogni valutazione del rischio (2.1); distinguere l\'eritema sbiancabile da quello non sbiancabile (2.3).'],
  ];

  /* ---------- Sezione della pagina Muscolo ---------- */
  NT.lppHtml = function (p) {
    const st = NT.lppStat(p), lett = NT.lppLetture(p, st);
    const chipS = r => r == null ? 'mute' : r >= 3 ? 'bad' : r >= 2 ? 'warn' : r >= 1 ? 'info' : 'ok';
    const righe = st.val.slice().reverse().map(v => `<tr data-act="go" data-to="#/p/${p.id}/d/${v.g}"><td>${v.g}</td><td>${v.t && v.t.fase >= 0 ? `<i class="dph p${v.t.fase}" title="${NT.FASI[v.t.fase]}"></i>` : ''}</td><td>${v.braden != null ? v.braden : '–'}</td><td>${v.stadio != null ? `<span class="chip ${chipS(v.rank)}">${esc(v.stadio)}</span>` : '–'}</td><td>${v.n != null ? v.n : '–'}</td><td style="text-align:left;white-space:normal">${esc(v.sedi.map(k => SEDE[k] || k).join(', ') || '–')}${v.origine === 'Insorta in degenza' ? ' · <b>insorta in degenza</b>' : ''}</td></tr>`).join('');
    return `<div class="card">${NT.qh('layers', 'Pelle e tessuti', 'Cute e lesioni da decubito')}
      <ul class="ck">${lett.map(x => `<li class="${x.tone}"><span class="b">${{ ok: '✓', todo: '!', info: 'i' }[x.tone]}</span><span><b>${esc(x.k)}</b><span class="s">${esc(x.t)}</span></span></li>`).join('')}</ul>
      ${st.val.length ? `<div class="scroll"><table class="nu-d"><thead><tr><th>G.</th><th>Fase</th><th>Braden</th><th>Stadio</th><th>N.</th><th>Sedi e origine</th></tr></thead><tbody>${righe}</tbody></table></div><p class="hint">Tocca una riga per aprire la giornata.</p>` : ''}
      <details class="ins info"><summary>Come stadiare: schema illustrato (NPIAP 2016)</summary>${NT.lppSchema()}</details>
      <details class="ins info"><summary>Prevenzione: superfici e posizionamenti (nota)</summary>
        <ul class="rl">${NT.PREVENZIONE.map(r => `<li>${NT.REG.chip('fonte')}${esc(r[0])}</li>`).join('')}</ul>
        <p class="hint">Indicazioni della linea guida generale 2019 (EPUAP, NPIAP, PPPIA), non specifiche per la terapia intensiva neurologica: tempi di rotazione, superfici e posizione della testata dipendono dalla situazione (pressione intracranica, instabilità emodinamica) e dal protocollo infermieristico del reparto. Non è un tema nutrizionale: è qui come promemoria insieme alla cute.</p>
        <p class="src">${['epuap19qrg'].map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>
      <details class="ins info"><summary>Nutrizione e lesioni: che cosa dice la linea guida</summary>
        <p>Linea guida internazionale 2019 (EPUAP, NPIAP, PPPIA), per adulti con lesione da decubito malnutriti o a rischio di malnutrizione: 30–35 kcal/kg/die (raccomandazione 4.6) e 1,2–1,5 g/kg/die di proteine (4.7); per le lesioni di stadio 2 o superiore, supplementi orali o formula enterale ipercalorici e iperproteici con arginina, zinco e antiossidanti (4.10). Nel documento non c'è una dimostrazione che più proteine riducano l'incidenza delle lesioni, e per il paziente critico rimanda a ASPEN (1,2 g/kg/die) ed ESPEN (1,3 g/kg/die, raggiunti progressivamente) come evidenza indiretta. Per questo nell'app gli obiettivi di fase vengono prima, e i riferimenti per le lesioni si avvicinano solo con paziente stabile e tollerante.</p>
        <p class="src">${['npiap16', 'epuap19', 'statpearls', 'ahrq'].map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details></div>`;
  };
})();
