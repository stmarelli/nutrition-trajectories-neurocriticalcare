/* Focus gastrointestinale: che cosa fare quando compaiono ristagno gastrico, vomito, distensione o diarrea.
   Il contenuto parte dal protocollo di reparto (flow-chart su ristagno e alvo), lo affianca alla letteratura verificata sui testi (ESPEN 2023, Preiser 2021, Reignier 2013,
   Montejo 2010, Whelan 2008, Arabi 2026, Liu 2026, Lieberman 2026) e a una sintesi di OpenEvidence, marcata a parte perché non verificata sui testi originali.
   Sono suggerimenti per ragionare: le dosi e le decisioni restano del medico. La stessa lista compare nella scheda «Regole e letteratura». */
(function () {
  'use strict';
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });
  const PROC = ['Metoclopramide', 'Eritromicina', 'Altro'];

  NT.GI = {
    ristagno: {
      titolo: 'Ristagno gastrico ≥ 500 ml, vomito o distensione',
      passi: [
        R('prot', 'Flow-chart del reparto, primo passo: ristagno ≥ 500 ml (oppure vomito o distensione addominale) → metoclopramide 10 mg e rivaluta dopo 4 ore. La frequenza di somministrazione non si legge nella foto del protocollo: confermala (ESPEN 2023 indica 10 mg 2–3 volte al giorno).', ['protocollo', 'espen23']),
        R('prot', 'Se dopo 4 ore il ristagno è ancora ≥ 500 ml: elimina l\'eccesso, dimezza la velocità della NE (minimo 20 ml/h) e rivaluta dopo altre 4 ore.', ['protocollo']),
        R('prot', 'Se è ancora ≥ 500 ml: STOP NE e avvisa il medico di guardia. Se scende sotto 500 ml riprendi alla velocità precedente. Con ristagno < 500 ml la NE sale di 20 ml ogni 6 ore fino a regime, con controllo del ristagno una volta per turno. Tieni anche il SNG a caduta.', ['protocollo']),
        R('prot', 'Se dopo 48 ore il ristagno resta ≥ 500 ml: valuta il sondino naso-digiunale, altri procinetici e una nutrizione parenterale di supporto.', ['protocollo']),
        R('fonte', 'Prima dei procinetici escludi una complicanza addominale acuta (distensione marcata, dolore, pressione intra-addominale in aumento): in quel caso non si prosegue la NE senza aver valutato ischemia o ostruzione.', ['espen23', 'preiser21']),
        R('fonte', 'Procinetici: l\'eritromicina endovena è la prima scelta (di solito 100–250 mg tre volte al giorno) ed è efficace per 2–4 giorni; la metoclopramide (10 mg, 2–3 volte al giorno) è l\'alternativa, da sola o associata. L\'effetto si riduce a un terzo dopo 72 ore: sospendere dopo 3 giorni.', ['espen23']),
        R('fonte', 'Se l\'intolleranza gastrica non si risolve con i procinetici (ristagno > 500 ml persistente) si passa all\'alimentazione post-pilorica (raccomandazione forte). Nel neurocritico si parte dalla via gastrica e si passa alla post-pilorica se l\'intolleranza persiste o il rischio di aspirazione è alto.', ['espen23', 'arabi26']),
        R('prot', 'Misure generali del protocollo: testata ≥ 30°, igiene del cavo orale, correggere l\'iperglicemia (protocollo di Yale) e gli elettroliti, canalizzare l\'alvo.', ['protocollo']),
        R('oe', 'Rivedi i farmaci che rallentano lo svuotamento (oppioidi, agonisti α2) e riducili quanto possibile.', ['openevidence']),
        R('oe', 'Rischi dei procinetici: eritromicina, prolungamento del QT e interazioni CYP3A; metoclopramide, effetti extrapiramidali (dose ridotta nell\'insufficienza renale). Rivaluta e sospendi entro 3–7 giorni.', ['openevidence']),
        R('app', 'Con intolleranza gastrointestinale oggi la decisione del Cruscotto propone di mantenere l\'apporto e di non salire con energia e proteine.', []),
      ],
      evidenze: [
        R('fonte', 'Il ristagno non va usato come unico criterio: non misurarlo non ha aumentato la polmonite associata al ventilatore (16,7% contro 15,8%, margine di non inferiorità 10%) e più pazienti hanno raggiunto il 100% dell\'obiettivo calorico (Reignier 2013).', ['reignier13']),
        R('fonte', 'Se lo si usa, non sospendere la NE per ristagni < 500 ml in assenza di altri segni di intolleranza (evidenza bassa); le linee guida ne limitano la misura alla fase di avvio e di progressione della NE.', ['preiser21', 'espen23']),
        R('fonte', 'La soglia di 500 ml ha una base: con 500 invece di 200 ml i ristagni «alti» erano meno frequenti (26,8% contro 42,4%) e la soglia di 500 ml non si è associata a eventi avversi; durata della ventilazione, degenza in terapia intensiva e polmoniti erano simili (REGANE).', ['montejo10']),
        R('fonte', 'I procinetici riducono l\'intolleranza (eritromicina: RR 0,58, IC 95% 0,34–0,98) ma non è dimostrato che migliorino gli esiti rilevanti per il paziente: si usano per prevenire complicanze, non per massimizzare l\'apporto. Una sopravvivenza migliore è stata osservata nei pazienti in cui l\'intolleranza si risolveva entro 72 ore, più spesso con procinetici (dati osservazionali).', ['espen23', 'preiser21']),
        R('fonte', 'Nel trauma cranico grave la via post-pilorica rispetto alla gastrica riduce polmonite, aspirazione, diarrea e distensione (16 RCT, 1294 pazienti), senza effetto sulla mortalità.', ['arabi26']),
        R('fonte', 'Nel trauma cranico un GLP-1 plasmatico elevato si associa a intolleranza enterale (studio prospettico su 109 pazienti): è un\'associazione, non un\'indicazione terapeutica. La disfunzione gastrointestinale ha meccanismi neurogeni (vago, sistema nervoso enterico, iperattività simpatica) e iatrogeni.', ['liu26', 'lieberman26']),
      ],
    },
    diarrea: {
      titolo: 'Diarrea (almeno 3 scariche liquide al giorno)',
      passi: [
        R('fonte', 'Non sospendere la nutrizione enterale per la diarrea: la NE precoce va fatta anche nei pazienti con diarrea (raccomandazione 8).', ['espen23']),
        R('fonte', 'Preferisci l\'infusione continua al bolo: riduce la diarrea (RR 0,42, IC 95% 0,19–0,91).', ['espen23']),
        R('prot', 'Flow-chart alvo, Bristol 6–7: sospendi i lassativi, consulto con il medico per probiotici e cambio della formula di NE, considera Clostridioides (fattori di rischio: antibiotici prolungati, degenza prolungata, provenienza da residenze sanitarie).', ['protocollo']),
        R('fonte', 'Cerca le cause: nei pazienti in NE la diarrea è più frequente nei giorni con ipoalbuminemia grave, terapia antibiotica o un test recente positivo per C. difficile.', ['whelan08']),
        R('oe', 'Escludi C. difficile (test sulle feci) e fecaloma o ostruzione (diarrea da rigurgito) prima di qualunque antimotilità, per il rischio di megacolon tossico.', ['openevidence']),
        R('oe', 'Rivedi i farmaci: sostituisci i preparati liquidi con sorbitolo con compresse o via endovenosa, sospendi i procinetici quando lo svuotamento è ripreso, riduci gli integratori orali di magnesio e fosforo, riduci antibiotici e IPP quando possibile.', ['openevidence']),
        R('oe', 'Correggi volume, potassio e bicarbonato (le perdite fecali danno ipokaliemia e acidosi metabolica); se serve riduci temporaneamente la velocità della NE del 25–50% e passa a una formula con fibre solubili, semielementare o iso-osmolare.', ['openevidence']),
        R('oe', 'Loperamide (o difenossilato/atropina) solo per la diarrea non infettiva, dopo aver escluso infezione e ostruzione: raccomandazione condizionale EAST con evidenza molto bassa. Dose riportata: 4 mg, poi 2 mg dopo ogni scarica liquida, massimo 16 mg/die.', ['openevidence']),
        R('fonte', 'Probiotici: nessuna raccomandazione di routine. Le linee guida ASPEN non hanno formulato una raccomandazione per l\'eterogeneità degli studi; OpenEvidence li sconsiglia di routine per il rischio di fungemia e batteriemia.', ['compher21', 'openevidence']),
        R('oe', 'C. difficile confermato: vancomicina orale 125 mg quattro volte al giorno o fidaxomicina; evita il metronidazolo nelle forme gravi.', ['openevidence']),
        R('oe', 'Diarrea refrattaria con gestione infermieristica difficile: valuta un sistema di raccolta fecale.', ['openevidence']),
        R('adatt', 'L\'app segnala la diarrea da almeno 3 scariche liquide al giorno (protocollo di reparto). La scala validata del King\'s College usa invece un punteggio fecale giornaliero ≥ 15 su frequenza, peso e consistenza.', ['protocollo', 'whelan08']),
      ],
      evidenze: [],
    },
    allarme: [
      R('fonte', 'Dolore improvviso, distensione, paralisi intestinale o pressione intra-addominale in aumento indicano intolleranza del tratto basso: valuta ischemia intestinale, ostruzione, sindrome di Ogilvie. In shock la NE piena ha causato più Ogilvie e ischemia intestinale della nutrizione parenterale.', ['preiser21']),
      R('fonte', 'Controindicazioni suggerite alla NE: shock non controllato, ipossiemia o acidosi non controllate, sanguinamento digestivo alto non controllato, aspirato gastrico > 500 ml/6 h, ischemia o ostruzione intestinale, sindrome compartimentale addominale, fistola ad alta gittata senza accesso distale.', ['preiser21']),
    ],
    allarmeNora: R('fonte', 'Noradrenalina ≥ 0,3 µg/kg/min: evita dosi alte di NE o NP prima di un ragionevole svezzamento dai vasopressori (NUTRIREA-3).', ['wischmeyer23']),
  };

  // Segnali gastrointestinali del giorno
  NT.giSegnali = d => ({ ristagno: pos(d.grv) && d.grv >= 500, vomito: pos(d.vomito), distens: d.distens === 'Sì', diarrea: pos(d.diarrea) && d.diarrea >= 3 });
  NT.giAttivo = d => { const s = NT.giSegnali(d); return s.ristagno || s.vomito || s.distens || s.diarrea; };
  // Giorni consecutivi con un procinetico in corso, fino al giorno n
  const giorniProcin = (p, n, d) => { let k = d && PROC.includes(d.procin) ? 1 : 0; if (!k) return 0; const ns = dayNums(p).filter(x => x < n).reverse(); for (const g of ns) { if (PROC.includes(p.days[g].procin)) k++; else break; } return k; };

  const lista = arr => `<ul class="rl">${arr.map(r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`).join('')}</ul>`;
  const refs = keys => `<details class="ins info"><summary>Riferimenti completi</summary><p class="src">${[...new Set(keys)].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>`;

  // Card per il paziente: compare solo se oggi c'è un segnale gastrointestinale
  NT.giHtml = function (p, n, d) {
    if (!d || !NT.giAttivo(d)) return '';
    const s = NT.giSegnali(d), G = NT.GI, k = giorniProcin(p, n, d), pr = [];
    const chip = (t, tone) => `<span class="chip ${tone || 'warn'}">${t}</span>`;
    const seg = [s.ristagno ? chip(`ristagno ${fmt(d.grv)} ml`) : '', s.vomito ? chip(`vomito ${fmt(d.vomito)}`) : '', s.distens ? chip('distensione') : '', s.diarrea ? chip(`diarrea ${fmt(d.diarrea)} scariche`) : '',
      d.iap != null ? chip(`IAP ${fmt(d.iap)} mmHg`, 'mute') : '', PROC.includes(d.procin) ? chip(`${esc(d.procin.toLowerCase())}${k > 1 ? ' da ' + k + ' giorni' : ''}`, 'mute') : ''].filter(Boolean).join('');
    const allarme = s.distens || (d.nora != null && d.nora >= 0.3) ? G.allarme.concat(d.nora != null && d.nora >= 0.3 ? [G.allarmeNora] : []) : [];
    const sup = k >= 3 ? `<div class="alert">${ic('alert', 15)} Procinetico in corso da ${k} giorni: l'effetto si riduce a un terzo dopo 72 ore (ESPEN 2023). Rivaluta, interrompi o passa alla via post-pilorica.</div>` : '';
    let h = `<div class="card gifocus">${NT.qh('shield', 'Intolleranza gastrointestinale · giornata ' + n, 'Focus: che cosa fare')}<div class="gate-top">${seg}</div>${sup}`;
    if (allarme.length) { h += `<h4 class="gh">Prima di tutto: segnali d'allarme</h4>${lista(allarme)}`; pr.push('preiser21', 'wischmeyer23'); }
    if (s.ristagno || s.vomito || s.distens) { h += `<h4 class="gh">${esc(G.ristagno.titolo)}</h4>${lista(G.ristagno.passi)}<details class="ins info"><summary>Che cosa dice l'evidenza</summary>${lista(G.ristagno.evidenze)}</details>`; G.ristagno.passi.concat(G.ristagno.evidenze).forEach(r => pr.push(...r.src)); }
    if (s.diarrea) { h += `<h4 class="gh">${esc(G.diarrea.titolo)}</h4>${lista(G.diarrea.passi)}`; G.diarrea.passi.forEach(r => pr.push(...r.src)); }
    h += `<p class="hint">Suggerimenti per ragionare, con le etichette di ogni fonte: le dosi e le decisioni restano del medico. Evidenza complessivamente bassa o molto bassa. <a href="#/regole">Tutte le regole e le fonti</a>.</p>${refs(pr)}</div>`;
    return h;
  };

  // Sezione per la scheda delle regole (usata da assets/regole.js)
  NT.giSezione = () => ({ id: 'gi', titolo: 'Ristagno gastrico e diarrea', intro: 'Che cosa fa l\'app quando compaiono intolleranza gastrointestinale o diarrea (card «Focus» nel Cruscotto e nella pagina Nutrizione).',
    blocchi: [['Segnali d\'allarme', NT.GI.allarme.concat([NT.GI.allarmeNora])], [NT.GI.ristagno.titolo, NT.GI.ristagno.passi.concat(NT.GI.ristagno.evidenze)], [NT.GI.diarrea.titolo, NT.GI.diarrea.passi]],
    extra: 'Soglia del ristagno: 500 ml, come nel protocollo di reparto (un\'altra fonte indica > 400 ml in un controllo o > 250 ml in due consecutivi). OpenEvidence ha risposto anche sulla stipsi: nel reparto c\'è già la flow-chart «gestione alvo».' });
})();
