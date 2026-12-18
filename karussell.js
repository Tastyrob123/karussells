/* Baut ein Karussell aus window.HAUS (Farben) und window.FOLIEN (Inhalt).
   Folien-Arten:
     titel   – Hausfoto randlos oben (foto:'oben') oder im Rahmen unten (foto:'unten'), dazu der grosse Titel
     punkt   – Nummer, Überschrift, Werkzeug-Name, Text, Werkzeug-Bild; lage:'oben' (Text oben) oder 'unten' (Bild oben)
     schluss – Frage und Satz, Hausfoto randlos oben oder im Rahmen unten */
(function () {
  const H = window.HAUS, F = window.FOLIEN;
  const zwei = n => String(n).padStart(2, '0');
  const BREIT = 912, HOCH = 570, ENDE = 1196;

  function grund(g) {
    const d = H.gruende[g];
    let bg = d.farbe;
    if (d.tapete) bg += ` url(bilder/${d.tapete}) 50% 0/360px 360px`;
    return `background:${bg};--t:${d.text};--l:${d.lauf};--z:${d.akzent};--s:${d.linie}`;
  }

  function folie(f, k) {
    const d = H.gruende[f.grund], anker = 'bilder/' + (d.hell ? 'tasty-anker-navy.svg' : 'tasty-anker-weiss.svg');
    let innen = '';
    if (f.art === 'titel' || f.art === 'schluss') {
      innen = `<div class="blk"><h1>${f.titel}</h1>${f.text ? `<div class="unter">${f.text}</div>` : ''}</div>`;
      if (f.foto) innen += `<img class="foto${f.foto === 'unten' ? ' rand' : ''}" src="bilder/${f.bild}" alt="${f.alt}" decoding="sync">`;
    }
    if (f.art === 'punkt') {
      innen = `<div class="blk"><div class="zeile"><div class="nr">${f.nr}</div><h2>${f.titel}</h2></div>
        <div class="werkzeug">${f.werkzeug}</div><p>${f.text}</p></div>
        <img class="bild" src="bilder/${f.bild}" alt="${f.alt}" decoding="sync">`;
    }
    return `<div class="platz" data-massstab><div class="folie${d.hell ? ' hell' : ''}" data-n="${k + 1}" data-art="${f.art}" data-lage="${f.lage || f.foto || ''}" style="${grund(f.grund)}">${innen}
      <div class="fuss"><span class="marke"><img src="${anker}" alt="">TASTY STUDIOS</span><span class="seite"><i></i>${zwei(k + 1)} / ${zwei(F.length)}</span></div></div></div>`;
  }

  function legen() {
    document.querySelectorAll('.folie').forEach(f => {
      const blk = f.querySelector('.blk'), bild = f.querySelector('img.bild'), foto = f.querySelector('img.foto');
      const lage = f.dataset.lage;
      if (f.dataset.art === 'punkt') {
        bild.style.left = '84px'; bild.style.width = BREIT + 'px'; bild.style.height = HOCH + 'px';
        if (lage === 'unten') {           // Bild oben, Text darunter
          bild.style.top = '96px';
          const frei = ENDE - (96 + HOCH);
          blk.style.top = 96 + HOCH + Math.max(56, Math.round((frei - blk.offsetHeight) / 2)) + 'px';
        } else {                          // Text oben, Bild mittig darunter
          blk.style.top = '90px';
          const textEnde = 90 + blk.offsetHeight, frei = ENDE - textEnde;
          bild.style.top = textEnde + Math.max(40, Math.round((frei - HOCH) / 2)) + 'px';
        }
      } else if (foto && lage === 'oben') {   // Foto randlos oben, Text darunter
        const h = f.dataset.art === 'titel' ? 660 : 600;
        Object.assign(foto.style, { left: 0, top: 0, width: '1080px', height: h + 'px' });
        blk.style.top = h + 64 + 'px';
      } else if (foto) {                      // Text oben, Foto im Rahmen darunter
        blk.style.top = '90px';
        const oben = 90 + blk.offsetHeight + 56;
        Object.assign(foto.style, { left: '84px', top: oben + 'px', width: BREIT + 'px', height: ENDE - oben + 'px' });
      } else {
        blk.style.top = '400px';
      }
    });
  }

  function pruefen() {
    const fehler = [];
    ['400 20px Antonio', '400 20px "Instrument Sans"', '400 20px "DM Mono"'].forEach(s => { if (!document.fonts.check(s)) fehler.push('Schrift fehlt: ' + s); });
    document.querySelectorAll('.folie').forEach(f => {
      const n = 'Folie ' + f.dataset.n, blk = f.querySelector('.blk'), fuss = f.querySelector('.fuss');
      const unten = blk.offsetTop + blk.offsetHeight;
      if (blk.scrollWidth > blk.clientWidth + 1) fehler.push(n + ': Text breiter als die Folie');
      if (unten > fuss.offsetTop - 24) fehler.push(n + ': Text reicht in die Fusszeile');
      f.querySelectorAll('img').forEach(i => { if (!i.naturalWidth) fehler.push(n + ': Bild lädt nicht ' + i.getAttribute('src')); });
      const bild = f.querySelector('img.bild');
      if (bild) {
        if (Math.abs(bild.naturalWidth * 10 - bild.naturalHeight * 16) > bild.naturalWidth * 0.004) fehler.push(n + ': Werkzeug-Bild nicht 16:10');
        const bo = bild.offsetTop, bu = bo + bild.offsetHeight;
        if (bu > fuss.offsetTop - 20) fehler.push(n + ': Bild reicht in die Fusszeile');
        if (blk.offsetTop < bu && unten > bo) fehler.push(n + ': Text und Bild überschneiden sich');
      }
      const foto = f.querySelector('img.foto');
      if (foto && foto.offsetHeight < 360) fehler.push(n + ': Foto zu klein (' + foto.offsetHeight + ' px)');
    });
    document.body.dataset.fehler = fehler.join(' | ');
    document.querySelectorAll('.folie').forEach(f => {
      const eigene = fehler.filter(t => t.startsWith('Folie ' + f.dataset.n + ':') || !t.startsWith('Folie '));
      if (eigene.length) f.insertAdjacentHTML('beforeend', '<div class="warnung">' + eigene.join('<br>') + '</div>');
    });
    document.body.dataset.bereit = '1';
  }

  const q = new URLSearchParams(location.search), nur = +q.get('folie');
  const liste = Number.isInteger(nur) && nur >= 1 && nur <= F.length ? [[F[nur - 1], nur - 1]] : F.map((f, k) => [f, k]);
  if (liste.length === 1) document.body.classList.add('einzeln');
  document.getElementById('blatt').innerHTML = liste.map(([f, k]) => folie(f, k)).join('');
  const bilder = [...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }));
  Promise.all([document.fonts.ready, ...bilder]).then(() => { legen(); pruefen(); });
  if (liste.length > 1) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.platz').forEach((p, k) => { p.style.transitionDelay = (k % 3) * 80 + 'ms'; io.observe(p); });
  }
})();
