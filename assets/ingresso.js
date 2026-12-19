/* Pagina «Valutazione all'ingresso»: peso e misure, rischio nutrizionale e di rialimentazione, malnutrizione (criteri GLIM), muscolo.
   GLIM è una diagnosi: non cambia i target, che restano quelli del protocollo (NUTRIC e rischio di rialimentazione). */
(() => {
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });

  // Regole della pagina, con l'etichetta della fonte (le stesse della scheda «Regole e letteratura»)
  NT.INGR_REGOLE = [
    ['Peso e rialimentazione', [
      R('prot', 'Perdita di peso come criterio di rialimentazione: moderato con almeno il 5% in 1 mese; severo con almeno il 7,5% in 3 mesi o più del 10% in 6 mesi (criteri ASPEN 2020, tabella del §6.1).', ['protocollo']),
      R('app', 'La perdita si calcola dal peso abituale e dal peso all\'ingresso; se nel profilo è scelto anche un grado a mano, vale il più grave. Con un peso riferito o stimato il calcolo è indicativo.'),
    ]],
    ['Malnutrizione (GLIM)', [
      R('fonte', 'Serve almeno un criterio fenotipico (calo di peso non voluto, BMI basso, massa muscolare ridotta) e uno eziologico (apporto o assorbimento ridotto, infiammazione). Una malattia critica soddisfa il criterio dell\'infiammazione.', ['cederholm19', 'cederholm25']),
      R('fonte', 'Calo di peso: più del 5% negli ultimi 6 mesi o più del 10% oltre i 6 mesi. Grave: più del 10% entro 6 mesi o più del 20% oltre.', ['cederholm19', 'cederholm25']),
      R('fonte', 'BMI basso: meno di 20 sotto i 70 anni e meno di 22 da 70 anni. Grave: meno di 18,5 e meno di 20. Per le popolazioni asiatiche le soglie sono diverse e l\'app non le applica.', ['cederholm19', 'cederholm25']),
      R('fonte', 'Polpaccio: massa muscolare ridotta sotto 33 cm nei maschi e 32 nelle femmine; con BMI 25–30 si tolgono 3 cm, con BMI 30–40 7 cm. Il consorzio GLIM le considera soglie in revisione.', ['cederholm25']),
      R('fonte', 'La gravità si basa sui criteri fenotipici; per la massa muscolare non ci sono dati per graduarla.', ['cederholm25']),
      R('app', 'Con edema delle gambe un polpaccio sopra soglia non esclude la perdita muscolare; con BMI di 40 o più il polpaccio non si classifica.'),
      R('fonte', 'Con edema alle gambe ma non alle braccia, la guida GLIM sulla massa muscolare suggerisce la circonferenza muscolare del braccio (l\'app non la calcola).', ['barazzoni22']),
      R('fonte', 'GLIM prevede uno screening prima della diagnosi, e il suo adattamento alla terapia intensiva è ancora in lavorazione.', ['cederholm25']),
      R('app', 'L\'app applica i criteri a tutti i pazienti. La diagnosi non cambia i target, che il protocollo stabilisce su NUTRIC e rischio di rialimentazione.', ['protocollo']),
    ]],
    ['Muscolo', [
      R('fonte', 'La guida GLIM accetta l\'ecografia per la massa muscolare con operatori esperti, soprattutto per misure ripetute.', ['barazzoni22']),
      R('app', 'Per il QMLT non c\'è una soglia validata: l\'ecografia è misura di partenza e andamento e non entra nella diagnosi GLIM. Finestre: giorni 3–5 e 10–14.', ['manuale']),
    ]],
  ];
  NT.ingrSezione = () => ({ id: 'ingresso', titolo: 'Valutazione all\'ingresso', intro: 'Peso, polpaccio, rischio di rialimentazione, malnutrizione secondo GLIM ed ecografia di partenza.', blocchi: NT.INGR_REGOLE });

  // Polpaccio all'ingresso (dal profilo, altrimenti la prima misura nelle giornate), corretto per l'BMI
  NT.polpaccio = function (p) {
    const g = dayNums(p).find(n => p.days[n].polpaccio != null);
    const v = p.polpaccio != null ? p.polpaccio : g != null ? p.days[g].polpaccio : null;
    if (v == null) return null;
    const b = bmi(p.peso, p.height), tolto = b >= 40 ? null : b >= 30 ? 7 : b >= 25 ? 3 : 0, soglia = p.sex === 'M' ? 33 : 32;
    const corretto = tolto == null ? null : +(v - tolto).toFixed(1);
    return { v, giorno: p.polpaccio != null ? null : g, tolto, soglia, corretto, ridotto: corretto == null ? null : corretto < soglia, edema: p.edema === 'Sì' };
  };

  // GLIM: la malattia critica soddisfa il criterio eziologico, quindi decidono i criteri fenotipici.
  // Gradi: null = non valutabile, 0 = criterio assente, 1 = moderato, 2 = grave.
  NT.glim = function (p) {
    const b = bmi(p.peso, p.height), anziano = p.age >= 70, cp = caloPeso(p), cf = NT.polpaccio(p);
    const calo = !cp ? null : cp.mesi <= 6 ? (cp.pct > 10 ? 2 : cp.pct > 5 ? 1 : 0) : (cp.pct > 20 ? 2 : cp.pct > 10 ? 1 : 0);
    const imc = b < (anziano ? 20 : 18.5) ? 2 : b < (anziano ? 22 : 20) ? 1 : 0;
    // con edema un polpaccio sopra soglia non permette di escludere la perdita muscolare
    const muscolo = !cf || cf.ridotto == null ? null : cf.ridotto ? true : cf.edema ? null : false;
    const si = calo > 0 || imc > 0 || muscolo === true;
    const stadio = !si ? null : calo === 2 || imc === 2 ? 2 : calo === 1 || imc === 1 ? 1 : null;
    const mancano = [];
    if (calo == null) mancano.push('peso abituale e a quanti mesi fa');
    if (muscolo == null) mancano.push(!cf ? 'circonferenza del polpaccio' : cf.ridotto == null ? 'massa muscolare (con BMI di 40 o più il polpaccio non si classifica)' : 'massa muscolare (con edema il polpaccio non la esclude)');
    return { esito: si ? 'sì' : mancano.length ? 'non valutabile' : 'no', stadio, calo, imc, muscolo, cp, cf, b, anziano, mancano };
  };
  NT.glimTesto = g => g.esito === 'sì' ? (g.stadio ? `malnutrizione, stadio ${g.stadio} (${g.stadio === 2 ? 'grave' : 'moderata'})` : 'malnutrizione, gravità non definibile') : g.esito === 'no' ? 'criteri non soddisfatti' : 'non valutabile';
  NT.glimTono = g => g.esito === 'sì' ? (g.stadio === 2 ? 'bad' : 'warn') : g.esito === 'no' ? 'ok' : 'mute';

  const mesi = m => `${fmt(m, m % 1 ? 1 : 0)} ${m === 1 ? 'mese' : 'mesi'}`;
  const scelto = v => v && v !== 'Non indicato' ? v.toLowerCase() : null;
  const riga = r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`;
  const fonti = i => `<details class="ins info"><summary>Criteri e fonti</summary><ul class="rl">${NT.INGR_REGOLE[i][1].map(riga).join('')}</ul><p class="src">${[...new Set(NT.INGR_REGOLE[i][1].flatMap(r => r.src))].map(k => '• ' + esc(REFS[k])).join('<br>')}</p></details>`;
  const voce = (stato, nome, t) => `<li class="${stato}"><span class="b">${{ ok: '✓', todo: '!', nd: '–' }[stato]}</span><span><b>${nome}</b><span class="s">${esc(t)}</span></span></li>`;

  function cardPeso(p, g) {
    const ns = dayNums(p), cp = g.cp, cf = g.cf, dato = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
    const dl = dato('Peso all\'ingresso', `${fmt(p.peso, 1)} kg · ${scelto(p.peso_tipo) || 'non indicato se misurato o riferito'}`)
      + dato('BMI', `${fmt(g.b, 1)} kg/m²`)
      + dato('Peso abituale', cp ? `${fmt(p.peso_ab, 1)} kg, ${mesi(cp.mesi)} fa` : 'da inserire')
      + dato('Variazione di peso', cp ? `${segnato(-cp.pct, 1)}% in ${mesi(cp.mesi)}` : '–')
      + dato('Polpaccio', cf ? `${fmt(cf.v, 1)} cm${cf.giorno != null ? ` (giorno ${cf.giorno})` : ''}${cf.tolto ? ` · corretto per l'BMI ${fmt(cf.corretto, 1)} cm` : ''} · soglia ${cf.soglia} cm` : 'da misurare')
      + dato('Edema delle gambe', scelto(p.edema) || 'non indicato');
    // misure ripetute nelle giornate: il peso ricopiato dal giorno prima non conta come nuova pesata
    let prec = p.peso; const righe = [];
    for (const n of ns) {
      const d = p.days[n], peso = d.peso != null && d.peso !== prec ? d.peso : null;
      if (peso != null) prec = peso;
      if (peso != null || d.polpaccio != null) righe.push([n, peso, d.polpaccio != null ? d.polpaccio : null]);
    }
    const tab = righe.length ? `<h4 class="gh">Misure nelle giornate</h4><div class="scroll"><table class="nu-d"><thead><tr><th>G.</th><th>Peso</th><th>Δ%</th><th>Polpaccio</th><th>Δ cm</th></tr></thead><tbody>${
      righe.map(([n, peso, pol]) => `<tr><td>${n}</td><td>${peso != null ? fmt(peso, 1) : '—'}</td><td>${peso != null ? segnato((peso - p.peso) / p.peso * 100, 1) : '—'}</td><td>${pol != null ? fmt(pol, 1) : '—'}</td><td>${pol != null && cf ? segnato(pol - cf.v, 1) : '—'}</td></tr>`).join('')
    }</tbody></table></div><p class="hint">Differenze rispetto all'ingresso. Peso e polpaccio risentono di edema e liquidi.</p>` : '';
    const ultimo = ns[ns.length - 1];
    return `<div class="card">${NT.qh('sliders', 'Antropometria', 'Peso e misure')}<dl>${dl}</dl>
      <p class="hint">Polpaccio: gamba flessa a 90°, metro non estensibile, nel punto di massima circonferenza.</p>${tab}
      <a class="btn full" href="#/p/${p.id}/edit">${ic('sliders', 18)} Compila o modifica il profilo</a>
      ${ultimo != null ? `<a class="btn full" href="#/p/${p.id}/d/${ultimo}">${ic('plus', 18)} Nuovo peso o polpaccio (giornata ${ultimo})</a>` : ''}</div>`;
  }

  function cardRischio(p) {
    const T = targets(p), rf = refeeding(p);
    const chips = (T ? `<span class="chip ${T.nutric.high ? 'warn' : 'ok'}">NUTRIC ${T.nutric.score} · ${T.nutric.high ? 'alto' : 'basso'}</span>` : '<span class="chip warn">NUTRIC: dati mancanti</span>')
      + `<span class="chip ${rf.level === 'basso' ? 'ok' : rf.level === 'severo' ? 'bad' : 'warn'}">rischio di rialimentazione ${rf.level}</span>`;
    const criteri = rf.criteri.length ? `<ul class="ck">${rf.criteri.map(([nome, grado]) => voce('todo', nome, grado.toLowerCase())).join('')}</ul>` : '<p class="dx">Nessun criterio di rialimentazione segnato.</p>';
    const fmtBanda = a => a[0] === a[1] ? fmt(a[0], a[0] % 1 ? 1 : 0) : `${fmt(a[0], a[0] % 1 ? 1 : 0)}–${fmt(a[1], a[1] % 1 ? 1 : 0)}`;
    return `<div class="card">${NT.qh('alert', 'Rischio', 'Nutrizionale e di rialimentazione')}<div class="gate-top">${chips}</div>${criteri}
      ${T ? `<p class="dx">Target di partenza del protocollo: ${fmtBanda(T.kcal)} kcal/kg, ${fmtBanda(T.prot)} g/kg. ${esc(T.note)}</p>` : ''}
      <p class="hint">I criteri scelti a mano nel profilo partono da «Assente»: un rischio basso vale solo se li hai valutati.</p>
      ${fonti(0)}</div>`;
  }

  function cardGlim(p, g) {
    const cp = g.cp, cf = g.cf, grado = x => x === 2 ? 'presente, grado grave' : x === 1 ? 'presente, grado moderato' : 'assente';
    const stato = x => x == null ? 'nd' : x ? 'todo' : 'ok';
    const calo = g.calo == null ? 'non valutabile: manca il peso abituale' : `${segnato(-cp.pct, 1)}% in ${mesi(cp.mesi)}: ${grado(g.calo)}`;
    const imc = `${fmt(g.b, 1)} kg/m² (soglia ${g.anziano ? '22, da 70 anni' : '20, sotto i 70 anni'}): ${grado(g.imc)}`;
    const mus = !cf ? 'non valutabile: manca il polpaccio' : cf.ridotto == null ? 'non classificabile con BMI di 40 o più' : `polpaccio ${fmt(cf.corretto, 1)} cm, soglia ${cf.soglia}: ${cf.ridotto ? 'ridotta' : cf.edema ? 'sopra soglia, ma con edema non si esclude' : 'non ridotta'}`;
    return `<div class="card">${NT.qh('search', 'Malnutrizione', 'Criteri GLIM')}<div class="gate-top"><span class="chip ${NT.glimTono(g)}">${NT.glimTesto(g)}</span></div>
      <ul class="ck">${voce(stato(g.calo), 'Calo di peso', calo)}${voce(stato(g.imc), 'BMI basso', imc)}${voce(stato(g.muscolo), 'Massa muscolare', mus)}${voce('todo', 'Infiammazione', 'presente: malattia critica acuta')}</ul>
      ${g.esito === 'non valutabile' ? `<p class="dx">Per escludere la malnutrizione manca: ${g.mancano.join('; ')}.</p>` : ''}
      <p class="hint">È una diagnosi: non cambia i target. L'adattamento di GLIM alla terapia intensiva è ancora in lavorazione.</p>
      ${fonti(1)}</div>`;
  }

  function cardMuscolo(p) {
    const ns = dayNums(p), oggi = ns[ns.length - 1] || 0;
    const eco = ns.map(n => [n, derived(p, p.days[n])]).filter(([, c]) => c.qmlt != null || c.csa != null);
    const fin = FIN_ECO.slice(0, 2).find(([, lo, hi]) => hi >= oggi && !eco.some(([n]) => n >= lo && n <= hi));
    const prima = eco.length ? `Prima misura al giorno ${eco[0][0]}${eco[0][1].qmlt != null ? `: QMLT ${fmt(eco[0][1].qmlt, 1)} mm` : ''}${eco[0][1].csa != null ? `, area del retto femorale ${fmt(eco[0][1].csa, 2)} cm²` : ''}. Misure in tutto: ${eco.length}.` : 'Nessuna ecografia registrata.';
    return `<div class="card">${NT.qh('search', 'Muscolo', 'Ecografia del quadricipite')}<div class="gate-top"><span class="chip ${eco.length ? 'ok' : 'warn'}">${eco.length ? 'misura di partenza presente' : 'da fare'}</span></div>
      <p class="dx">${prima}${fin ? ` Prossima finestra: ${fin[0]}.` : ''}</p>
      <p class="hint">Non ha una soglia validata di bassa massa: vale come partenza e andamento.</p>
      <a class="btn full" href="#/p/${p.id}/muscolo">${ic('search', 18)} Ecografia muscolare</a>
      ${fonti(2)}</div>`;
  }

  NT.ingresso = function (p) {
    const g = NT.glim(p);
    return cardPeso(p, g) + cardRischio(p) + cardGlim(p, g) + cardMuscolo(p)
      + '<p class="hint">Aiuto a ragionare, con l\'etichetta di ogni fonte: la diagnosi e la prescrizione restano del medico. <a href="#/regole">Tutte le regole e le fonti</a>.</p>';
  };
})();
