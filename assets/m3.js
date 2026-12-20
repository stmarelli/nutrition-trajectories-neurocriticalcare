/* Importazione dall'esportazione Excel della cartella clinica M3 (per ora gli esami di laboratorio).
   Il file viene letto su questo dispositivo: non viene inviato né salvato. Si estraggono solo le colonne che servono:
   nome, data di nascita, codici di cartella e anagrafica e nomi degli operatori non vengono mai letti dai fogli. */
(() => {
  const NT = window.NT;
  const MAXG = 400;

  /* ---------- Un file .xlsx è un archivio zip di fogli XML ---------- */
  function archivio(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf);
    let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Non è un file Excel (.xlsx).');
    const file = {};
    for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) {
      const nl = v.getUint16(p + 28, true), off = v.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      const inizio = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
      file[nome] = { metodo: v.getUint16(p + 10, true), dati: u.subarray(inizio, inizio + v.getUint32(p + 20, true)) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return file;
  }
  const flusso = f => { const s = new Blob([f.dati]).stream(); return f.metodo === 8 ? s.pipeThrough(new DecompressionStream('deflate-raw')) : s; };
  const testo = f => new Response(flusso(f)).text();

  const decod = s => s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos);/g, (_, e) => e[0] === '#'
    ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e]);
  const soloTesto = x => [...x.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(m => decod(m[1])).join('');

  function celle(xml, ss) {
    const out = {};
    for (const m of xml.matchAll(/<(?:\w+:)?c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      const col = /\br="([A-Z]+)/.exec(m[1]);
      if (!col || m[2] == null) continue;
      const tipo = (/\bt="(\w+)"/.exec(m[1]) || [])[1], v = /<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(m[2]);
      if (tipo === 'inlineStr') out[col[1]] = soloTesto(m[2]);
      else if (v) out[col[1]] = tipo === 's' ? ss[+v[1]] : tipo === 'str' ? decod(v[1]) : +v[1];
    }
    return out;
  }

  // Legge il foglio una riga alla volta (quello degli esami è molto grande) e passa solo le colonne richieste per nome
  async function tabella(X, foglio, volute, fn) {
    const f = X.fogli[foglio];
    if (!f) throw new Error(`Nel file manca il foglio «${foglio}».`);
    const lettore = flusso(f).pipeThrough(new TextDecoderStream()).getReader();
    const fine = /<\/(?:\w+:)?row>/g;
    let buf = '', testa = null;
    for (;;) {
      const { value, done } = await lettore.read();
      if (value) buf += value;
      let da = 0;
      fine.lastIndex = 0;
      while (fine.exec(buf)) {
        const c = celle(buf.slice(da, fine.lastIndex), X.ss);
        da = fine.lastIndex;
        if (!testa) {
          testa = Object.entries(c).filter(([, nome]) => volute.includes(nome));
          const manca = volute.filter(n => !testa.some(([, nome]) => nome === n));
          if (manca.length) throw new Error(`Nel foglio «${foglio}» mancano le colonne: ${manca.join(', ')}.`);
          continue;
        }
        const riga = {};
        for (const [col, nome] of testa) riga[nome] = c[col];
        fn(riga);
      }
      buf = buf.slice(da);
      if (done) break;
    }
  }

  /* ---------- Quali esami, con quali unità ---------- */
  // Data di Excel (giorni dal 30/12/1899) oppure testo gg/mm/aaaa [hh:mm]
  const seriale = x => {
    if (typeof x === 'number') return x;
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?/.exec(x || '');
    return m ? Date.UTC(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) / 864e5 + 25569 : null;
  };
  const unita = u => String(u || '').toLowerCase().replace(/\s/g, '').replace('moli', 'mol').replace(/[µμ]/g, 'u');
  const GAS = /Sg-Emogas/i, FORMULA = /Formula Leucocitaria/i;
  const MMOL = { 'mmol/l': 1, 'meq/l': 1 }, CONTA = { '10exp9/l': 1, '10^9/l': 1, '10^3/ul': 1, '10e3/ul': 1 };
  const siero = nome => new RegExp('^[SP]-(' + nome + ')', 'i');

  // k = campo dell'app; voce = nome dell'esito nel file; u = unità accettate con il fattore verso l'unità dell'app.
  // Laboratorio ed emogas differiscono: ogni campo ha una sola provenienza (la glicemia fa eccezione, è media e massima di tutto)
  const ESAMI = [
    { k: 'urea', n: 'Urea', voce: siero('Urea$'), u: { 'mg/dl': 1, 'mmol/l': 6.006 } },
    { k: 'creat', n: 'Creatinina', voce: siero('Creatinina$'), u: { 'mg/dl': 1, 'umol/l': 1 / 88.4 } },
    { k: 'na', n: 'Sodio (laboratorio)', voce: siero('Sodio$'), u: MMOL },
    { k: 'na_ega', n: 'Sodio (emogas)', voce: /^Na$/, esame: GAS, u: MMOL },
    { k: 'k', n: 'Potassio (emogas)', voce: /^K$/, esame: GAS, u: MMOL },
    { k: 'glic', n: 'Glicemia', voce: siero('Glucosio$'), u: { 'mg/dl': 1, 'mmol/l': 18.016 } },
    { k: 'glic', voce: /^Glucosio$/, esame: GAS, u: { 'mg/dl': 1, 'mmol/l': 18.016 } },
    { k: 'p', n: 'Fosforo', voce: siero('Fosforo|Fosfato'), u: { 'mg/dl': 1, 'mmol/l': 3.097 } },
    { k: 'mg', n: 'Magnesio', voce: siero('Magnesio'), u: { 'mg/dl': 1, 'meq/l': 1.2153, 'mmol/l': 2.4305 } },
    { k: 'ca', n: 'Calcio totale', voce: siero('Calcio Totale'), u: { 'mg/dl': 1, 'mmol/l': 4.008 } },
    { k: 'pcr', n: 'PCR', voce: siero('Proteina C Reattiva'), u: { 'mg/l': 1, 'mg/dl': 10 } },
    { k: 'alb', n: 'Albumina', voce: siero('Albumina$'), u: { 'g/l': 0.1, 'g/dl': 1 } },
    { k: 'tg', n: 'Trigliceridi', voce: siero('Trigliceridi'), u: { 'mg/dl': 1, 'mmol/l': 88.57 } },
    { k: 'ast', n: 'AST', voce: siero('Aspartato'), u: { 'u/l': 1 } },
    { k: 'alt', n: 'ALT', voce: siero('Alanina'), u: { 'u/l': 1 } },
    { k: 'hb', n: 'Emoglobina (laboratorio)', voce: /^Emoglobina$/, esame: /Emocromo/i, u: { 'g/l': 0.1, 'g/dl': 1 } },
    { k: 'neut', n: 'Neutrofili', voce: /^Neutrofili$/, esame: FORMULA, u: CONTA },
    { k: 'linf', n: 'Linfociti', voce: /^Linfociti$/, esame: FORMULA, u: CONTA },
    { k: 'uun', n: 'Urea urinaria (concentrazione)', voce: /^U-Urea$/i, u: { 'mg/dl': 1 }, urine: true },
    { k: 'uun_tot', n: 'Urea urinaria totale 24 h', voce: /^24hU-Urea$/i, u: { 'mg/24h': 0.001, 'g/24h': 1 }, urine: true },
    { k: 'vitd', n: '25-OH vitamina D', voce: siero('Vitamina D'), u: { 'ng/ml': 1, 'ug/l': 1, 'nmol/l': 1 / 2.496 } },
    { k: 'folati', n: 'Folati', voce: siero('Folat'), u: { 'ng/ml': 1, 'ug/l': 1, 'nmol/l': 1 / 2.266 } },
    { k: 'b12', n: 'Vitamina B12', voce: siero('Vitamina B ?12'), u: { 'pg/ml': 1, 'ng/l': 1, 'pmol/l': 1.355 } },
    { k: 'igf1', n: 'IGF-1', voce: /IGF[- ]?(1|I)\b|Somatomedina/i, u: { 'ng/ml': 1, 'ug/l': 1 } },
    { k: 'nh3', n: 'Ammonio', voce: siero('Ammoni'), u: { 'umol/l': 1, 'ug/dl': 0.5872 } },
    { k: 'tsh', n: 'TSH', voce: siero('Tireotropina'), u: { 'mui/l': 1, 'uui/ml': 1, 'mu/l': 1 } },
    { k: 'ft3', n: 'fT3', voce: siero('Tri[ij]odotironina Libera'), u: { 'ng/l': 1, 'pg/ml': 1, 'pmol/l': 1 / 1.536 } },
    { k: 'ft4', n: 'fT4', voce: siero('Tiroxina libera'), u: { 'ng/l': 0.1, 'ng/dl': 1, 'pmol/l': 1 / 12.87 } },
    { k: 'cortisolo', n: 'Cortisolo del mattino', voce: siero('Cortisolo'), u: { 'ug/l': 0.1, 'ug/dl': 1, 'nmol/l': 1 / 27.59 } },
    { k: 'acth', n: 'ACTH', voce: /ACTH|Adrenocorticotrop/i, u: { 'pg/ml': 1, 'ng/l': 1 } },
  ];
  const NOME = Object.fromEntries(ESAMI.filter(e => e.n).map(e => [e.k, e.n]));

  /* ---------- Apertura del file: elenco dei ricoveri e lettura di un ricovero ---------- */
  async function apri(buf) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Questo browser è troppo vecchio per leggere il file: aggiornalo.');
    const z = archivio(buf), wb = z['xl/workbook.xml'], rel = z['xl/_rels/workbook.xml.rels'];
    if (!wb || !rel) throw new Error('Non è un file Excel (.xlsx).');
    const dove = {};
    for (const [tag] of (await testo(rel)).matchAll(/<(?:\w+:)?Relationship\b[^>]*>/g)) {
      const id = /\bId="([^"]+)"/.exec(tag), t = /\bTarget="([^"]+)"/.exec(tag);
      if (id && t) dove[id[1]] = t[1].replace(/^\//, '').replace(/^(?!xl\/)/, 'xl/');
    }
    const X = { fogli: {}, ss: [] };
    for (const [tag] of (await testo(wb)).matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)) {
      const nome = /\bname="([^"]+)"/.exec(tag), id = /\br:id="([^"]+)"/.exec(tag);
      if (nome && id) X.fogli[decod(nome[1])] = z[dove[id[1]]];
    }
    if (z['xl/sharedStrings.xml']) {
      for (const m of (await testo(z['xl/sharedStrings.xml'])).matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)) X.ss.push(soloTesto(m[1] || ''));
    }

    const ricoveri = [];
    await tabella(X, 'Sintesi ricoveri', ['#', 'Sesso', 'Età', 'Data ingresso reparto', 'Data dimissione', 'Durata ricovero (in ore)', 'Nome diagnosi principale'], r => {
      const ingresso = seriale(r['Data ingresso reparto']);
      if (r['#'] == null || ingresso == null) return;
      const dim = seriale(r['Data dimissione']), ore = +r['Durata ricovero (in ore)'];
      const sesso = String(r.Sesso || '').trim().charAt(0).toUpperCase();
      ricoveri.push({ n: +r['#'], sesso: sesso === 'M' || sesso === 'F' ? sesso : '', eta: r['Età'] != null && r['Età'] !== '' ? Math.floor(+r['Età']) : null,
        ingresso, ultimo: dim != null ? Math.floor(dim) - Math.floor(ingresso) + 1 : MAXG,
        giorni: ore > 0 ? Math.floor(ore / 24) + 1 : null, diagnosi: String(r['Nome diagnosi principale'] || '') });
    });
    ricoveri.sort((a, b) => b.ingresso - a.ingresso);

    async function leggi(n) {
      const ric = ricoveri.find(r => r.n === n), g0 = Math.floor(ric.ingresso);
      const grezzi = {}, ignoti = new Set();
      await tabella(X, 'Esami di laboratorio', ['Identificativo ricovero', 'Esame', 'Esito', 'Data e ora', 'Valore numerico', 'Unità di misura'], r => {
        if (+r['Identificativo ricovero'] !== n || typeof r['Valore numerico'] !== 'number') return;
        const e = ESAMI.find(x => x.voce.test(r.Esito || '') && (!x.esame || x.esame.test(r.Esame || '')));
        const t = seriale(r['Data e ora']);
        if (!e || t == null) return;
        const u = unita(r['Unità di misura']), f = e.u[u];
        if (f === undefined) { if (u !== '%') ignoti.add(`${NOME[e.k]} (${r['Unità di misura'] || 'senza unità'})`); return; }
        const ora = Math.floor((t % 1) * 24 + 1e-6);
        let g = Math.floor(t) - g0 + 1;
        if (e.urine && ora < 12) g -= 1;                       // la raccolta consegnata al mattino è quella del giorno prima
        if (g < 1 || g > Math.min(ric.ultimo, MAXG)) return;
        const serie = grezzi[e.k] = grezzi[e.k] || {};
        (serie[g] = serie[g] || []).push({ t, ora, v: r['Valore numerico'] * f, venoso: /^vSg/i.test(r.Esame || '') ? 1 : 0 });
      });

      const giorni = {}, fuori = {};
      const metti = (g, k, v) => {
        const f = ALL_FIELDS.find(x => x.k === k);
        const dec = k.startsWith('glic') ? 0 : f.step ? (String(f.step).split('.')[1] || '').length : 2;
        v = +v.toFixed(dec);
        if ((f.min != null && v < f.min) || (f.max != null && v > f.max)) { fuori[k] = (fuori[k] || 0) + 1; return; }
        (giorni[g] = giorni[g] || {})[k] = v;
      };
      const primo = lista => lista.slice().sort((a, b) => a.venoso - b.venoso || a.t - b.t)[0];      // emogas: l'arterioso, se c'è
      for (const [k, serie] of Object.entries(grezzi)) {
        for (const [g, lista] of Object.entries(serie)) {
          if (k === 'glic') {
            metti(g, 'glic_media', lista.reduce((s, x) => s + x.v, 0) / lista.length);
            metti(g, 'glic_max', Math.max(...lista.map(x => x.v)));
          } else if (k === 'urea') metti(g, 'urea_i', primo(lista).v);
          else if (k === 'cortisolo') { const m = lista.filter(x => x.ora < 10); if (m.length) metti(g, k, primo(m).v); }
          else metti(g, k, primo(lista).v);
        }
      }
      // urea di fine periodo = prima urea del giorno dopo
      for (const g of Object.keys(giorni)) if (giorni[+g + 1] && giorni[+g + 1].urea_i != null) giorni[g].urea_f = giorni[+g + 1].urea_i;

      let peso = null, quando = Infinity;
      if (X.fogli.Prescrizioni) await tabella(X, 'Prescrizioni', ['Identificativo ricovero', 'Data inizio prescrizione', 'Peso paziente in kg'], r => {
        const kg = +r['Peso paziente in kg'], t = seriale(r['Data inizio prescrizione']);
        if (+r['Identificativo ricovero'] === n && kg >= 20 && kg <= 300 && t != null && t < quando) { peso = kg; quando = t; }
      });
      return { ricovero: ric, giorni, peso, ignoti: [...ignoti], fuori };
    }
    return { ricoveri, leggi };
  }

  /* ---------- Scrittura nelle giornate: quello scritto a mano non si tocca ---------- */
  // d._i ricorda i valori arrivati da M3: un nuovo import aggiorna solo quelli rimasti uguali
  function applica(p, giorni, sigla) {
    const st = { giornate: 0, mano: 0 };
    for (const [g, valori] of Object.entries(giorni)) {
      const d = Object.assign({}, p.days[g]), imp = Object.assign({}, d._i);
      let cambiata = false;
      for (const [k, v] of Object.entries(valori)) {
        if (d[k] == null ? imp[k] === undefined : d[k] === imp[k] && d[k] !== v) { d[k] = v; imp[k] = v; cambiata = true; }
        else if (d[k] != null && d[k] !== v) st.mano++;
      }
      if (!cambiata) continue;
      d._i = imp; d._m = { t: Date.now(), o: sigla || '' };
      p.days[g] = d; st.giornate++;
      if (p.deleted) delete p.deleted[g];
    }
    return st;
  }
  // Quota di valori già importati che il nuovo file smentisce: se è alta, probabilmente è il ricovero di un altro
  function discordanza(p, giorni) {
    let tot = 0, diversi = 0;
    for (const [g, valori] of Object.entries(giorni)) {
      const imp = (p.days[g] || {})._i || {};
      for (const k of ['urea_i', 'creat', 'na', 'na_ega', 'k', 'alb', 'hb']) if (imp[k] != null && valori[k] != null) { tot++; if (imp[k] !== valori[k]) diversi++; }
    }
    return tot ? diversi / tot : 0;
  }

  NT.m3 = { apri, applica, discordanza };

  /* ---------- Pagina ---------- */
  let aperto = null, dati = null;          // il file aperto resta solo in memoria, fino alla chiusura dell'app
  const q = s => document.querySelector(s);
  const data = s => { const d = new Date((Math.floor(s) - 25569) * 864e5); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear(); };
  const descr = r => `n. ${r.n} · ${r.sesso || '?'} · ${r.eta != null ? r.eta + ' anni' : 'età ?'}`;
  const sotto = r => `ingresso ${data(r.ingresso)}${r.giorni ? ` · ${r.giorni} giorni` : ''}${r.diagnosi ? ' · ' + esc(r.diagnosi) : ''}`;

  function elenco() {
    q('#m3corpo').innerHTML = `<div class="card"><h3>Scegli il ricovero</h3>
      <input id="m3cerca" type="search" placeholder="Cerca per numero, data, diagnosi…" autocomplete="off">
      <div class="m3lista">${aperto.ricoveri.map(r => `<button type="button" class="m3r" data-act="m3Scegli" data-n="${r.n}"><b>${descr(r)}</b><span>${sotto(r)}</span></button>`).join('')}</div>
      <div class="hint">Il numero è quello della colonna «#» del foglio «Sintesi ricoveri».</div></div>`;
    q('#m3cerca').addEventListener('input', e => {
      const t = e.target.value.toLowerCase();
      for (const b of document.querySelectorAll('.m3r')) b.hidden = !b.textContent.toLowerCase().includes(t);
    });
  }

  function scheda() {
    const r = dati.ricovero, n = Object.keys(dati.giorni).length, pz = db.patients.filter(p => !p.demo);
    const opz = l => l.map(o => `<option>${esc(o)}</option>`).join('');
    q('#m3corpo').innerHTML = `<form class="card" data-form="m3"><h3>${descr(r)}</h3><p class="muted">${sotto(r)}<br>Esami trovati in ${n} giornate.</p>
      <label for="m3dove">Dove metto i dati?</label>
      <select id="m3dove" name="dove"><option value="">Nuovo paziente</option>${pz.map(p => `<option value="${esc(p.id)}">Aggiorna ${esc(p.code)} (${esc(p.sex)}, ${esc(p.age)} anni)</option>`).join('')}</select>
      <fieldset id="m3nuovo">
        <label for="m3sex">Sesso</label><select id="m3sex" name="sex" required>${r.sesso ? '' : '<option value="">Scegli…</option>'}<option${r.sesso === 'M' ? ' selected' : ''}>M</option><option${r.sesso === 'F' ? ' selected' : ''}>F</option></select>
        <label for="m3age">Età (anni)</label><input id="m3age" name="age" type="number" inputmode="numeric" min="14" max="110" step="1" required value="${r.eta != null ? r.eta : ''}">
        <label for="m3height">Altezza (cm): nel file non c'è</label><input id="m3height" name="height" type="number" inputmode="numeric" min="120" max="230" step="1" required>
        <label for="m3peso">Peso all'ingresso (kg)${dati.peso ? ': dalle prescrizioni, controllalo' : ''}</label><input id="m3peso" name="peso" type="number" inputmode="decimal" min="20" max="300" step="any" required value="${dati.peso || ''}">
        <label for="m3dx">Diagnosi principale</label><select id="m3dx" name="dx" required><option value="">Scegli…</option>${opz(DIAGNOSI)}</select>
        <label for="m3poli">Politrauma</label><select id="m3poli" name="politrauma">${opz(['No', 'Sì'])}</select>
      </fieldset>
      <button class="btn primary" style="margin-top:16px"${n ? '' : ' disabled'}>Importa gli esami</button>
      <button type="button" class="btn" data-act="m3Elenco">Torna all'elenco</button></form>`;
    q('#m3dove').addEventListener('change', e => { const f = q('#m3nuovo'); f.disabled = f.hidden = !!e.target.value; });
    q('#m3corpo').scrollIntoView();
  }

  NT.m3Importa = form => {
    const f = new FormData(form), id = f.get('dove');
    let p = db.patients.find(x => x.id === id);
    if (p) {
      const r = dati.ricovero;
      if ((r.sesso && p.sex !== r.sesso) || (r.eta != null && Math.abs(p.age - r.eta) > 1)) {
        if (!confirm(`Sesso o età non coincidono con ${p.code}. Sei sicuro che sia lo stesso paziente?`)) return;
      } else if (discordanza(p, dati.giorni) > 0.3 && !confirm(`I valori non coincidono con quelli importati prima in ${p.code}. Sei sicuro che sia lo stesso paziente?`)) return;
    }
    try { localStorage.setItem(KEY + '.preimport', JSON.stringify(db)); } catch (e) {}      // permette «Annulla ultimo import»
    if (!p) {
      p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), code: nuovoCodice(), sex: f.get('sex'), age: +f.get('age'), height: +f.get('height'),
        peso: +String(f.get('peso')).replace(',', '.'), dx: f.get('dx'), politrauma: f.get('politrauma'), days: {} };
      p.pu = Date.now();
      db.patients.push(p);
    }
    const st = applica(p, dati.giorni, db.operatore);
    savePatient(p);
    esito(p, st);
  };

  function esito(p, st) {
    const conta = {};
    for (const v of Object.values(dati.giorni)) for (const k of Object.keys(v)) conta[k] = (conta[k] || 0) + 1;
    conta.urea = conta.urea_i; conta.glic = conta.glic_media;
    const si = Object.keys(NOME).filter(k => conta[k]), no = Object.keys(NOME).filter(k => !conta[k]);
    const scartati = Object.entries(dati.fuori).map(([k, n]) => `${NOME[k] || k} (${n})`);
    q('#m3corpo').innerHTML = `<div class="card"><h3>Importato in ${esc(p.code)}</h3>
      <p>${st.giornate} giornate aggiunte o aggiornate.${st.mano ? ` Lasciati com'erano ${st.mano} valori diversi già presenti.` : ''}</p>
      <table><thead><tr><th>Esame</th><th>Giornate</th></tr></thead><tbody>${si.map(k => `<tr><td>${NOME[k]}</td><td>${conta[k]}</td></tr>`).join('')}</tbody></table>
      ${no.length ? `<p class="muted">Nessun valore nel file per: ${no.map(k => NOME[k]).join(', ')}.</p>` : ''}
      ${conta.uun && !conta.uun_tot ? '<div class="note">C\'è l\'urea urinaria in concentrazione ma non il totale: controlla che sia sulla raccolta delle 24 h.</div>' : ''}
      ${dati.ignoti.length ? `<div class="note">Non importati perché l'unità non è riconosciuta: ${esc(dati.ignoti.join(', '))}.</div>` : ''}
      ${scartati.length ? `<div class="note">Valori fuori dai limiti dell'app, non importati: ${scartati.join(', ')}.</div>` : ''}
      <a class="btn primary" href="#/p/${esc(p.id)}">Apri ${esc(p.code)}</a>
      <button type="button" class="btn" data-act="m3Elenco">Importa un altro ricovero</button></div>`;
    q('#m3corpo').scrollIntoView();
  }

  async function leggiFile(file) {
    const stato = q('#m3stato');
    aperto = dati = null; q('#m3corpo').innerHTML = '';
    stato.textContent = 'Leggo il file…';
    try { aperto = await apri(await file.arrayBuffer()); stato.textContent = `${aperto.ricoveri.length} ricoveri nel file.`; elenco(); }
    catch (e) { stato.textContent = e.message; }
  }

  NT.viewM3 = () => ({ title: 'Importa da M3', sub: 'Esami di laboratorio', back: '#/', html: `
    <div class="card"><h3>Esportazione Excel di M3</h3>
      <p>Il file viene letto su questo dispositivo: non viene inviato né salvato. Nome, data di nascita e codici di cartella non entrano nell'app.</p>
      <div class="note">Il file contiene dati identificativi: tienilo al sicuro e cancellalo quando non serve più.</div>
      <input id="m3file" type="file" accept=".xlsx">
      <div id="m3stato" class="hint"></div></div>
    <div id="m3corpo"></div>
    <details class="sec"><summary>Come vengono scelti i valori</summary>
      <p class="muted">Sono scelte dell'app, non del protocollo.</p>
      <ul>
        <li>Il giorno 1 è il giorno di calendario dell'ingresso in reparto; i prelievi precedenti non si importano.</li>
        <li>Per ogni giornata vale il primo prelievo.</li>
        <li>Potassio solo da emogas; emoglobina solo da laboratorio; sodio in due campi e due grafici, laboratorio ed emogas.</li>
        <li>Emogas: il primo arterioso del giorno; il venoso solo se l'arterioso manca.</li>
        <li>Glicemia media e massima: tutti i valori del giorno, laboratorio ed emogas.</li>
        <li>Urea di inizio periodo = quella del giorno; urea di fine periodo = quella del giorno dopo.</li>
        <li>L'urea urinaria registrata prima delle 12 va al giorno precedente.</li>
        <li>Cortisolo solo se prelevato prima delle 10.</li>
        <li>Un nuovo import aggiorna i valori arrivati da M3 e non tocca quelli che hai scritto o corretto a mano.</li>
      </ul></details>`,
    after: () => {
      q('#m3file').addEventListener('change', e => { const f = e.target.files[0]; if (f) leggiFile(f); });
      dati = null;
      if (aperto) { q('#m3stato').textContent = `${aperto.ricoveri.length} ricoveri nel file già aperto.`; elenco(); }
    } });

  Object.assign(NT.azioni, {
    m3Elenco: () => { dati = null; elenco(); window.scrollTo(0, 0); },
    m3Scegli: async t => {
      const stato = q('#m3stato');
      q('#m3corpo').innerHTML = '<div class="card muted">Leggo gli esami del ricovero…</div>';
      try { dati = await aperto.leggi(+t.dataset.n); if (location.hash === '#/m3') scheda(); }
      catch (e) { if (stato) stato.textContent = e.message; elenco(); }
    },
  });
})();
