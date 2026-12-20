/* Pagina «Esami»: le traiettorie di esami e marcatori con un cursore comune, sullo sfondo delle fasi e degli eventi acuti; asse endocrino; lettura delle tendenze.
   Cursore: toccando o trascinando su un grafico si sceglie la giornata e tutti i grafici mostrano il valore di quel giorno (o l'ultimo disponibile, con il suo giorno).
   Qui non ci sono intervalli «normali», salvo le linee già usate altrove nell'app: valgono quelli del laboratorio. */
(function () {
  'use strict';
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });
  const uno = (id, title, unit, dec, get) => ({ id, title, unit, dec, series: [{ n: title, cls: 's1', get: get || (d => d[id]) }] });

  // Grafici che non sono nel catalogo generale (CHARTS in index.html)
  const EXTRA = [
    uno('sofa', 'SOFA', '', 0), uno('temp', 'Temperatura massima', '°C', 1),
    uno('nlr', 'Neutrofili / linfociti (NLR)', '', 1, d => pos(d.neut) && pos(d.linf) ? d.neut / d.linf : null),
    uno('ca', 'Calcio totale', 'mg/dl', 1), uno('insh', 'Insulina: velocità massima', 'UI/h', 1, d => d.ins_h),
    { id: 'ast', title: 'AST e ALT', unit: 'U/L', dec: 0, series: [{ n: 'AST', cls: 's1', get: d => d.ast }, { n: 'ALT', cls: 's2', get: d => d.alt }] },
    uno('cortisolo', 'Cortisolo del mattino', 'µg/dl', 1), uno('acth', 'ACTH', 'pg/ml', 0), uno('ft3', 'fT3', 'pg/ml', 1), uno('ft4', 'fT4', 'ng/dl', 2), uno('tsh', 'TSH', 'µUI/ml', 2),
    uno('vitd', '25-OH vitamina D', 'ng/ml', 0), uno('folati', 'Folati', 'ng/ml', 1), uno('b12', 'Vitamina B12', 'pg/ml', 0),
  ];
  // Gruppi della pagina: identificativo, titolo breve per il pulsante, titolo, grafici
  const GRUPPI = [
    ['quadro', 'Quadro', 'Quadro clinico', ['sofa', 'nora', 'temp']],
    ['infiammazione', 'Infiammazione', 'Infiammazione e risposta', ['pcr', 'nlr', 'alb', 'igf1']],
    ['azoto', 'Azoto', 'Metabolismo azotato', ['nb', 'urea', 'ucr', 'creat']],
    ['elettroliti', 'Elettroliti', 'Elettroliti e rialimentazione', ['p', 'k', 'mg', 'na', 'na_ega', 'ca']],
    ['glicemia', 'Glicemia e fegato', 'Glicemia, lipidi e fegato', ['glic', 'ins', 'insh', 'tg', 'ast']],
    ['endocrino', 'Ormoni', 'Asse endocrino', ['cortisolo', 'acth', 'ft3', 'ft4', 'tsh']],
    ['vitamine', 'Vitamine', 'Vitamine', ['vitd', 'folati', 'b12']],
  ];
  const ORMONI = ['cortisolo', 'acth', 'ft3', 'ft4', 'tsh'];

  // Asse endocrino: regole con l'etichetta della fonte; compaiono qui e nella scheda «Regole e letteratura»
  NT.ENDO = [
    ['Che cosa ci si aspetta', [
      R('fonte', 'Fase acuta (prime ore e giorni): T3 in calo rapido senza aumento del TSH («sindrome da T3 bassa»), IGF-1 basso, cortisolo alto. Una parte del calo della T3 è dovuta al digiuno.', ['vdb16']),
      R('fonte', 'Fase prolungata (settimane): secrezione di GH, TSH e ACTH ridotta, con IGF-1 e ormoni tiroidei bassi; il cortisolo resta alto con ACTH basso, soprattutto perché viene eliminato meno.', ['vdb16']),
      R('fonte', 'Un TSH sopra il normale può precedere la ripresa.', ['vdb16']),
    ]],
    ['Cortisolo e ACTH', [
      R('fonte', 'ACTH basso con cortisolo alto è un andamento atteso nel malato critico, già nella prima settimana.', ['vdb23']),
      R('fonte', 'Con CBG e albumina ridotte l\'incremento del cortisolo totale al test con ACTH risulta basso in modo ingannevole: per gli autori la diagnosi di insufficienza surrenalica «relativa» fondata su quel test nello shock settico è errata.', ['vdb23']),
    ]],
    ['Nel neurocritico', [
      R('fonte', 'Trauma cranico grave: insufficienza surrenalica secondaria acuta in circa il 50% dei casi e deficit acuto di GH in quasi il 20%; anche nell\'emorragia subaracnoidea le disfunzioni ipofisarie acute sono frequenti.', ['vespa13']),
      R('fonte', 'Etomidato, propofol e barbiturici sono associati a più disfunzioni dell\'asse ipotalamo-ipofisi-surrene. Nell\'emorragia subaracnoidea con ipotensione che non risponde ai vasopressori è descritta un\'insufficienza surrenalica relativa.', ['vespa13']),
    ]],
    ['Nell\'app', [
      R('mis', 'Cortisolo, ACTH, fT3, fT4, TSH ed emocromo con formula ai giorni 3, 7, 10, 14, con il prelievo del mattino (05:00–08:00); IGF-1 ai giorni 3–5 e 10–14.', ['manuale']),
      R('app', 'Nessuna soglia e nessun suggerimento di terapia: valgono gli intervalli del laboratorio. Questi esami non guidano la prescrizione nutrizionale.'),
    ]],
  ];
  NT.ENDO_DIFF = 'Test di stimolo con ACTH: Vespa 2013 lo usa per riconoscere l\'insufficienza surrenalica relativa; Langouche 2023 ritiene errata quella diagnosi, fondata sull\'incremento del cortisolo totale, nello shock settico.';

  const definizione = id => EXTRA.find(c => c.id === id) || CHARTS.find(c => c.id === id);

  // Valore di ogni serie alla giornata g; se quel giorno manca, l'ultimo precedente con il suo giorno
  function lettura(x, g) {
    return x.series.map(s => {
      const q = s.pts.filter(q => q[0] <= g).pop();
      return (x.multi ? s.n + ' ' : '') + (q ? fmt(q[1], x.dec) + (x.unit ? ' ' + x.unit : '') + (q[0] !== g ? ` (g.${q[0]})` : '') : '–');
    }).join(' · ');
  }
  // La riga fissa sopra i grafici: giorno scelto, fase ed eventi
  function contesto(v, g) {
    const d = v.p.days[g], f = v.fasi[g], ev = d ? NT.eventiDi(d) : [];
    if (!d) return `<b>Giorno ${g}</b> <span class="muted">giornata non inserita</span>`;
    return `<b>Giorno ${g}</b> ${f >= 0 ? `<span class="chip ph${f}">${NT.FASI[f]}</span>` : ''}${ev.length ? `<span class="evt">! ${esc(ev.map(NT.evNome).join(', '))}</span>` : ''}`;
  }

  let vista = null;   // dati della pagina disegnata, usati dal cursore

  NT.esamiGiorno = function (g) {
    if (!vista) return;
    g = Math.min(vista.ultimo, Math.max(vista.primo, g));
    document.querySelectorAll('.sync[data-id]').forEach(card => {
      const x = vista.dati[card.dataset.id], svg = card.querySelector('svg'); if (!x || !svg) return;
      const { x0, x1, a, b } = svg.dataset, X = +a + (g - x0) / (x1 - x0) * (b - a), linea = svg.querySelector('.cur');
      linea.setAttribute('x1', X); linea.setAttribute('x2', X);
      card.querySelector('.ro').textContent = lettura(x, g);
    });
    const barra = document.getElementById('curbar'); if (barra) barra.innerHTML = contesto(vista, g);
  };
  function muovi(e) {
    const svg = e.target.closest && e.target.closest('.sync svg'); if (!svg) return;
    const r = svg.getBoundingClientRect(), { x0, x1, a, b } = svg.dataset, px = (e.clientX - r.left) * svg.viewBox.baseVal.width / r.width;
    NT.esamiGiorno(Math.round(+x0 + (Math.min(+b, Math.max(+a, px)) - a) / (b - a) * (x1 - x0)));
  }
  document.addEventListener('pointerdown', muovi);
  document.addEventListener('pointermove', muovi);

  const riga = r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`;
  function infoOrmoni(p) {
    const inseriti = dayNums(p).some(g => ORMONI.some(k => p.days[g][k] != null));
    return `<div class="card">${inseriti ? '' : '<p class="dx">Pannello non ancora inserito. Nel protocollo di misura: giorni 3, 7, 10 e 14.</p>'}<details class="ins info"><summary>Come leggere l'asse endocrino</summary>`
      + NT.ENDO.map(([t, rr]) => `<p><b>${esc(t)}</b></p><ul class="rl">${rr.map(riga).join('')}</ul>`).join('')
      + `<p><b>Dove le fonti non coincidono</b></p><p class="dx">${esc(NT.ENDO_DIFF)}</p>`
      + `<p class="src">${[...new Set(NT.ENDO.flatMap(b => b[1].flatMap(r => r.src)))].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details></div>`;
  }

  NT.esami = function (p) {
    const ns = dayNums(p);
    vista = null;
    if (!ns.length) return `<div class="card">${NT.qh('flask', 'Esami', 'Nessuna giornata')}<p>Le traiettorie compaiono dopo aver inserito almeno una giornata.</p>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button></div>` + infoOrmoni(p);
    const giorni = ns.map(n => [n, p.days[n], derived(p, p.days[n])]), primo = ns[0], ultimo = ns[ns.length - 1];
    const tr = NT.traiettoria(p).filter(x => x.fase >= 0), fasi = Object.fromEntries(tr.map(x => [x.n, x.fase]));
    const asse = ns.length > 1 ? [primo, ultimo] : [primo - 1, primo + 1];
    const sfondo = tr.map(x => [x.n, 'pb' + x.fase]), eventi = ns.filter(n => NT.eventiDi(p.days[n]).length);
    vista = { p, primo, ultimo, fasi, dati: {} };

    const grafico = id => {
      const ch = definizione(id);
      const series = ch.series.map(s => ({ n: s.n, cls: s.cls, dash: s.dash, pts: giorni.map(([n, d, c]) => [n, s.get(d, c)]).filter(q => q[1] != null && q[1] !== '' && isFinite(q[1])) })).filter(s => s.pts.length);
      if (!series.length) return '';
      const x = vista.dati[id] = { series, unit: ch.unit, dec: ch.dec != null ? ch.dec : 1, multi: ch.series.length > 1 };   // con più voci serve il nome (es. glicemia media o massima)
      return `<div class="card chart sync${x.multi ? ' multi' : ''}" data-id="${id}"><div class="head"><h3>${esc(ch.title)}</h3><span class="muted ro">${esc(lettura(x, ultimo))}</span></div>`
        + `${lineChart({ title: ch.title, unit: ch.unit, dec: ch.dec, series, x: asse, cur: ultimo, bg: sfondo, marks: eventi, lines: typeof ch.lines === 'function' ? ch.lines(p) : ch.lines, band: ch.band ? ch.band(p) : null })}</div>`;
    };
    const gruppi = GRUPPI.map(([id, breve, titolo, ids]) => {
      const carte = ids.map(grafico).join(''), extra = id === 'endocrino' ? infoOrmoni(p) : '';
      return carte || extra ? { id, breve, html: `<h2 id="e-${id}">${titolo}</h2>${carte ? `<div class="cgrid">${carte}</div>` : ''}${extra}` } : null;
    }).filter(Boolean);
    const pulsanti = gruppi.concat({ id: 'lettura', breve: 'Lettura' }).map(g => `<button type="button" class="chipb" data-act="goto" data-to="e-${g.id}">${g.breve}</button>`).join('');

    return `<div class="esami"><div class="chips-row">${pulsanti}</div>
      <p class="hint">Tocca o trascina su un grafico per scegliere il giorno. Sullo sfondo le fasi; la linea tratteggiata rossa segna un evento acuto.</p>
      <div class="curbar" id="curbar">${contesto(vista, ultimo)}</div>${gruppi.map(g => g.html).join('')}</div>
      <h2 id="e-lettura">Lettura delle tendenze</h2>${tabTendenze(p)}`;
  };

  // Sezione per la scheda delle regole (usata da assets/regole.js)
  NT.endoSezione = () => ({ id: 'endocrino', titolo: 'Asse endocrino', intro: 'Come leggere ormoni e NLR nella pagina «Esami»: che cosa ci si aspetta per fase, senza soglie.',
    blocchi: NT.ENDO, extra: 'Dove le fonti non coincidono: ' + NT.ENDO_DIFF });
})();
