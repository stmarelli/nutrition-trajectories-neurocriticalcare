/* Pagina «Approccio nutrizionale»: dai dati inseriti, che cosa valutare oltre a energia e proteine (rialimentazione, tiamina, elettroliti, vitamine e oligoelementi,
   glutammina e alanil-glutammina, Abound). Parte dalla decisione su energia e proteine del Cruscotto e vi aggiunge una scheda per voce, con lo stato di oggi.
   Le dosi sono SOLO quelle scritte nel protocollo di reparto (PRO.Nria.2): dove il protocollo non le indica, la pagina lo dice e non ne inventa.
   Letteratura verificata sui testi: ESPEN 2023, de Man 2025 (micronutrienti), Gunst 2018 (amminoacidi), Haines 2022 (rianalisi di REDOXS), Bear 2019 (HMB).
   Sono suggerimenti per ragionare: la prescrizione resta del medico. Lo stesso contenuto compare nella scheda «Regole e letteratura». */
(function () {
  'use strict';
  const NT = window.NT;
  const R = (tipo, t, src) => ({ tipo, t, src: src || [] });

  // Regole di ogni voce, con l'etichetta della fonte (le stesse della scheda «Regole e letteratura»)
  NT.APPR = {
    rialim: { icona: 'alert', eb: 'Rialimentazione', titolo: 'Rischio di rialimentazione', righe: [
      R('prot', 'Rischio moderato (almeno 2 criteri) o severo (almeno 1): tiamina, controllo frequente di fosfato, magnesio e potassio, correzione pronta degli elettroliti, NE al massimo 10–20 kcal/kg/die nelle prime 24 ore (5 kcal/kg/die se il rischio è severo), poi aumento del 33% del target ogni 1–2 giorni (protocollo 6.3).', ['protocollo']),
      R('app', 'Le indicazioni 6.2 e 6.3 sono lette come una rampa sola: 5 kcal/kg (rischio severo) o 10 (moderato) per 48 ore, poi +33% del fabbisogno (REE di riferimento) ogni 2 giorni, dal primo giorno di nutrizione. Il «Consiglio di oggi» la usa come tetto, calorie non nutrizionali comprese.', ['protocollo']),
      R('prot', 'Con rischio di rialimentazione alto (tabella 6.2): 10 kcal/kg/die per 48 ore, poi aumento lento sotto stretto monitoraggio; con rischio NUTRIC alto, calorie a target pieno in 4–7 giorni.', ['protocollo']),
      R('adatt', 'Fosforo < 2,0 mg/dl, o calo di almeno 0,5 mg/dl rispetto al giorno prima: segnale di rialimentazione; l\'app propone di restringere temporaneamente l\'energia (De Waele e van Zanten 2022 indicano < 500 kcal/die finché si corregge).', ['lauwers25', 'dewaele22']),
    ] },
    tiamina: { icona: 'droplet', eb: 'Vitamina B1', titolo: 'Tiamina', righe: [
      R('prot', 'Rischio di rialimentazione moderato o severo, e alcolismo: tiamina 100–300 mg per via endovenosa per 3 giorni, poi 100 mg/die fino al giorno 7 (protocollo 6.3 e 6.12).', ['protocollo']),
      R('fonte', 'La linea guida ESPEN sui micronutrienti suggerisce 100–300 mg/die per almeno 3–4 giorni dall\'ingresso in terapia intensiva (riportata da de Man 2025); non ci sono prove a favore di dosi farmacologiche prolungate. Lo schema del protocollo fino al giorno 7 rispetta questo minimo.', ['deman25']),
      R('app', 'I 7 giorni si contano dal primo giorno di nutrizione (il protocollo non dice da quando): poi la voce passa a «Schema concluso», salvo un nuovo fosforo < 2,0 mg/dl.', ['protocollo']),
      R('fonte', 'Fattori di rischio di carenza (de Man 2025, tab. 2): età > 65 anni, malnutrizione precedente, alcol, diabete, degenza prolungata, terapia sostitutiva renale, rialimentazione, diuretici. Il 10–40% dei pazienti critici ha tiamina bassa all\'ingresso; la NE standard contiene tiamina e previene nuove carenze.', ['deman25']),
      R('fonte', 'Dosi alte nello shock settico, da sole o con idrocortisone e vitamina C, non hanno ridotto la mortalità in modo coerente; ESPEN 2023 non trova beneficio clinico negli RCT di qualità su vitamina C più tiamina.', ['deman25', 'espen23']),
    ] },
    elettroliti: { icona: 'zap', eb: 'Monitoraggio', titolo: 'Fosfato, magnesio, potassio', righe: [
      R('prot', 'All\'ingresso: potassio, magnesio, fosfato, calcio, glicemia, funzione renale, trigliceridi, peso. Nei primi 3 giorni ogni giorno fosfato, magnesio, sodio, potassio e funzione renale (nei primi 7 giorni se il rischio di rialimentazione è alto). Poi ogni settimana: magnesio, fosfato, calcio, trigliceridi, albumina, AST/ALT, urea e creatinina, azoto urinario, peso, bilancio idrico (protocollo 6.8).', ['protocollo']),
      R('prot', 'Se bassi, integrare prontamente. Il protocollo non indica dosi (l\'unica è il magnesio 1 g × 3/die nella riga della CRRT).', ['protocollo']),
      R('adatt', 'Altri segnali usati dall\'app: fosfato < 0,65 mmol/L e/o insulina > 1 UI/h indicano tolleranza metabolica ridotta (Schmidbauer 2026).', ['schmidbauer26']),
    ] },
    vitamine: { icona: 'flask', eb: 'Micronutrienti', titolo: 'Vitamine e oligoelementi (Cernevit, Addamel, vitamina K e D)', righe: [
      R('prot', 'NE a regime: vitamine e oligoelementi sono in genere coperti, nessuna integrazione in cronico. Nelle fasi iniziali, con la NE non ancora a regime: Cernevit + Addamel per via endovenosa fino al raggiungimento del target (primi 3–5 giorni). Con la NP: Cernevit 1 fiala/die e Addamel 1 fiala/die ogni giorno (protocollo 6.7 e 6.9).', ['protocollo']),
      R('prot', 'Vitamina K: 1 fiala a settimana, perché è l\'unica vitamina non presente in quantità adeguata nella NE standard (protocollo 6.7).', ['protocollo']),
      R('prot', 'Vitamina D: dopo la seconda settimana si aggiungono 25-OH vitamina D, folati e vitamina B12; se manca vitamina D, reintegro secondo lo schema interno (dose unica ad alto dosaggio nella prima settimana: il protocollo non scrive la dose) (6.8).', ['protocollo']),
      R('prot', 'Con CRRT: folati 1 mg/die, vitamina B6 10 mg/die, vitamina B1 25–100 mg/die, selenio 100 mcg/die, magnesio 1 g × 3/die (protocollo 6.12). La riga è intitolata «insufficienza renale cronica» e riguarda i pazienti in CRRT: l\'app la mostra per ogni CRRT, da confermare che valga anche per l\'AKI.', ['protocollo']),
      R('fonte', 'ESPEN 2023: oligoelementi e vitamine ogni giorno con la NP (grado B, consenso forte); antiossidanti ad alte dosi, da soli o in combinazione, non vanno dati senza carenza dimostrata, e gli RCT di qualità su selenio, vitamina D, vitamina C e vitamina C più tiamina non mostrano beneficio clinico. Le concentrazioni ematiche di molti micronutrienti calano con l\'infiammazione, quindi sono difficili da interpretare.', ['espen23']),
      R('fonte', 'ESPEN 2023: la 25-OH vitamina D si può dosare nei pazienti a rischio di carenza (buona pratica); sulla dose e sul momento della somministrazione c\'è incertezza.', ['espen23']),
      R('fonte', 'CRRT: ESPEN 2023 la indica, se dura più di due settimane, come causa nuova di carenze, in particolare di rame; de Man 2025 riporta che una CRRT breve (mediana 2 giorni) non causa una deplezione significativa, e che il rame va misurato nei pazienti a rischio.', ['espen23', 'deman25']),
    ] },
    glutammina: { icona: 'shield', eb: 'Amminoacidi', titolo: 'Glutammina e alanil-glutammina', righe: [
      R('prot', 'Politrauma: glutammina 0,2–0,3 g/kg/die per i primi 5 giorni, da proseguire 10–15 giorni se le ferite sono complesse (protocollo 6.12). Il protocollo non scrive la via.', ['protocollo']),
      R('fonte', 'ESPEN 2023: nel trauma critico, dosi enterali aggiuntive di 0,2–0,3 g/kg/die si possono dare per i primi 5 giorni con la NE e per 10–15 giorni se la guarigione delle ferite è complicata (R27, grado 0, consenso 91%); nei pazienti di terapia intensiva diversi da ustionati e traumatizzati la glutammina enterale aggiuntiva non va data (R28, grado B, consenso 92%); nelle ustioni oltre il 20% della superficie 0,3–0,5 g/kg/die per 10–15 giorni (R26, grado B). La raccomandazione riguarda la via enterale, e le prove sul trauma vengono da traumi multipli: il trauma cranico isolato è un\'estensione.', ['espen23']),
      R('fonte', 'Gunst 2018: due grandi RCT hanno mostrato un possibile danno; REDOXS ha trovato più mortalità con la glutammina nei pazienti con insufficienza multiorgano. In assenza di un RCT che dimostri un beneficio, gli autori non ne raccomandano l\'uso.', ['gunst18aa']),
      R('fonte', 'ESPEN 2023 legge REDOXS con più cautela: la randomizzazione aveva messo più insufficienze d\'organo nei bracci con glutammina, il che spiega in gran parte la mortalità maggiore; una meta-analisi sui soli pazienti stabili ha mostrato un vantaggio.', ['espen23']),
      R('fonte', 'Haines 2022 (rianalisi di REDOXS): il rapporto urea/creatinina vicino al giorno 7 media il rischio di morte associato alla glutammina (HR 1,20; IC 95% 1,04–1,38), senza un effetto diretto (HR 0,90; IC 95% 0,62–1,30): il carico azotato aggiuntivo sembra il meccanismo.', ['haines22']),
      R('app', 'L\'app la segnala come non adatta oggi se c\'è AKI o CRRT, SOFA ≥ 9, UCR > 35, fase acuta o rientro. Sono scelte dell\'app costruite sui segnali qui sopra, non soglie di uno studio.', []),
    ] },
    abound: { icona: 'layers', eb: 'Supplemento proteico', titolo: 'Abound (HMB, arginina, glutammina)', righe: [
      R('prot', 'Se il target proteico non è raggiunto con la NE, mettere in terapia Abound (nota alla tabella 6.2). Il protocollo non indica né dose né momento: valgono la scheda tecnica del prodotto in uso e la decisione del medico.', ['protocollo']),
      R('fonte', 'Composizione secondo il produttore: HMB (calcio β-idrossi-β-metilbutirrato), arginina e glutammina. I contenuti per bustina cambiano tra i mercati: leggi l\'etichetta del prodotto in reparto.', ['abbott']),
      R('fonte', 'HMB: meta-analisi di 15 RCT (2137 pazienti, in condizioni diverse e solo due nel paziente critico): effetto piccolo sulla forza muscolare (SMD 0,31; IC 95% 0,12–0,50) e al limite sulla massa muscolare (SMD 0,25; IC 95% −0,00–0,50; p = 0,05); nessuno studio aveva basso rischio di bias in tutte le categorie.', ['bear19']),
      R('fonte', 'Arginina: nel paziente critico gli RCT danno risultati contrastanti, in alcuni con mortalità aumentata. La quota di glutammina del prodotto ha le stesse cautele della glutammina.', ['gunst18aa']),
      R('app', 'Nelle fonti lette non c\'è uno studio sul prodotto nel paziente neurocritico: è una scelta di reparto. L\'app la mostra come «da valutare» solo se la NE non raggiunge il target proteico e il motore delle proteine non sconsiglia di aumentare; altrimenti come «sconsigliato oggi».', []),
    ] },
  };

  // Punti del protocollo che si contraddicono o non coincidono con la letteratura: segnalati, non risolti
  NT.APPR_CHIARIRE = [
    'Glutammina: il protocollo la prevede nel politrauma e ESPEN 2023 nel trauma critico per via enterale (grado 0); Gunst 2018 e la rianalisi di REDOXS invitano alla cautela, soprattutto con insufficienza d\'organo e carico azotato alto.',
  ];

  const riga = r => `<li>${NT.REG.chip(r.tipo)}${esc(r.t)}${r.src.length ? `<span class="rsrc">${esc(NT.REG.srcTxt(r.src))}</span>` : ''}</li>`;
  const refs = keys => `<p class="src">${[...new Set(keys)].filter(k => REFS[k]).map(k => '• ' + esc(REFS[k])).join('<br>')}</p>`;
  const stt = (tone, sigla, t, why) => ({ tone, sigla, t, why: why || [] });

  // Stato di ogni voce con i dati dell'ultima giornata
  function stati(p, n, d, c, dec, rf, T) {
    const ns = dayNums(p), crrtGg = ns.filter(g => g <= n && p.days[g].crrt === 'Sì').length;
    const ne = ['SNG', 'SND', 'PEG/PEJ', 'NE + NP'].includes(d.via), np = d.via === 'NP' || d.via === 'NE + NP';
    const capAKI = d.aki === 'Sì, senza CRRT' && d.crrt !== 'Sì', fosfGrave = pos(d.p) && d.p < 2.0, acuta = dec.fase === 0 || dec.st.rientro;
    const rischio = rf.level !== 'basso';

    // lo schema della tiamina dura i primi 7 giorni di nutrizione (scelta di reparto: si contano dal primo giorno di nutrizione)
    const gn = NT.giornoNutr(p, n), concluso = gn.giorno > 7;
    const quando = gn.avvio == null ? 'nutrizione non ancora iniziata' : `giorno ${gn.giorno} di nutrizione, dal giorno ${gn.avvio}`;
    const rialim = !rischio && !fosfGrave ? stt('ok', 'Rischio basso', `Rischio di rialimentazione basso${isFinite(rf.bmi) ? ' (BMI ' + fmt(rf.bmi, 1) + ')' : ''}: nutrizione standard, aumento di 20 ml/h ogni 12 ore fino a regime (protocollo).`)
      : stt(rf.level === 'severo' || fosfGrave ? 'bad' : 'warn', fosfGrave && !rischio ? 'Fosforo basso' : 'Rischio ' + rf.level,
          `${rischio ? 'Rischio di rialimentazione ' + rf.level + ' dal profilo.' : ''}${fosfGrave ? ' Fosforo ' + fmt(d.p, 1) + ' mg/dl (< 2,0): segnale di rialimentazione.' : ''} ${concluso && !fosfGrave ? 'Schema dei primi 7 giorni concluso: continua a controllare fosfato, magnesio e potassio.' : 'Dai tiamina, controlla e correggi fosfato, magnesio e potassio, e non superare la rampa del protocollo.'}`,
          !rischio ? [] : [dec.rampa ? `Tetto di oggi ${fmt(dec.rampa.kg, dec.rampa.kg % 1 ? 1 : 0)} kcal/kg (≈ ${fmt(dec.rampa.kcal)} kcal/die): ${rf.level === 'severo' ? 5 : 10} kcal/kg per 48 ore, poi +33% del fabbisogno ogni 2 giorni (6.2–6.3).` : 'Rampa di rialimentazione conclusa: valgono gli obiettivi di fase.']);

    const tRisk = [p.age > 65 ? 'età > 65 anni' : '', d.crrt === 'Sì' ? 'terapia sostitutiva renale' : '', p.rf_comorb && p.rf_comorb !== 'Assente' ? 'comorbidità ad alto rischio segnata (può includere l\'alcolismo)' : ''].filter(Boolean);
    const anche = tRisk.length ? ['Anche: ' + tRisk.join(', ')] : [];
    const tiamina = fosfGrave || (rischio && !concluso) ? stt('warn', 'Indicata dal protocollo', `Tiamina 100–300 mg per via endovenosa per 3 giorni, poi 100 mg/die fino al giorno 7.${fosfGrave && concluso ? ' Nuovo calo del fosforo dopo il giorno 7: lo schema si ripete (scelta dell\'app).' : ''}`, [rischio ? 'Rischio di rialimentazione ' + rf.level : '', fosfGrave ? 'Fosforo ' + fmt(d.p, 1) + ' mg/dl' : '', 'Oggi: ' + quando].filter(Boolean).concat(anche))
      : rischio ? stt('ok', 'Schema concluso', `Lo schema del protocollo arriva al giorno 7: oggi è il ${quando}.${d.crrt === 'Sì' ? ' In CRRT resta la vitamina B1 25–100 mg/die (6.12).' : ''}`, anche)
      : tRisk.length ? stt('', 'Da valutare', 'Nessun criterio del protocollo, ma ci sono fattori di rischio di carenza (de Man 2025): decide il medico.', tRisk)
      : stt('ok', 'Nessun motivo nei dati', 'Nessun criterio del protocollo né fattore di rischio di carenza tra i dati inseriti. Alcolismo noto: stesso schema del protocollo (l\'app non ha un campo dedicato).');

    const fin = rischio ? 7 : 3, vals = [['P', d.p, 'mg/dl'], ['Mg', d.mg, 'mg/dl'], ['K', d.k, 'mmol/L']], man = vals.filter(v => !pos(v[1])).map(v => v[0]);
    const elettroliti = fosfGrave ? stt('bad', 'Fosforo basso', `Fosforo ${fmt(d.p, 1)} mg/dl (< 2,0): integra prontamente e rivaluta l\'energia.`, vals.map(v => `${v[0]} ${pos(v[1]) ? fmt(v[1], 1) + ' ' + v[2] : 'non inserito oggi'}`))
      : n <= fin && man.length ? stt('warn', 'Dosaggio mancante', `Giornata ${n}: il protocollo prevede fosfato, magnesio e potassio ogni giorno fino al giorno ${fin}${rischio ? ' (rischio di rialimentazione alto)' : ''}. Oggi mancano: ${man.join(', ')}.`, vals.filter(v => pos(v[1])).map(v => `${v[0]} ${fmt(v[1], 1)} ${v[2]}`))
      : stt(n <= fin ? 'ok' : 'mute', n <= fin ? 'Dosati oggi' : 'Controllo settimanale', n <= fin ? `Giornata ${n}: dosaggi del giorno inseriti.` : 'Dopo i primi giorni il protocollo prevede fosfato, magnesio e calcio una volta alla settimana.', vals.filter(v => pos(v[1])).map(v => `${v[0]} ${fmt(v[1], 1)} ${v[2]}`));

    const reg = c.pctRee != null && dec.obiettivo ? c.pctRee >= dec.obiettivo.pct[0] : null, v = [];
    if (np) v.push('NP: Cernevit 1 fiala/die e Addamel 1 fiala/die ogni giorno.');
    else if (reg === false && n <= 5) v.push('NE sotto l\'obiettivo di fase nei primi 5 giorni: Cernevit + Addamel per via endovenosa fino al target.');
    else if (reg === false) v.push('NE ancora sotto l\'obiettivo oltre il giorno 5: il protocollo non dice come proseguire, decide il medico.');
    else if (reg === true) v.push('NE a obiettivo: vitamine e oligoelementi coperti, nessuna integrazione.');
    else v.push('Inserisci l\'energia erogata per valutare se la NE è a regime.');
    if (ne && n >= 7) v.push('Vitamina K: 1 fiala a settimana.');
    if (n > 14) v.push('Oltre la seconda settimana: 25-OH vitamina D, folati e vitamina B12 (dal giorno 15, poi ogni settimana).');
    if (d.crrt === 'Sì') v.push('CRRT: folati 1 mg/die, B6 10 mg/die, B1 25–100 mg/die, selenio 100 mcg/die, magnesio 1 g × 3/die (protocollo 6.12).');
    if (crrtGg > 14) v.push(`CRRT da ${crrtGg} giorni: considera di misurare rame, zinco e selenio (ESPEN 2023, de Man 2025).`);
    const dai = np || (reg === false && n <= 5), valuta = reg === false || d.crrt === 'Sì' || n > 14;
    const vitamine = stt(dai ? 'warn' : valuta ? '' : reg ? 'ok' : 'mute', dai ? 'Da integrare' : valuta ? 'Da valutare' : reg ? 'Non serve' : 'Dati mancanti', v[0], v.slice(1));

    const contra = [(d.aki === 'Sì, senza CRRT' || d.aki === 'Sì, CRRT pianificata o in corso' || d.crrt === 'Sì') ? 'AKI o CRRT' : '', pos(d.sofa) && d.sofa >= NT.SOGLIE.sofaAlto ? `SOFA ${fmt(d.sofa)} (≥ ${NT.SOGLIE.sofaAlto})` : '', c.bunCr > 35 ? `UCR ${fmt(c.bunCr, 1)} (> 35)` : '', acuta ? (dec.st.rientro ? 'rientro in fase acuta' : 'fase acuta') : ''].filter(Boolean);
    const trauma = ['TBI', 'Trauma midollare'].includes(p.dx), gl = pos(c.cw) ? `0,2–0,3 g/kg/die ≈ ${fmt(0.2 * c.cw, 1)}–${fmt(0.3 * c.cw, 1)} g/die (peso di calcolo ${fmt(c.cw, 1)} kg)` : '0,2–0,3 g/kg/die';
    const glutammina = contra.length ? stt('bad', 'Sconsigliata oggi', 'I tuoi dati indicano le condizioni in cui REDOXS ha mostrato più mortalità o carico azotato eccessivo.', contra)
      : trauma ? stt('', 'Da valutare (trauma)', `Il protocollo e ESPEN 2023 la consentono nel trauma critico per via enterale: ${gl}, per 5 giorni (10–15 se ferite complesse). Il trauma cranico isolato è un\'estensione dello studio sul politrauma.`, ['Nessun segnale contrario tra AKI, SOFA, UCR e fase'])
      : stt('mute', 'Non raccomandata', 'Senza trauma critico né ustioni gravi ESPEN 2023 non raccomanda la glutammina aggiuntiva (R28, grado B).');

    const tp = dec.targetProt, tgt = tp.prot, sotto = tgt && c.protKg != null && c.protKg < tgt[0] - 0.05;
    const stopP = dec.proteine.motivi.filter(m => m.tipo === 'stop').map(m => m.t).slice(0, 3);
    const abound = !ne ? stt('mute', 'Solo con la NE', 'Il protocollo prevede Abound quando il target proteico non è raggiunto con la NE.')
      : !tgt || c.protKg == null ? stt('mute', 'Dati mancanti', 'Servono il profilo di rischio (target proteico) e le proteine erogate.')
      : !sotto ? stt('ok', 'Non serve', `Proteine ${fmt(c.protKg, 2)} g/kg: il ${tp.nome} (${tgt[0] === tgt[1] ? fmt(tgt[0], 1) : fmt(tgt[0], 1) + '–' + fmt(tgt[1], 1)} g/kg) è raggiunto.`)
      : dec.proteine.az === 'sali' && !capAKI ? stt('', 'Da valutare', `Proteine ${fmt(c.protKg, 2)} g/kg sotto il ${tp.nome} e nessun segnale contrario: il protocollo prevede Abound. Dose: scheda tecnica del prodotto.`, contra.length ? ['Contiene glutammina: ' + contra.join(', ')] : [])
      : stt('bad', 'Sconsigliato oggi', 'Il motore delle proteine sconsiglia di aumentare oggi: l\'Abound aggiunge carico azotato (arginina e glutammina).', capAKI ? ['AKI senza CRRT: tetto 0,8 g/kg/die'].concat(stopP) : stopP);
    return { rialim, tiamina, elettroliti, vitamine, glutammina, abound };
  }

  /* ---------- Pagina ---------- */
  NT.approccio = function (p) {
    const ns = dayNums(p);
    if (!ns.length) return `<div class="card empty">${ic('check', 36)}<p><b>Nessuna giornata registrata</b><br>Inserisci la prima giornata: la pagina userà fase, laboratorio e nutrizione per proporre che cosa valutare.</p></div>
      <button class="btn primary" data-act="newDay" data-id="${p.id}">${ic('plus', 18)} Prima giornata</button>`;
    const n = ns[ns.length - 1], d = p.days[n], c = derived(p, d), T = targets(p), dec = NT.decisione(p, n, d), rf = refeeding(p), st = stati(p, n, d, c, dec, rf, T);
    const profilo = T ? `<span class="chip ${T.nutric.high ? 'warn' : 'ok'}">NUTRIC ${T.nutric.score}</span><span class="chip ${rf.level === 'basso' ? 'ok' : rf.level === 'severo' ? 'bad' : 'warn'}">rialimentazione ${rf.level}</span><span class="chip mute">protocollo: ${T.kcal[0] === T.kcal[1] ? T.kcal[0] : T.kcal[0] + '–' + T.kcal[1]} kcal/kg · ${T.prot[0] === T.prot[1] ? fmt(T.prot[0], 1) : fmt(T.prot[0], 1) + '–' + fmt(T.prot[1], 1)} g/kg</span>`
      : `<span class="chip warn">profilo di rischio incompleto</span>`;
    const scheda = k => { const v = NT.APPR[k], s = st[k];
      return `<div class="card">${NT.qh(v.icona, v.eb, v.titolo)}<div class="gate-top"><span class="chip ${s.tone}">${esc(s.sigla)}</span></div><p class="dx">${esc(s.t)}</p>`
        + `${s.why.length ? `<ul class="dm">${s.why.map(w => `<li>• ${esc(w)}</li>`).join('')}</ul>` : ''}`
        + `<details class="ins info"><summary>Protocollo e letteratura</summary><ul class="rl">${v.righe.map(riga).join('')}</ul>${refs(v.righe.flatMap(r => r.src))}</details></div>`; };
    return `<div class="card">${NT.qh('check', 'Approccio nutrizionale · giornata ' + n, 'Da dove partire oggi')}<div class="gate-top">${profilo}</div>${NT.decisioneHtml(dec)}</div>`
      + ['rialim', 'tiamina', 'elettroliti', 'vitamine', 'glutammina', 'abound'].map(scheda).join('')
      + `<a class="btn full" href="#/p/${p.id}/dosare">${ic('flask', 18)} Cosa dosare e quando</a>`
      + `<div class="card"><details class="ins info"><summary>Punti del protocollo da chiarire</summary><ul class="rl">${NT.APPR_CHIARIRE.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`
      + `<p class="hint">Suggerimenti per ragionare, con l'etichetta di ogni fonte. Le dosi sono solo quelle del protocollo di reparto: dove non ci sono, la scheda lo dice. La prescrizione resta del medico. <a href="#/regole">Tutte le regole e le fonti</a>.</p></div>`;
  };

  // Sezione per la scheda delle regole (usata da assets/regole.js)
  NT.approccioSezione = () => ({ id: 'approccio', titolo: 'Approccio nutrizionale: micronutrienti e amminoacidi', intro: 'Che cosa propone la pagina «Approccio nutrizionale» oltre a energia e proteine, e con quali fonti. Le dosi sono solo quelle del protocollo di reparto.',
    blocchi: Object.values(NT.APPR).map(v => [v.titolo, v.righe]), extra: 'Punti del protocollo da chiarire: ' + NT.APPR_CHIARIRE.join(' · ') });
})();
