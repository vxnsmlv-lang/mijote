import { INGREDIENTS, ING, RAYONS, LIEUX, SUBS } from './ingredients.js';
import { CONSEILS } from './recettes.js';
import * as E from './engine.js';
import { charger, sauver, exporter, importer, persister, defaut } from './store.js';

// ---------------------------------------------------------------- état
let S = charger();
let vue = 'accueil';
let ui = { filtre: 'tous', recherche: '', lieu: 'frigo', deplacer: null, recetteOuverte: null };
let annulation = null;

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function maj({ replan = true, snapshot = null } = {}) {
  if (snapshot) annulation = snapshot;
  if (replan) E.planifier(S);
  if (!sauver(S)) toast("Attention : l'espace de stockage est plein. Supprime quelques photos.");
  rendre();
}
const snap = () => JSON.stringify(S);

// ---------------------------------------------------------------- icônes (trait fin)
const P = {
  accueil: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
  semaine: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  recettes: '<path d="M6 4.5h10a2 2 0 0 1 2 2V20H8a2 2 0 0 1-2-2z"/><path d="M6 18a2 2 0 0 1 2-2h10"/><path d="M10 8.5h5"/>',
  stock: '<rect x="6" y="3.5" width="12" height="17" rx="2.5"/><path d="M6 10h12M9 6.5v1.5M9 12.5v2"/>',
  courses: '<path d="M4 5h2l2 10h9.5l2-7H7.2"/><circle cx="9.5" cy="18.5" r="1.3"/><circle cx="16.5" cy="18.5" r="1.3"/>',
  moi: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.2-3.4 4-5 7-5s5.8 1.6 7 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M8 8v8M11 8v8M14 8v8M17 8v8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  horloge: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  coeur: '<path d="M12 19.5s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2c0 5.2-7 9.5-7 9.5z"/>',
  plus3: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  feuille: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>',
  photo: '<rect x="4" y="7" width="16" height="12" rx="3"/><circle cx="12" cy="13" r="3"/><path d="M9 7l1.5-2h3L15 7"/>',
  fleche: '<path d="m9 6 6 6-6 6"/>',
  retour: '<path d="m15 6-6 6 6 6"/>',
  etoile: '<path d="m12 4 2.3 5 5.2.5-4 3.6 1.2 5.2L12 15.7 7.3 18.3l1.2-5.2-4-3.6 5.2-.5z"/>',
  sport: '<circle cx="15" cy="5.5" r="1.8"/><path d="M8 20l3-5 3 2v4M6.5 11.5 10 9l3 1 2 3 3 .5"/><path d="M10 9l1 6"/>',
  poubelle: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
  bouger: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>',
  cadenas: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>',
  telecharger: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

// ---------------------------------------------------------------- outils d'affichage
const TYPES = { ecole: 'École', entreprise: 'Entreprise', vacances: 'Vacances' };
const SPORTS = [['crossfit', 'CrossFit'], ['escalade', 'Escalade'], ['elliptique', 'Elliptique'], ['course', 'Course'], ['autre', 'Autre']];
const recetteDe = (id) => E.recette(S, id);
const tempsTotal = (r) => r.prep + r.cuisson;
function vignette(r, cls = '') {
  const ph = S.photos[r.id];
  if (ph) return `<div class="vign ${cls}" style="background-image:url('${ph}')"></div>`;
  const motifs = ['m-vichy', 'm-pois', 'm-etoiles', 'm-marbre'];
  const m = motifs[Math.abs([...r.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % motifs.length];
  return `<div class="vign ${m} ${cls}"><span>${esc(r.nom[0])}</span></div>`;
}
function etatRecette(r, portions = 1) {
  const a = E.analyse(S, r, portions, {});
  const m = a.manque.filter((x) => !x.base);
  if (!m.length) return `<span class="pastille ok">${ic('check')} Faisable</span>`;
  return `<span class="pastille manque">Il manque ${m.length}</span>`;
}

// ---------------------------------------------------------------- rendu principal
function rendre() {
  const app = $('#app');
  const titres = { accueil: '', semaine: 'Ma semaine', recettes: 'Recettes', stock: 'Ma cuisine', courses: 'Courses', moi: 'Moi' };
  let html = '';
  if (vue === 'accueil') html = vueAccueil();
  else if (vue === 'semaine') html = vueSemaine();
  else if (vue === 'recettes') html = vueRecettes();
  else if (vue === 'stock') html = vueStock();
  else if (vue === 'courses') html = vueCourses();
  else if (vue === 'moi') html = vueMoi();
  app.innerHTML = `
    <header class="entete ${vue === 'accueil' ? 'grand' : ''}">
      ${vue === 'accueil' ? enteteAccueil() : `<h1>${titres[vue]}</h1>`}
      <button class="btn-rond" data-a="aller" data-v="moi" aria-label="Moi">${ic('moi')}</button>
    </header>
    ${ui.deplacer ? `<div class="bandeau-deplacer">Choisis le créneau où mettre ce repas <button class="lien" data-a="annuler-deplacer">Annuler</button></div>` : ''}
    <main class="contenu">${html}</main>
    <nav class="barre">
      ${[['accueil', 'Accueil'], ['semaine', 'Semaine'], ['recettes', 'Recettes'], ['stock', 'Stock'], ['courses', 'Courses']].map(([v, l]) => `
        <button class="${vue === v ? 'actif' : ''}" data-a="aller" data-v="${v}">${ic(v)}<span>${l}</span></button>`).join('')}
    </nav>`;
}

// ---------------------------------------------------------------- ACCUEIL
function enteteAccueil() {
  const h = new Date().getHours();
  const salut = h < 18 ? 'Bonjour' : 'Bonsoir';
  return `<div><p class="sur-titre">${esc(E.fmtDate(E.today()))}</p><h1 class="titre-serif">${salut}${S.profil.prenom ? ' ' + esc(S.profil.prenom) : ''}</h1></div>`;
}
function prochainRepas() {
  const t = E.today();
  for (let d = t; d <= E.addDays(t, 2); d = E.addDays(d, 1)) for (const c of E.creneaux(S, d)) { if (!E.aVenir(d, c)) continue; return [d, c, E.getSlot(S, d, c)]; }
  return null;
}
function questionsEnAttente() {
  const t = E.today(); const out = [];
  for (let d = E.addDays(t, -4); d <= t; d = E.addDays(d, 1)) for (const c of ['dejeuner', 'diner']) {
    const s = E.getSlot(S, d, c);
    if (s && s.statut === 'prevu' && s.role !== 'libre' && !E.aVenir(d, c)) out.push([d, c, s]);
  }
  return out;
}
function vueAccueil() {
  if (!S.profil.age && !S.installe) return carteBienvenue();
  let h = '';
  // Rappel export
  const jExp = E.diffDays((S.derniereExport || S.installe || new Date().toISOString()).slice(0, 10), E.today());
  if (jExp >= 30 && Object.keys(S.stock).length) h += `<div class="carte rappel">${ic('telecharger')}<div><b>Pense à sauvegarder</b><p>Ta dernière sauvegarde date ${S.derniereExport ? `de ${jExp} jours` : "de… jamais"}.</p></div><button class="btn petit" data-a="exporter">Sauvegarder</button></div>`;
  // Questions sur les repas passés
  const qs = questionsEnAttente();
  if (qs.length) {
    const [d, c, s] = qs[0]; const r = recetteDe(s.r);
    h += `<section class="carte question"><p class="sur-titre">Petite question</p>
      <h3>${E.relDay(d) === 'hier' ? 'Hier' : esc(E.fmtDate(d))}, ${E.nomCreneau(S, d, c).toLowerCase()} : tu as mangé ${esc(r ? r.nom : 'le plat prévu')} ?</h3>
      <div class="rangee">
        <button class="btn" data-a="${s.role === 'restes' ? 'restes-manges' : 'cuisine'}" data-d="${d}" data-c="${c}">Oui</button>
        <button class="btn secondaire" data-a="pas-mange" data-d="${d}" data-c="${c}">Non</button>
      </div>${qs.length > 1 ? `<p class="discret">${qs.length - 1} autre${qs.length > 2 ? 's' : ''} repas à confirmer ensuite.</p>` : ''}</section>`;
  }
  // Repas à venir
  const pr = prochainRepas();
  if (pr) {
    const [d, c, s] = pr; const r = s && s.r ? recetteDe(s.r) : null;
    h += `<section class="carte repas-du-jour">
      <p class="sur-titre">${E.relDay(d) === "aujourd'hui" ? (c === 'diner' ? 'Ce soir' : 'Ce midi') : esc(E.relDay(d)) + ', ' + E.nomCreneau(S, d, c).toLowerCase()}</p>
      ${r ? `
        <div class="repas-ligne" data-a="voir-recette" data-r="${r.id}" data-d="${d}" data-c="${c}">${vignette(r, 'grande')}
          <div><h2>${esc(nomPlat(r, s))}</h2><p class="meta">${ic('horloge')} ${tempsTotal(r)} min · ${esc(r.ustensiles)}</p>
          ${s.role === 'restes' ? '<span class="pastille sauge">Restes : rien à cuisiner</span>' : s.portions > 1 ? `<span class="pastille rose">Cuisine ${s.portions} portions</span>` : ''}</div></div>
        ${noteGamelle(d, c, s)}
        <div class="rangee">
          ${s.role === 'restes' ? `<button class="btn" data-a="restes-manges" data-d="${d}" data-c="${c}">${ic('check')} C'est mangé</button>` : `<button class="btn" data-a="cuisine" data-d="${d}" data-c="${c}">${ic('check')} J'ai cuisiné</button>`}
          <button class="btn secondaire" data-a="pas-envie" data-d="${d}" data-c="${c}">Pas envie</button>
        </div>
        <button class="lien" data-a="pas-mange" data-d="${d}" data-c="${c}">Je ne mange pas à la maison</button>`
      : s && s.role === 'libre' ? `<h2>Repas libre</h2><p class="discret">Tu as choisi de laisser ce repas libre.</p>`
      : `<h2>Rien de prévu</h2><p class="discret">${S.courses.conseil && S.courses.conseil <= d ? "Ton stock ne suffit plus pour un vrai repas : c'est le moment de faire les courses." : 'Aucun plat trouvé pour ce créneau.'}</p><button class="btn secondaire" data-a="pas-envie" data-d="${d}" data-c="${c}">Que puis-je faire avec ce que j'ai ?</button>`}
    </section>`;
  }
  // Courses + frigo
  const dc = S.courses.date || S.courses.conseil;
  const nbListe = S.courses.liste.filter((x) => !x.retire).length;
  const fin = S.courses.couvertJusqua;
  const jours = fin ? E.diffDays(E.today(), fin) : 0;
  const etat = jours >= 7 ? ['Bien rempli', 'sauge'] : jours >= 3 ? ['Correct', 'creme'] : ['Presque vide', 'rose'];
  h += `<div class="grille2">
    <section class="carte mini" data-a="aller" data-v="courses"><p class="sur-titre">Prochaines courses</p>
      <h3>${dc ? esc(E.relDay(dc)) : 'Pas avant 2 semaines'}</h3><p class="discret">${S.courses.date ? 'date choisie' : dc ? 'date conseillée' : 'ton stock suffit'}${nbListe ? ` · ${nbListe} article${nbListe > 1 ? 's' : ''}` : ''}</p></section>
    <section class="carte mini" data-a="aller" data-v="stock"><p class="sur-titre">Mon frigo</p>
      <h3><span class="point ${etat[1]}"></span>${etat[0]}</h3><p class="discret">${fin && jours < 20 ? `de quoi tenir jusqu'à ${esc(E.relDay(fin))}` : 'de quoi tenir 2 semaines'}</p></section>
  </div>`;
  const af = E.aFinir(S);
  if (af.length) h += `<section class="carte"><p class="sur-titre">À finir vite</p><div class="puces">${af.slice(0, 6).map((x) => `<span class="puce ${x.j <= 1 ? 'urgent' : ''}">${esc(ING[x.id].nom)} · ${x.j < 0 ? 'dépassé' : x.j === 0 ? "aujourd'hui" : x.j === 1 ? 'demain' : x.j + ' j'}</span>`).join('')}</div>
    <button class="lien" data-a="aller-recettes-filtre" data-f="finir">Voir les recettes qui les utilisent</button></section>`;
  // Sport
  const sj = S.sport[E.today()] || [];
  h += `<section class="carte"><p class="sur-titre">${ic('sport')} Mon sport aujourd'hui</p>
    ${sj.length ? `<p class="fait">${sj.map((x) => esc(nomSport(x))).join(' · ')} <button class="lien" data-a="sport-effacer">effacer</button></p>` : ''}
    <div class="puces">${SPORTS.map(([k, l]) => `<button class="puce choix" data-a="sport" data-k="${k}">${l}</button>`).join('')}</div></section>`;
  // Conseil
  const cs = CONSEILS[E.diffDays('2026-01-01', E.today()) % CONSEILS.length >= 0 ? E.diffDays('2026-01-01', E.today()) % CONSEILS.length : 0];
  h += `<section class="carte conseil">${ic('feuille')}<div><p>${esc(cs.t)}</p><a href="${cs.u}" target="_blank" rel="noopener">Source : ${esc(cs.s)}</a></div></section>`;
  return h;
}
function noteGamelle(d, c, s) {
  if (s.role !== 'cuisine' || s.portions < 2) return '';
  const k = E.slotKey(d, c);
  for (const [d2, cr] of Object.entries(S.plan)) for (const [c2, s2] of Object.entries(cr)) if (s2.src === k) {
    const g = E.estGamelle(S, d2, c2);
    return `<p class="note">${ic('feuille')} La 2ᵉ portion sera ${g ? 'ta gamelle de' : 'pour'} ${esc(E.relDay(d2))}${g ? '' : c2 === 'diner' ? ' soir' : ' midi'} : mets-la en boîte dès que c'est cuit.</p>`;
  }
  return '';
}
const nomSport = (x) => (SPORTS.find(([k]) => k === x.k)?.[1] || x.k) + (x.min ? ` ${x.min} min` : '');
function carteBienvenue() {
  return `<section class="carte bienvenue m-pois-doux">
    <h2 class="titre-serif">Bienvenue dans Mijote</h2>
    <p>Ton assistante de cuisine : elle te propose quoi manger avec ce que tu as, en quelles quantités, et quand faire les courses.</p>
    <ol class="etapes-intro"><li>Renseigne ton profil (pour ajuster les quantités)</li><li>Fais le tour de ta cuisine</li><li>Laisse Mijote préparer ta semaine</li></ol>
    <button class="btn plein" data-a="aller" data-v="moi">Commencer</button>
    <button class="lien" data-a="code-config">J'ai un code de configuration</button>
    <button class="lien" data-a="importer">J'ai une sauvegarde à importer</button>
  </section>`;
}

// ---------------------------------------------------------------- SEMAINE
function vueSemaine() {
  const t = E.today(); let h = `<div class="actions-haut">
    <button class="btn petit" data-a="generer">${ic('feuille')} Compléter le menu</button>
    <button class="btn petit secondaire" data-a="refaire">Tout refaire</button>
    <button class="btn petit secondaire" data-a="batch">Batch cooking</button></div>`;
  for (let i = 0; i < 14; i++) {
    const d = E.addDays(t, i); const ty = E.typeJour(S, d); const cr = E.creneaux(S, d);
    const we = (E.dow(d) === 0 || E.dow(d) === 6) && ty !== 'vacances';
    h += `<section class="jour"><div class="jour-titre"><h3>${i === 0 ? "Aujourd'hui" : i === 1 ? 'Demain' : esc(E.fmtDate(d))}</h3><span class="badge ${we ? 'weekend' : ty}">${we ? 'Week-end' : TYPES[ty]}</span></div>`;
    if (!cr.length) h += `<p class="discret vide">Vacances : rien à planifier.</p>`;
    for (const c of cr) h += carteCreneau(d, c);
    if (ty === 'ecole' && E.dow(d) > 0 && E.dow(d) < 6) h += `<p class="discret petite-note">Midi : cantine</p>`;
    h += `</section>`;
  }
  return h;
}
function remplDe(s) {
  if (!s) return null; if (s.remplace) return s.remplace;
  if (s.src) { const [d, c] = s.src.split('|'); return E.getSlot(S, d, c)?.remplace || null; }
  return null;
}
// Nom du plat adapté à ce qui remplace (ou manque) dans ta cuisine.
function nomPlat(r, s = null, a = null) {
  const rp = remplDe(s) || a?.remplace || (s ? null : E.analyse(S, r, 1, {}).remplace);
  return E.nomAdapte(S, r, rp || []);
}
function carteCreneau(d, c) {
  const s = E.getSlot(S, d, c); const r = s?.r ? recetteDe(s.r) : null;
  const passe = !E.aVenir(d, c);
  const cible = ui.deplacer && !passe ? `data-a="deposer" data-d="${d}" data-c="${c}"` : '';
  const statut = s?.statut === 'mange' ? '<span class="pastille sauge">Mangé</span>' : s?.statut === 'pas-mange' ? '<span class="pastille creme">Pas mangé ici</span>' : '';
  let corps;
  if (r) corps = `<div class="creneau-corps" ${cible || `data-a="voir-recette" data-r="${r.id}" data-d="${d}" data-c="${c}"`}>${vignette(r)}<div><p class="creneau-nom">${esc(nomPlat(r, s))}</p>
      <p class="meta">${s.role === 'restes' ? 'Restes' : `${tempsTotal(r)} min${s.portions > 1 ? ` · ${s.portions} portions` : ''}`}${s.pret ? ' · déjà préparé' : ''}${s.verrou ? ' · ' + ic('cadenas', 'mini') : ''}</p>${statut}</div></div>`;
  else if (s?.role === 'libre') corps = `<div class="creneau-corps" ${cible}><div class="vign vide"></div><div><p class="creneau-nom">Libre</p><p class="meta">Pas de plat prévu</p></div></div>`;
  else corps = `<div class="creneau-corps" ${cible || `data-a="choisir-plat" data-d="${d}" data-c="${c}"`}><div class="vign vide">${ic('plus')}</div><div><p class="creneau-nom discret">À compléter</p><p class="meta">${S.courses.conseil && d >= S.courses.conseil && (!S.courses.date || d < S.courses.date) ? 'Stock insuffisant avant les courses' : 'Touche pour choisir un plat'}</p></div></div>`;
  return `<div class="creneau ${ui.deplacer === E.slotKey(d, c) ? 'en-deplacement' : ''} ${cible ? 'cible' : ''} ${passe ? 'passe' : ''}">
    <span class="creneau-label">${E.nomCreneau(S, d, c)}</span>${corps}
    ${!passe && !ui.deplacer ? `<button class="btn-rond petit" data-a="menu-creneau" data-d="${d}" data-c="${c}" aria-label="Options">${ic('plus3')}</button>` : ''}</div>`;
}

// ---------------------------------------------------------------- RECETTES
function vueRecettes() {
  const filtres = [['tous', 'Toutes'], ['jai', "Avec ce que j'ai"], ['finir', 'À finir vite'], ['rapide', '15 min'], ['batch', 'Batch cooking'], ['gamelle', 'Gamelle'], ['favoris', 'Favoris'], ['perso', 'Mes recettes']];
  let list = E.toutesRecettes(S);
  const q = ui.recherche.trim().toLowerCase();
  if (q) list = list.filter((r) => (r.nom + ' ' + r.cuisine + ' ' + r.ing.map(([id]) => ING[id]?.nom || '').join(' ')).toLowerCase().includes(q));
  const af = E.aFinir(S).map((x) => x.id);
  if (ui.filtre === 'jai') list = list.filter((r) => E.analyse(S, r, 1, {}).ok);
  if (ui.filtre === 'finir') list = list.filter((r) => r.ing.some(([id]) => af.includes(id))).sort((a, b) => b.ing.filter(([id]) => af.includes(id)).length - a.ing.filter(([id]) => af.includes(id)).length);
  if (ui.filtre === 'rapide') list = list.filter((r) => tempsTotal(r) <= 15);
  if (ui.filtre === 'batch') list = list.filter((r) => r.batch);
  if (ui.filtre === 'gamelle') list = list.filter((r) => r.gamelle);
  if (ui.filtre === 'favoris') list = list.filter((r) => S.favoris.includes(r.id));
  if (ui.filtre === 'perso') list = S.recettesPerso;
  if (ui.filtre === 'tous' && !q) list = [...list].sort((a, b) => E.analyse(S, b, 1, {}).couverture - E.analyse(S, a, 1, {}).couverture);
  return `<div class="recherche"><input type="search" placeholder="Chercher un plat, un ingrédient…" value="${esc(ui.recherche)}" data-i="recherche"></div>
    <div class="puces defile">${filtres.map(([k, l]) => `<button class="puce choix ${ui.filtre === k ? 'actif' : ''}" data-a="filtre" data-f="${k}">${l}</button>`).join('')}</div>
    ${ui.filtre === 'finir' && !af.length ? '<p class="discret vide">Rien ne presse dans ta cuisine en ce moment.</p>' : ''}
    <div class="liste-recettes">${list.map((r) => `
      <article class="carte-recette" data-a="voir-recette" data-r="${r.id}">${vignette(r)}
        <div><h3>${esc(nomPlat(r))}</h3><p class="meta">${ic('horloge')} ${tempsTotal(r)} min · ${esc(r.cuisine)}</p>
        <div class="rangee-puces">${etatRecette(r)}${S.favoris.includes(r.id) ? `<span class="pastille rose">${ic('coeur', 'mini')}</span>` : ''}</div></div>
      </article>`).join('') || '<p class="discret vide">Aucune recette ici pour le moment.</p>'}</div>
    <button class="btn plein large" data-a="nouvelle-recette">${ic('plus')} Ajouter ma recette</button>`;
}
function ficheRecette(r, ctx = {}) {
  const portions = ctx.portions || (ctx.d ? E.getSlot(S, ctx.d, ctx.c)?.portions : 1) || 1;
  const bes = E.besoinsRecette(S, r, portions);
  const a = E.analyse(S, r, portions, {});
  const n = E.nutriRecette(r); const f = E.facteur(S, r);
  const slot = ctx.d ? E.getSlot(S, ctx.d, ctx.c) : null;
  const remplace = slot?.remplace || a.remplace;
  return `<div class="fiche">
    ${S.photos[r.id] ? `<div class="fiche-photo" style="background-image:url('${S.photos[r.id]}')"></div>` : `<div class="fiche-photo ${['m-vichy', 'm-pois', 'm-etoiles', 'm-marbre'][r.nom.length % 4]}"></div>`}
    <div class="fiche-tete"><h2 class="titre-serif">${esc(nomPlat(r, slot, a))}</h2>
      <button class="btn-rond ${S.favoris.includes(r.id) ? 'rose' : ''}" data-a="favori" data-r="${r.id}" aria-label="Favori">${ic('coeur')}</button></div>
    <div class="infos"><span>${ic('horloge')} Préparation ${r.prep} min</span><span>Cuisson ${r.cuisson} min</span><span>${esc(r.ustensiles)}</span></div>
    <div class="portions">Pour <button class="btn-rond petit" data-a="portions" data-p="${Math.max(1, portions - 1)}" data-r="${r.id}">−</button><b>${portions} portion${portions > 1 ? 's' : ''}</b><button class="btn-rond petit" data-a="portions" data-p="${Math.min(4, portions + 1)}" data-r="${r.id}">+</button></div>
    <h3>Ingrédients</h3>
    <p class="discret">Quantités ajustées pour toi${portions > 1 ? `, pour ${portions} repas` : ''}. Mesures approximatives.</p>
    <ul class="ingredients">${bes.filter((b) => b.id !== 'sel').map(({ id, g }) => {
      const i = ING[id]; const rp = remplace.find((x) => x.de === id); const q = E.quantite(S, id);
      const ok = i.base ? q > 0 : q >= g * 0.8;
      return `<li class="${ok || rp ? '' : 'manque'}"><span class="ing-nom">${esc(rp ? ING[rp.par].nom : i.nom)}${rp ? ` <small>(à la place de ${esc(i.nom.toLowerCase())})</small>` : ''}</span><span class="ing-q">${esc(i.base && !i.cc && !i.cs ? '' : E.mesureComplete(rp ? rp.par : id, g))}</span>${ok || rp ? '' : E.estOptionnel(id) ? '<span class="pastille creme">facultatif</span>' : '<span class="pastille manque">à acheter</span>'}</li>`;
    }).join('')}<li><span class="ing-nom">Sel</span><span class="ing-q">selon ton goût</span></li></ul>
    <h3>Préparation</h3>
    <ol class="etapes">${r.etapes.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>
    ${r.subs?.length ? `<h3>Remplacements possibles</h3><ul class="simple">${r.subs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    ${r.conservation ? `<h3>Conservation</h3><p>${esc(r.conservation)}</p>` : ''}
    ${r.source ? `<p class="discret">Adaptation inspirée de <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(new URL(r.source).hostname.replace('www.', ''))}</a> (ta bibliothèque de recettes).</p>` : ''}
    ${S.reglages.nutri ? `<details class="nutri"><summary>Infos nutritionnelles estimées (1 portion)</summary>
      <p>Environ ${Math.round(n.kcal * f)} kcal · protéines ${Math.round(n.prot * f)} g · glucides ${Math.round(n.gluc * f)} g · lipides ${Math.round(n.lip * f)} g · fibres ${Math.round(n.fib * f)} g.</p>
      <p class="discret">Estimation calculée à partir des valeurs de référence USDA FoodData Central (SR Legacy). Les produits que tu achètes peuvent différer.</p></details>` : ''}
    <div class="pied-fiche">
      ${slot && slot.statut === 'prevu' && slot.role === 'cuisine' ? `<button class="btn plein large" data-a="cuisine" data-d="${ctx.d}" data-c="${ctx.c}">${ic('check')} J'ai cuisiné ce plat</button>` : ''}
      ${!slot ? `<button class="btn plein large" data-a="planifier-recette" data-r="${r.id}">Prévoir ce plat</button><button class="btn secondaire large" data-a="cuisine-libre" data-r="${r.id}" data-p="${portions}">Je le cuisine maintenant</button>` : ''}
      <label class="btn secondaire large">${ic('photo')} ${S.photos[r.id] ? 'Changer la photo' : 'Prendre mon plat en photo'}<input type="file" accept="image/*" capture="environment" hidden data-i="photo" data-r="${r.id}"></label>
      ${S.recettesPerso.some((x) => x.id === r.id) ? `<button class="lien danger" data-a="suppr-recette" data-r="${r.id}">Supprimer cette recette</button>` : ''}
    </div></div>`;
}

// ---------------------------------------------------------------- STOCK
function vueStock() {
  const lieux = [['frigo', 'Frigo'], ['congelo', 'Congélo'], ['placard', 'Placards'], ['condiments', 'Condiments']];
  const af = E.aFinir(S);
  let h = `<div class="actions-haut">
    <button class="btn petit" data-a="ajout-stock">${ic('plus')} Ajouter</button>
    <button class="btn petit" data-a="scanner">${ic('scan')} Scanner</button>
    <button class="btn petit secondaire" data-a="inventaire">Faire le tour</button></div>`;
  if (af.length) h += `<section class="carte alerte"><p class="sur-titre">À consommer en priorité</p>${af.map((x) => `<div class="ligne-stock" data-a="edit-stock" data-id="${x.id}"><span>${esc(ING[x.id].nom)}</span><span class="pastille ${x.j <= 1 ? 'manque' : 'creme'}">${x.j < 0 ? 'date dépassée' : x.j === 0 ? "aujourd'hui" : x.j === 1 ? 'demain' : `${x.j} jours`}</span></div>`).join('')}</section>`;
  h += `<div class="onglets">${lieux.map(([k, l]) => `<button class="${ui.lieu === k ? 'actif' : ''}" data-a="lieu" data-l="${k}">${l}</button>`).join('')}</div>`;
  if (ui.lieu === 'condiments') {
    const b = INGREDIENTS.filter((i) => i.base);
    const ac = S.autres.filter((x) => x.lieu === 'condiments');
    h += `<p class="discret">Touche pour indiquer si tu en as.</p><div class="puces">${b.map((i) => `<button class="puce choix ${E.quantite(S, i.id) ? 'actif' : ''}" data-a="base" data-id="${i.id}">${esc(i.nom)}</button>`).join('')}</div>`;
    h += `<p class="sur-titre petit-titre">Mes autres condiments</p><div class="puces">${ac.map((x) => `<button class="puce choix actif" data-a="edit-autre" data-id="${x.id}">${esc(x.nom)}</button>`).join('')}<button class="puce" data-a="produit-libre" data-lieu="condiments">${ic('plus')} Ajouter</button></div>`;
    return h;
  }
  const items = INGREDIENTS.filter((i) => !i.base && E.quantite(S, i.id) > 0 && (S.stock[i.id]?.lieu || i.lieu) === ui.lieu);
  const autres = S.autres.filter((x) => x.lieu === ui.lieu && x.niveau !== 'epuise');
  if (!items.length && !autres.length) h += `<p class="discret vide">Rien ici pour l'instant. Utilise « Faire le tour » pour remplir ta cuisine rapidement.</p>`;
  h += `<div class="liste-stock">${items.map((i) => { const niv = E.niveau(S, i.id); const j = E.joursRestants(S, i.id);
    return `<div class="ligne-stock" data-a="edit-stock" data-id="${i.id}"><div><b>${esc(i.nom)}</b>${S.stock[i.id].ouvert ? '<small> · ouvert</small>' : ''}${j !== null && j <= 6 ? `<small> · ${j < 0 ? 'date dépassée' : `encore ${j} j`}</small>` : ''}</div>
      <span class="niveau n-${niv}">${esc(E.libelleStock(S, i.id))}</span></div>`; }).join('')}
    ${autres.map((x) => { const j = x.dlc ? E.diffDays(E.today(), x.dlc) : null; return `<div class="ligne-stock" data-a="edit-autre" data-id="${x.id}"><div><b>${esc(x.nom)}</b>${j !== null && j <= 6 ? `<small> · ${j < 0 ? 'date dépassée' : `encore ${j} j`}</small>` : ''}</div><span class="niveau n-${x.niveau}">${esc(libelleAutre(x))}</span></div>`; }).join('')}</div>`;
  return h;
}

// ---------------------------------------------------------------- COURSES
function vueCourses() {
  const c = S.courses; const t = E.today();
  const date = c.date && c.date >= t ? c.date : null;
  let h = `<section class="carte date-courses">
    <div><p class="sur-titre">Prochaines courses</p><h2>${date ? esc(E.fmtDate(date)) : c.conseil ? esc(E.fmtDate(c.conseil)) : 'Pas avant 2 semaines'}</h2>
    <p class="discret">${date ? (c.conseil && c.conseil < date ? `Attention : ton stock risque de manquer dès ${esc(E.relDay(c.conseil))}. Les menus d'ici là utilisent ce que tu as.` : 'Date choisie par toi.') : c.conseil ? "Date conseillée d'après ton stock et tes menus." : 'Ton stock couvre les menus prévus.'}</p></div>
    <label class="btn petit secondaire">Changer<input type="date" data-i="date-courses" value="${date || c.conseil || ''}" min="${t}"></label>
    ${date ? '<button class="lien" data-a="date-auto">Suivre la date conseillée</button>' : ''}</section>`;
  const liste = c.liste.filter((x) => !x.retire);
  if (!liste.length) h += `<p class="discret vide">Ta liste est vide : rien à acheter pour les menus prévus.</p>`;
  const parRayon = {};
  for (const x of liste) (parRayon[E.rayonItem(x)] ||= []).push(x);
  for (const [k, lib] of Object.entries(RAYONS)) {
    const xs = parRayon[k]; if (!xs) continue;
    h += `<section class="rayon"><h3>${lib}</h3>${xs.map((x) => `
      <div class="article ${x.coche ? 'coche' : ''} ${x.indispo ? 'indispo' : ''}">
        <button class="case" data-a="cocher" data-k="${esc(x.k)}" aria-label="Cocher">${x.coche ? ic('check') : ''}</button>
        <div class="article-txt" data-a="menu-article" data-k="${esc(x.k)}"><span>${esc(x.id ? ING[x.id].nom : x.txt)}</span>
          <small>${x.indispo ? 'indisponible' : x.id && !ING[x.id].base ? `${x.n} × ${esc(ING[x.id].pack.label)}` : x.manuel ? 'ajouté par toi' : ''}</small></div>
        ${x.id && !ING[x.id].base ? `<div class="stepper"><button data-a="qte" data-k="${esc(x.k)}" data-d="-1">−</button><b>${x.n}</b><button data-a="qte" data-k="${esc(x.k)}" data-d="1">+</button></div>` : ''}
      </div>`).join('')}</section>`;
  }
  h += `<div class="ajout-article"><input type="text" placeholder="Ajouter un produit…" data-i="ajout-article"><button class="btn-rond" data-a="ajouter-article">${ic('plus')}</button></div>`;
  if (liste.some((x) => x.coche)) h += `<button class="btn plein large" data-a="ranger">Ranger mes courses</button>`;
  h += `<p class="discret centre">La liste couvre les repas prévus pendant 2 semaines après la date des courses, moins ce que tu as déjà.</p>`;
  return h;
}

// ---------------------------------------------------------------- MOI
function vueMoi() {
  const p = S.profil;
  const semaines = []; for (let i = 0; i < 4; i++) { const fin = E.addDays(E.today(), -7 * i); const deb = E.addDays(fin, -6); const n = Object.entries(S.sport).filter(([d]) => d >= deb && d <= fin).reduce((a, [, v]) => a + v.length, 0); semaines.push([deb, fin, n]); }
  const derniers = Object.entries(S.sport).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
  return `<section class="carte"><h3>Mon profil</h3>
    <p class="discret">Sert uniquement à estimer tes besoins pour ajuster les quantités. Reste sur ton téléphone.</p>
    <div class="formulaire">
      <label>Prénom<input data-i="profil" data-k="prenom" value="${esc(p.prenom)}"></label>
      <div class="grille3"><label>Âge<input type="number" inputmode="numeric" data-i="profil" data-k="age" value="${p.age ?? ''}"></label>
      <label>Taille (cm)<input type="number" inputmode="numeric" data-i="profil" data-k="taille" value="${p.taille ?? ''}"></label>
      <label>Poids (kg)<input type="number" inputmode="decimal" data-i="profil" data-k="poids" value="${p.poids ?? ''}"></label></div>
      <label>Activité<select data-i="profil" data-k="activite">
        ${[[1.375, 'Sport 1 à 2 fois par semaine'], [1.55, 'Sport 3 à 4 fois par semaine'], [1.725, 'Sport presque tous les jours']].map(([v, l]) => `<option value="${v}" ${Number(p.activite) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Objectif<select data-i="profil" data-k="objectif">
        <option value="maintien" ${p.objectif === 'maintien' ? 'selected' : ''}>Manger équilibré (maintien)</option>
        <option value="leger" ${p.objectif === 'leger' ? 'selected' : ''}>Portions un peu plus légères (−10 %)</option></select></label>
    </div>
    <p class="discret">Besoin estimé : environ ${E.besoinJour(p)} kcal par jour (formule de Mifflin-St Jeor). C'est une estimation, pas une mesure.</p></section>

    <section class="carte"><h3>Mon calendrier</h3>
    <p class="discret">Semaines d'école (cantine le midi), d'entreprise (gamelle) et vacances (rien à prévoir).</p>
    ${S.calendrier.sort((a, b) => a.debut.localeCompare(b.debut)).map((c, i) => `<div class="ligne-cal"><span class="badge ${c.type}">${TYPES[c.type]}</span><span>${esc(E.fmtDate(c.debut, { jour: false }))} → ${esc(E.fmtDate(c.fin, { jour: false }))}</span><button class="btn-rond petit" data-a="suppr-periode" data-n="${i}">${ic('x')}</button></div>`).join('') || '<p class="discret">Aucune période.</p>'}
    <div class="formulaire ligne"><select data-i="cal-type"><option value="ecole">École</option><option value="entreprise">Entreprise</option><option value="vacances">Vacances</option></select>
      <input type="date" data-i="cal-debut"><input type="date" data-i="cal-fin"><button class="btn petit" data-a="ajout-periode">Ajouter</button></div>
    <label class="formulaire">En dehors de ces périodes<select data-i="profil" data-k="semaineDefaut"><option value="entreprise" ${p.semaineDefaut === 'entreprise' ? 'selected' : ''}>Entreprise</option><option value="ecole" ${p.semaineDefaut === 'ecole' ? 'selected' : ''}>École</option></select></label></section>

    <section class="carte"><h3>${ic('sport')} Journal de sport</h3>
      <div class="barres-sport">${semaines.reverse().map(([deb, , n]) => `<div><div class="barre-s" style="height:${8 + n * 14}px"></div><small>${n}</small><small class="discret">${esc(E.fmtDate(deb, { jour: false }).replace(/ \w+$/, (m) => m.slice(0, 4)))}</small></div>`).join('')}</div>
      <p class="discret centre">Séances par semaine (4 dernières semaines)</p>
      ${derniers.map(([d, v]) => `<div class="ligne-cal"><span>${esc(E.fmtDate(d))}</span><span>${v.map((x) => esc(nomSport(x))).join(', ')}</span></div>`).join('')}
      <button class="btn petit secondaire" data-a="sport-autre-jour">Noter une séance pour un autre jour</button></section>

    <section class="carte"><h3>Aliments que je n'aime pas</h3>
      <div class="puces">${S.naimePas.map((id) => `<button class="puce choix actif" data-a="suppr-naimepas" data-id="${id}">${esc(ING[id]?.nom || id)} ${ic('x', 'mini')}</button>`).join('') || '<span class="discret">Aucun pour l\'instant.</span>'}</div>
      <select data-i="naimepas"><option value="">+ Ajouter un aliment…</option>${INGREDIENTS.filter((i) => !S.naimePas.includes(i.id)).map((i) => `<option value="${i.id}">${esc(i.nom)}</option>`).join('')}</select></section>

    <section class="carte"><h3>Réglages</h3>
      <label class="interrupteur"><input type="checkbox" data-i="reglage-nutri" ${S.reglages.nutri ? 'checked' : ''}><span>Afficher les infos nutritionnelles estimées dans les recettes</span></label>
      <label class="formulaire">Même plat au maximum<select data-i="reglage-rep"><option value="1" ${S.reglages.maxRepetition == 1 ? 'selected' : ''}>1 fois (jamais de restes)</option><option value="2" ${S.reglages.maxRepetition == 2 ? 'selected' : ''}>2 fois de suite</option><option value="3" ${S.reglages.maxRepetition == 3 ? 'selected' : ''}>3 fois de suite</option></select></label></section>

    <section class="carte"><h3>Sauvegarde</h3>
      <p class="discret">Tes données restent uniquement sur ce téléphone. Exporte-les de temps en temps dans Fichiers ou iCloud.${S.derniereExport ? ` Dernière sauvegarde : ${esc(E.fmtDate(S.derniereExport.slice(0, 10)))}.` : ''}</p>
      <div class="rangee"><button class="btn" data-a="exporter">${ic('telecharger')} Exporter</button><button class="btn secondaire" data-a="importer">Importer</button></div><button class="lien" data-a="code-config">Entrer un code de configuration</button>
      <button class="lien danger" data-a="tout-effacer">Effacer toutes mes données</button></section>

    <section class="carte sources"><h3>Sources et limites</h3>
      <p>Valeurs nutritionnelles : <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a> (base SR Legacy), valeurs génériques pour 100 g. Produits scannés : <a href="https://fr.openfoodfacts.org/" target="_blank" rel="noopener">Open Food Facts</a>. Conseils : <a href="https://www.mangerbouger.fr/" target="_blank" rel="noopener">Manger Bouger</a> et la fiche HAS sur le surpoids chez la femme (2025).</p>
      <p class="discret">Toutes les quantités, mesures et valeurs sont des estimations. Mijote ne remplace pas l'avis d'un médecin ou d'une diététicienne.</p></section>`;
}

// ---------------------------------------------------------------- feuilles (modales)
function feuille(html, { classe = '' } = {}) {
  fermerFeuille();
  const f = document.createElement('div');
  f.className = 'voile';
  f.innerHTML = `<div class="feuille ${classe}" role="dialog"><div class="poignee"></div><button class="btn-rond fermer" data-a="fermer">${ic('x')}</button>${html}</div>`;
  document.body.appendChild(f);
  requestAnimationFrame(() => f.classList.add('ouvert'));
  return f;
}
function fermerFeuille() { arreterScan(); document.querySelectorAll('.voile').forEach((v) => v.remove()); ui.recetteOuverte = null; }
function toast(msg, avecAnnuler = false) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>${avecAnnuler && annulation ? '<button data-a="annuler">Annuler</button>' : ''}`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 5000);
}

// ---------------------------------------------------------------- actions
const actions = {
  aller: (el) => { vue = el.dataset.v; ui.deplacer = null; fermerFeuille(); window.scrollTo(0, 0); rendre(); },
  fermer: () => fermerFeuille(),
  annuler: () => { if (annulation) { S = JSON.parse(annulation); annulation = null; sauver(S); rendre(); toast('Annulé'); } },
  'aller-recettes-filtre': (el) => { vue = 'recettes'; ui.filtre = el.dataset.f; rendre(); },
  filtre: (el) => { ui.filtre = el.dataset.f; rendre(); },
  lieu: (el) => { ui.lieu = el.dataset.l; rendre(); },

  'voir-recette': (el) => {
    const r = recetteDe(el.dataset.r); if (!r) return;
    ui.recetteOuverte = { r: r.id, d: el.dataset.d, c: el.dataset.c };
    feuille(ficheRecette(r, ui.recetteOuverte), { classe: 'haute' });
  },
  portions: (el) => {
    const r = recetteDe(el.dataset.r); const p = Number(el.dataset.p);
    if (ui.recetteOuverte?.d) { const s = E.getSlot(S, ui.recetteOuverte.d, ui.recetteOuverte.c); if (s && s.role === 'cuisine') { s.portions = p; s.verrou = true; maj(); } }
    ui.recetteOuverte = { ...ui.recetteOuverte, portions: p };
    $('.feuille').innerHTML = `<div class="poignee"></div><button class="btn-rond fermer" data-a="fermer">${ic('x')}</button>${ficheRecette(r, ui.recetteOuverte)}`;
  },
  favori: (el) => {
    const id = el.dataset.r; S.favoris = S.favoris.includes(id) ? S.favoris.filter((x) => x !== id) : [...S.favoris, id];
    sauver(S); el.classList.toggle('rose'); rendre();
  },

  // ----- repas
  cuisine: (el) => ouvrirCuisine(el.dataset.d, el.dataset.c),
  'restes-manges': (el) => { const s = E.getSlot(S, el.dataset.d, el.dataset.c); s.statut = 'mange'; S.historique.unshift({ date: el.dataset.d, c: el.dataset.c, r: s.r, statut: 'restes' }); fermerFeuille(); maj(); toast('Bon appétit !'); },
  'pas-mange': (el) => {
    const { d, c } = el.dataset;
    feuille(`<h2 class="titre-serif">Repas pas mangé à la maison</h2><p class="discret">Rien ne sera retiré de ton stock.</p>
      <div class="choix-liste">${[['dehors', "J'ai mangé dehors"], ['commande', "J'ai commandé"], ['autre-chose', "J'ai mangé autre chose"], ['saute', "J'ai sauté ce repas"]].map(([k, l]) => `<button class="choix-ligne" data-a="raison" data-d="${d}" data-c="${c}" data-k="${k}">${l}</button>`).join('')}</div>`);
  },
  raison: (el) => {
    const { d, c, k } = el.dataset; const s = E.getSlot(S, d, c); const r = recetteDe(s.r);
    const avant = snap();
    s.statut = 'pas-mange'; s.raison = k;
    S.historique.unshift({ date: d, c, r: s.r, statut: 'pas-mange', raison: k });
    sauver(S); annulation = avant;
    if (s.role === 'restes') { fermerFeuille(); maj(); toast("C'est noté.", true); return; }
    // Proposer de reporter
    const libres = E.slotsEntre(S, E.today(), E.addDays(E.today(), 6)).filter(([d2, c2]) => E.aVenir(d2, c2) && !(d2 === d && c2 === c)).slice(0, 8);
    feuille(`<h2 class="titre-serif">Que faire de « ${esc(nomPlat(r, s))} » ?</h2><p class="discret">Les ingrédients restent dans ton stock.</p>
      <div class="choix-liste">${libres.map(([d2, c2]) => { const s2 = E.getSlot(S, d2, c2); return `<button class="choix-ligne" data-a="reporter" data-d="${d}" data-c="${c}" data-d2="${d2}" data-c2="${c2}">Le reporter à ${esc(E.relDay(d2))}, ${E.nomCreneau(S, d2, c2).toLowerCase()}<small>${s2?.r ? 'à la place de ' + esc(recetteDe(s2.r)?.nom || '') : 'créneau libre'}</small></button>`; }).join('')}
      <button class="choix-ligne discret" data-a="abandonner" data-d="${d}" data-c="${c}">Ne pas le reporter</button></div>`);
  },
  reporter: (el) => {
    const { d, c, d2, c2 } = el.dataset; const s = E.getSlot(S, d, c);
    // les restes liés à l'ancien créneau sont libérés
    const k = E.slotKey(d, c);
    for (const [dx, cr] of Object.entries(S.plan)) for (const [cx, sx] of Object.entries(cr)) if (sx.src === k) E.setSlot(S, dx, cx, null);
    E.setSlot(S, d2, c2, { r: s.r, portions: 1, role: 'cuisine', statut: 'prevu', verrou: true, remplace: s.remplace });
    fermerFeuille(); maj(); toast(`Reporté à ${E.relDay(d2)}.`, true);
  },
  abandonner: (el) => {
    const k = E.slotKey(el.dataset.d, el.dataset.c);
    for (const [dx, cr] of Object.entries(S.plan)) for (const [cx, sx] of Object.entries(cr)) if (sx.src === k && E.aVenir(dx, cx)) E.setSlot(S, dx, cx, null);
    fermerFeuille(); maj(); toast('Les menus suivants ont été réorganisés.', true);
  },
  'pas-envie': (el) => {
    const { d, c } = el.dataset;
    const alt = E.toutesRecettes(S).map((r) => ({ r, a: E.analyse(S, r, 1, {}) })).filter((x) => x.a.ok && x.r.id !== E.getSlot(S, d, c)?.r && !E.exclue(S, x.r))
      .sort((x, y) => (y.a.couverture - x.a.couverture) || (tempsTotal(x.r) - tempsTotal(y.r))).slice(0, 3);
    feuille(`<h2 class="titre-serif">Faisable tout de suite</h2><p class="discret">Avec ce que tu as en stock.</p>
      ${alt.length ? `<div class="liste-recettes">${alt.map(({ r, a }) => `<article class="carte-recette" data-a="remplacer-plat" data-d="${d}" data-c="${c}" data-r="${r.id}">${vignette(r)}<div><h3>${esc(nomPlat(r, null, a))}</h3><p class="meta">${ic('horloge')} ${tempsTotal(r)} min</p></div></article>`).join('')}</div>`
      : '<p>Aucun plat complet possible avec ton stock actuel. Regarde la liste de courses.</p>'}
      <button class="btn secondaire large" data-a="choisir-plat" data-d="${d}" data-c="${c}">Voir toutes les recettes</button>`);
  },
  'choisir-plat': (el) => {
    const { d, c } = el.dataset;
    const list = E.toutesRecettes(S).map((r) => ({ r, a: E.analyse(S, r, 1, {}) })).sort((x, y) => y.a.couverture - x.a.couverture);
    feuille(`<h2 class="titre-serif">Choisir un plat</h2><p class="discret">${esc(E.relDay(d))}, ${E.nomCreneau(S, d, c).toLowerCase()}</p>
      <div class="liste-recettes">${list.map(({ r, a }) => `<article class="carte-recette" data-a="remplacer-plat" data-d="${d}" data-c="${c}" data-r="${r.id}">${vignette(r)}<div><h3>${esc(nomPlat(r, null, a))}</h3><p class="meta">${tempsTotal(r)} min</p>${a.ok ? `<span class="pastille ok">${ic('check')} Faisable</span>` : `<span class="pastille manque">Il manque ${a.manque.filter((m) => !m.base).length}</span>`}</div></article>`).join('')}</div>`, { classe: 'haute' });
  },
  'remplacer-plat': (el) => {
    const { d, c, r } = el.dataset; const avant = snap(); const s = E.getSlot(S, d, c);
    const k = E.slotKey(d, c); let restes = 0;
    for (const [dx, cr] of Object.entries(S.plan)) for (const [cx, sx] of Object.entries(cr)) if (sx.src === k) { sx.r = r; restes++; }
    const a = E.analyse(S, recetteDe(r), 1 + restes, {});
    E.setSlot(S, d, c, { r, portions: s?.role === 'cuisine' ? s.portions : 1 + restes, role: 'cuisine', statut: 'prevu', verrou: true, remplace: a.remplace.length ? a.remplace : undefined });
    fermerFeuille(); maj({ snapshot: avant }); toast('Plat changé.', true);
  },
  'menu-creneau': (el) => {
    const { d, c } = el.dataset; const s = E.getSlot(S, d, c);
    feuille(`<h2 class="titre-serif">${esc(E.relDay(d))}, ${E.nomCreneau(S, d, c).toLowerCase()}</h2><div class="choix-liste">
      ${s?.r ? `<button class="choix-ligne" data-a="voir-recette" data-r="${s.r}" data-d="${d}" data-c="${c}">Voir la recette</button>` : ''}
      <button class="choix-ligne" data-a="pas-envie" data-d="${d}" data-c="${c}">Proposer autre chose avec mon stock</button>
      <button class="choix-ligne" data-a="choisir-plat" data-d="${d}" data-c="${c}">Choisir un autre plat</button>
      ${s?.r ? `<button class="choix-ligne" data-a="deplacer" data-d="${d}" data-c="${c}">${ic('bouger')} Déplacer à un autre jour</button>` : ''}
      ${s?.r && s.role === 'cuisine' ? `<button class="choix-ligne" data-a="cuisine" data-d="${d}" data-c="${c}">J'ai cuisiné ce plat</button>` : ''}
      ${s?.r ? `<button class="choix-ligne" data-a="pas-mange" data-d="${d}" data-c="${c}">Je ne mange pas à la maison</button>` : ''}
      <button class="choix-ligne" data-a="laisser-libre" data-d="${d}" data-c="${c}">Laisser ce repas libre</button>
      ${s?.role === 'libre' || (s && !s.verrou) ? `<button class="choix-ligne discret" data-a="vider" data-d="${d}" data-c="${c}">Laisser Mijote choisir</button>` : ''}
    </div>`);
  },
  'laisser-libre': (el) => { const { d, c } = el.dataset; const avant = snap(); libererRestes(d, c); E.setSlot(S, d, c, { role: 'libre', statut: 'prevu', verrou: true }); fermerFeuille(); maj({ snapshot: avant }); toast('Repas laissé libre.', true); },
  vider: (el) => { const { d, c } = el.dataset; libererRestes(d, c); E.setSlot(S, d, c, null); fermerFeuille(); maj(); },
  deplacer: (el) => { ui.deplacer = E.slotKey(el.dataset.d, el.dataset.c); fermerFeuille(); vue = 'semaine'; rendre(); },
  'annuler-deplacer': () => { ui.deplacer = null; rendre(); },
  deposer: (el) => {
    const [d1, c1] = ui.deplacer.split('|'); const { d, c } = el.dataset; const avant = snap();
    const a = E.getSlot(S, d1, c1); const b = E.getSlot(S, d, c);
    const k1 = E.slotKey(d1, c1); const k2 = E.slotKey(d, c);
    for (const cr of Object.values(S.plan)) for (const sx of Object.values(cr)) { if (sx.src === k1) sx.src = k2; else if (sx.src === k2) sx.src = k1; }
    E.setSlot(S, d1, c1, b ? { ...b, verrou: true } : null); E.setSlot(S, d, c, a ? { ...a, verrou: true } : null);
    ui.deplacer = null; maj({ snapshot: avant }); toast('Repas déplacé.', true);
  },
  generer: () => { maj(); toast('Menu complété.'); },
  refaire: () => { const avant = snap(); E.planifier(S, { refaire: true }); sauver(S); annulation = avant; rendre(); toast('Nouveau menu proposé.', true); },
  'planifier-recette': (el) => {
    const r = el.dataset.r; const sl = E.slotsEntre(S, E.today(), E.addDays(E.today(), 13)).filter(([d, c]) => E.aVenir(d, c)).slice(0, 14);
    feuille(`<h2 class="titre-serif">Quand ?</h2><div class="choix-liste">${sl.map(([d, c]) => { const s = E.getSlot(S, d, c); return `<button class="choix-ligne" data-a="remplacer-plat" data-d="${d}" data-c="${c}" data-r="${r}">${esc(E.relDay(d))}, ${E.nomCreneau(S, d, c).toLowerCase()}<small>${s?.r ? 'remplace ' + esc(recetteDe(s.r)?.nom || '') : s?.role === 'libre' ? 'repas libre' : 'libre'}</small></button>`; }).join('')}</div>`, { classe: 'haute' });
  },
  'cuisine-libre': (el) => {
    const r = recetteDe(el.dataset.r); const p = Number(el.dataset.p) || 1; const avant = snap();
    for (const { id, g } of E.besoinsRecette(S, r, p)) E.retirerStock(S, id, g);
    S.historique.unshift({ date: E.today(), r: r.id, statut: 'cuisine-hors-menu' });
    fermerFeuille(); maj({ snapshot: avant }); toast('Stock mis à jour.', true);
  },

  // ----- batch cooking
  batch: () => {
    const t = E.today(); const cands = [];
    for (const [d, c] of E.slotsEntre(S, t, E.addDays(t, 5))) { const s = E.getSlot(S, d, c); if (s?.role === 'cuisine' && s.statut === 'prevu' && !s.pret && E.aVenir(d, c)) { const r = recetteDe(s.r); if (r && r.garde >= 3 - Math.min(2, E.diffDays(t, d))) cands.push([d, c, r]); } }
    feuille(`<h2 class="titre-serif">Séance batch cooking</h2>
      <p class="discret">Choisis 2 ou 3 plats des prochains jours à préparer d'un coup. Seuls ceux qui se gardent assez longtemps sont proposés.</p>
      <div class="choix-liste">${cands.map(([d, c, r], i) => `<label class="choix-ligne coche-ligne"><input type="checkbox" data-i="batch" value="${d}|${c}" ${i < 3 ? 'checked' : ''}><span>${esc(nomPlat(r, E.getSlot(S, d, c)))}<small>prévu ${esc(E.relDay(d))}, ${E.nomCreneau(S, d, c).toLowerCase()} · se garde ${r.garde} j</small></span></label>`).join('') || '<p>Aucun plat adapté dans les 5 prochains jours. Ajoute des plats « batch » depuis les recettes.</p>'}</div>
      ${cands.length ? '<button class="btn plein large" data-a="batch-plan">Voir le déroulé</button>' : ''}`, { classe: 'haute' });
  },
  'batch-plan': () => {
    const choisis = [...document.querySelectorAll('[data-i="batch"]:checked')].map((x) => x.value.split('|'));
    if (!choisis.length) return toast('Choisis au moins un plat.');
    const rs = choisis.map(([d, c]) => ({ d, c, s: E.getSlot(S, d, c), r: recetteDe(E.getSlot(S, d, c).r) })).sort((a, b) => b.r.cuisson - a.r.cuisson);
    const total = {}; for (const x of rs) for (const { id, g } of E.besoinsRecette(S, x.r, x.s.portions)) total[id] = (total[id] || 0) + g;
    const nbBoites = rs.reduce((a, x) => a + x.s.portions, 0);
    feuille(`<h2 class="titre-serif">Déroulé de ta séance</h2>
      <p class="discret">Environ ${Math.max(...rs.map((x) => tempsTotal(x.r))) + rs.slice(1).reduce((a, x) => a + x.r.prep, 0)} min · ${nbBoites} portion${nbBoites > 1 ? 's' : ''} à mettre en boîte${nbBoites > 4 ? ' : tu as 3-4 boîtes, garde une assiette couverte de film pour le reste' : ''}.</p>
      <h3>1. Sors tout</h3><ul class="ingredients">${Object.entries(total).filter(([id]) => id !== 'sel').map(([id, g]) => `<li><span class="ing-nom">${esc(ING[id].nom)}</span><span class="ing-q">${esc(ING[id].base ? '' : E.mesureComplete(id, g))}</span></li>`).join('')}</ul>
      <h3>2. Coupe et prépare tout d'abord</h3><p>Épluche et coupe tous les légumes, la viande et les oignons de toutes les recettes, chacun dans son bol ou sur une assiette. Ça évite de laver la planche plusieurs fois.</p>
      ${rs.map((x, i) => `<h3>${i + 3}. ${esc(nomPlat(x.r, x.s))} ${i === 0 ? '<small>(le plus long, à lancer en premier)</small>' : '<small>(pendant que le précédent mijote)</small>'}</h3><ol class="etapes">${x.r.etapes.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>`).join('')}
      <h3>${rs.length + 3}. Range</h3><p>Laisse tiédir 30 minutes maximum, puis mets en boîtes fermées au frigo. Note le jour sur la boîte si tu peux.</p>
      <button class="btn plein large" data-a="batch-fait" data-l="${esc(choisis.map((x) => x.join('|')).join(','))}">${ic('check')} C'est fait, tout est en boîte</button>`, { classe: 'haute' });
  },
  'batch-fait': (el) => {
    const avant = snap();
    for (const k of el.dataset.l.split(',')) {
      const [d, c] = k.split('|'); const s = E.getSlot(S, d, c); const r = recetteDe(s.r);
      for (const { id, g } of E.besoinsRecette(S, r, s.portions)) E.retirerStock(S, id, g);
      s.pret = true;
    }
    fermerFeuille(); maj({ snapshot: avant }); toast('Bravo ! Stock mis à jour.', true);
  },

  // ----- sport
  sport: (el) => {
    const k = el.dataset.k;
    if (k === 'elliptique' || k === 'course' || k === 'autre') {
      feuille(`<h2 class="titre-serif">${esc(SPORTS.find((x) => x[0] === k)[1])}</h2><p>Combien de temps ?</p><div class="puces">${[15, 20, 30, 45, 60].map((m) => `<button class="puce choix" data-a="sport-ok" data-k="${k}" data-m="${m}">${m} min</button>`).join('')}</div>`);
      return;
    }
    (S.sport[E.today()] ||= []).push({ k }); maj({ replan: false }); toast('Séance notée, bravo !');
  },
  'sport-ok': (el) => { const d = ui.sportJour || E.today(); (S.sport[d] ||= []).push({ k: el.dataset.k, min: Number(el.dataset.m) }); ui.sportJour = null; fermerFeuille(); maj({ replan: false }); toast('Séance notée, bravo !'); },
  'sport-effacer': () => { delete S.sport[E.today()]; maj({ replan: false }); },
  'sport-autre-jour': () => {
    feuille(`<h2 class="titre-serif">Noter une séance</h2><label class="formulaire">Jour<input type="date" data-i="sport-jour" max="${E.today()}" value="${E.addDays(E.today(), -1)}"></label>
      <div class="puces">${SPORTS.map(([k, l]) => `<button class="puce choix" data-a="sport-jour-ok" data-k="${k}">${l}</button>`).join('')}</div>`);
  },
  'sport-jour-ok': (el) => {
    const d = $('[data-i="sport-jour"]').value || E.today(); const k = el.dataset.k;
    if (k === 'crossfit' || k === 'escalade') { (S.sport[d] ||= []).push({ k }); fermerFeuille(); maj({ replan: false }); toast('Séance notée.'); return; }
    ui.sportJour = d;
    feuille(`<h2 class="titre-serif">Combien de temps ?</h2><div class="puces">${[15, 20, 30, 45, 60].map((m) => `<button class="puce choix" data-a="sport-ok" data-k="${k}" data-m="${m}">${m} min</button>`).join('')}</div>`);
  },

  // ----- stock
  base: (el) => { const id = el.dataset.id; const s = S.stock[id] || (S.stock[id] = {}); s.a = !s.a; maj(); },
  'suppr-stock': (el) => { const avant = snap(); const id = el.dataset.id; delete S.stock[id]; fermerFeuille(); maj({ snapshot: avant }); toast(`${ING[id].nom} supprimé.`, true); },
  'edit-stock': (el) => ouvrirEditionStock(el.dataset.id),
  niveau: (el) => {
    const id = el.dataset.id; const i = ING[id]; const v = el.dataset.v; const avant = snap();
    const q = { plein: 1, entame: 0.5, presque: 0.15, epuise: 0 }[v] * i.pack.q;
    const s = S.stock[id] || (S.stock[id] = {}); s.q = q;
    if (v === 'entame' || v === 'presque') { if (!s.ouvert && i.ouvert) s.ouvert = E.today(); }
    if (v === 'epuise') { delete s.ouvert; delete s.dlc; }
    if (v === 'plein' && !s.dlc && i.dlc) s.dlc = E.addDays(E.today(), i.dlc);
    fermerFeuille(); maj({ snapshot: avant }); toast(`${i.nom} : ${E.NIVEAUX[v].toLowerCase()}`, true);
  },
  compte: (el) => {
    const id = el.dataset.id; const i = ING[id]; const s = S.stock[id] || (S.stock[id] = {});
    const n = Math.max(0, Math.round((s.q || 0) / i.piece.g) + Number(el.dataset.d));
    s.q = n * i.piece.g; if (n && !s.dlc && i.dlc) s.dlc = E.addDays(E.today(), i.dlc);
    sauver(S); ouvrirEditionStock(id); E.planifier(S); sauver(S); rendre();
  },
  ouvert: (el) => { const s = S.stock[el.dataset.id]; s.ouvert = s.ouvert ? undefined : E.today(); maj(); ouvrirEditionStock(el.dataset.id); },
  'ajout-stock': () => ouvrirAjoutStock(),
  'choix-ajout': (el) => ouvrirEditionStock(el.dataset.id, true),
  inventaire: () => ouvrirInventaire(0),
  'inv-suivant': (el) => ouvrirInventaire(Number(el.dataset.n)),
  'inv-niveau': (el) => {
    const id = el.dataset.id; const i = ING[id]; const v = el.dataset.v; const s = S.stock[id] || (S.stock[id] = {});
    if (i.piece && !i.fraction && v.startsWith('n')) s.q = Number(v.slice(1)) * i.piece.g;
    else s.q = ({ plein: 1, entame: 0.5, presque: 0.15, epuise: 0 }[v] || 0) * i.pack.q;
    if (s.q > 0 && i.dlc && !s.dlc) s.dlc = E.addDays(E.today(), i.dlc);
    sauver(S);
    el.parentElement.querySelectorAll('.puce').forEach((p) => p.classList.toggle('actif', p === el));
  },
  'edit-autre': (el) => ouvrirProduitLibre({ id: el.dataset.id }),
  'niveau-autre': (el) => { const x = S.autres.find((a) => a.id === el.dataset.id); x.niveau = el.dataset.v; fermerFeuille(); maj({ replan: false }); },
  'suppr-autre': (el) => {
    const avant = snap(); const x = S.autres.find((a) => a.id === el.dataset.id); S.autres = S.autres.filter((a) => a !== x);
    if (ui.libre?.retourInv != null) { sauver(S); ouvrirInventaire(ui.libre.retourInv); toast(`${x?.nom || 'Produit'} supprimé.`); return; }
    fermerFeuille(); maj({ replan: false, snapshot: avant }); toast(`${x?.nom || 'Produit'} supprimé.`, true);
  },
  scanner: () => ouvrirScan(),
  'scan-associer': (el) => associerScan(el.dataset.id),
  'scan-autre': () => associerScan(null),

  // ----- courses
  cocher: (el) => { const x = S.courses.liste.find((a) => a.k === el.dataset.k); x.coche = !x.coche; sauver(S); rendre(); },
  qte: (el) => { const x = S.courses.liste.find((a) => a.k === el.dataset.k); x.n = Math.max(1, x.n + Number(el.dataset.d)); x.nModifie = true; sauver(S); rendre(); },
  'menu-article': (el) => {
    const x = S.courses.liste.find((a) => a.k === el.dataset.k); const subs = x.id ? (SUBS[x.id] || []) : [];
    feuille(`<h2 class="titre-serif">${esc(x.id ? ING[x.id].nom : x.txt)}</h2><div class="choix-liste">
      <button class="choix-ligne" data-a="indispo" data-k="${esc(x.k)}">${x.indispo ? 'Finalement disponible' : 'Indisponible en magasin'}</button>
      ${subs.map((s) => `<button class="choix-ligne" data-a="remplacer-article" data-k="${esc(x.k)}" data-id="${s}">Remplacer par : ${esc(ING[s].nom)}</button>`).join('')}
      <button class="choix-ligne danger" data-a="retirer-article" data-k="${esc(x.k)}">Retirer de la liste</button></div>`);
  },
  indispo: (el) => { const x = S.courses.liste.find((a) => a.k === el.dataset.k); x.indispo = !x.indispo; fermerFeuille(); sauver(S); rendre(); },
  'retirer-article': (el) => { const x = S.courses.liste.find((a) => a.k === el.dataset.k); const avant = snap(); if (x.manuel) S.courses.liste = S.courses.liste.filter((a) => a !== x); else x.retire = true; fermerFeuille(); sauver(S); annulation = avant; rendre(); toast('Retiré de la liste.', true); },
  'remplacer-article': (el) => {
    const x = S.courses.liste.find((a) => a.k === el.dataset.k); const id = el.dataset.id; x.retire = true;
    S.courses.liste.push({ k: 'm-' + id + '-' + Date.now(), id, n: Math.max(1, Math.ceil((x.besoin || ING[x.id].pack.q) / ING[id].pack.q)), txt: ING[id].nom, manuel: true });
    fermerFeuille(); sauver(S); rendre(); toast(`Remplacé par ${ING[id].nom}.`);
  },
  'ajouter-article': () => {
    const inp = $('[data-i="ajout-article"]'); const v = inp.value.trim(); if (!v) return;
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const m = INGREDIENTS.find((i) => norm(i.nom) === norm(v) || (i.mots || []).some((w) => norm(v).includes(w)));
    S.courses.liste.push(m ? { k: 'm-' + m.id + '-' + Date.now(), id: m.id, n: 1, txt: m.nom, manuel: true } : { k: 'm-' + Date.now(), txt: v, manuel: true, rayon: 'autres', n: 1 });
    sauver(S); rendre();
  },
  'date-auto': () => { S.courses.date = null; maj(); },
  ranger: () => {
    const xs = S.courses.liste.filter((x) => x.coche && !x.retire);
    feuille(`<h2 class="titre-serif">Ranger mes courses</h2><p class="discret">Vérifie les quantités achetées, puis valide : tout passe dans ton stock d'un coup.</p>
      <div class="liste-stock">${xs.map((x) => `<div class="ligne-stock"><div><b>${esc(x.id ? ING[x.id].nom : x.txt)}</b>${x.id && !ING[x.id].base ? `<small> · ${esc(ING[x.id].pack.label)}</small>` : ''}</div>
        ${x.id && !ING[x.id].base ? `<div class="stepper"><button data-a="qte-ranger" data-k="${esc(x.k)}" data-d="-1">−</button><b id="r-${esc(x.k)}">${x.n}</b><button data-a="qte-ranger" data-k="${esc(x.k)}" data-d="1">+</button></div>` : ''}</div>`).join('')}</div>
      <button class="btn plein large" data-a="ranger-ok">${ic('check')} C'est rangé</button>`, { classe: 'haute' });
  },
  'qte-ranger': (el) => { const x = S.courses.liste.find((a) => a.k === el.dataset.k); x.n = Math.max(0, x.n + Number(el.dataset.d)); $(`#r-${CSS.escape(x.k)}`).textContent = x.n; },
  'ranger-ok': () => {
    const avant = snap();
    for (const x of S.courses.liste.filter((a) => a.coche && !a.retire)) {
      if (x.id) E.ajouterStock(S, x.id, ING[x.id].base ? 0 : x.n * ING[x.id].pack.q);
      else S.autres.push({ id: 'a' + Date.now() + Math.random().toString(36).slice(2, 5), nom: x.txt, lieu: 'placard', niveau: 'plein' });
    }
    S.courses.historique.unshift({ date: E.today(), n: S.courses.liste.filter((a) => a.coche).length });
    S.courses.liste = S.courses.liste.filter((a) => !a.coche && !a.manuel);
    S.courses.date = null;
    E.planifier(S, { refaire: true });
    fermerFeuille(); maj({ snapshot: avant }); toast('Stock mis à jour, menus réorganisés.', true);
  },

  // ----- moi
  'ajout-periode': () => {
    const type = $('[data-i="cal-type"]').value; const debut = $('[data-i="cal-debut"]').value; const fin = $('[data-i="cal-fin"]').value;
    if (!debut || !fin || fin < debut) return toast('Indique une date de début et une date de fin.');
    S.calendrier.push({ type, debut, fin }); maj(); toast('Période ajoutée.');
  },
  'suppr-periode': (el) => { const avant = snap(); S.calendrier.sort((a, b) => a.debut.localeCompare(b.debut)).splice(Number(el.dataset.n), 1); maj({ snapshot: avant }); toast('Période supprimée.', true); },
  'suppr-naimepas': (el) => { S.naimePas = S.naimePas.filter((x) => x !== el.dataset.id); maj(); },
  exporter: () => exporterDonnees(),
  'code-config': () => feuille(`<h2 class="titre-serif">Code de configuration</h2>
    <p class="discret">Colle ici le code reçu : ton profil et ton calendrier seront remplis d'un coup.</p>
    <textarea class="champ" data-i="code-config" rows="4" style="width:100%"></textarea>
    <button class="btn plein" data-a="code-config-ok">Valider</button>`),
  'code-config-ok': () => {
    if (appliquerConfig($('[data-i="code-config"]').value)) { fermerFeuille(); rendre(); } else toast("Ce code n'est pas reconnu.");
  },
  importer: () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => { try { const d = importer(await inp.files[0].text()); S = d; sauver(S); E.planifier(S); sauver(S); rendre(); toast('Données importées.'); } catch (e) { toast("Ce fichier n'est pas une sauvegarde Mijote."); } };
    inp.click();
  },
  'tout-effacer': () => {
    feuille(`<h2 class="titre-serif">Tout effacer ?</h2><p>Ton stock, tes menus, ton profil et ton journal seront supprimés de ce téléphone. Ce n'est pas réversible, sauf si tu as une sauvegarde exportée.</p>
      <button class="btn danger-plein large" data-a="tout-effacer-ok">Oui, tout effacer</button><button class="btn secondaire large" data-a="fermer">Annuler</button>`);
  },
  'tout-effacer-ok': () => { S = defaut(); S.installe = new Date().toISOString(); sauver(S); fermerFeuille(); vue = 'accueil'; rendre(); },

  // ----- recettes perso
  'nouvelle-recette': () => ouvrirNouvelleRecette(),
  'nr-ajout-ing': () => {
    const sel = $('[data-i="nr-ing"]'); const qte = Number($('[data-i="nr-qte"]').value); const u = $('[data-i="nr-unite"]').value;
    if (!sel.value || !qte) return;
    const i = ING[sel.value]; const g = u === 'g' ? qte : u === 'piece' ? qte * (i.piece?.g || 100) : u === 'cs' ? qte * (i.cs || 15) : u === 'cc' ? qte * (i.cc || 5) : qte * 250 * (i.verre || 0.6);
    ui.nr.ing.push([sel.value, Math.round(g)]); ouvrirNouvelleRecette();
  },
  'nr-suppr-ing': (el) => { ui.nr.ing.splice(Number(el.dataset.n), 1); ouvrirNouvelleRecette(); },
  'nr-enregistrer': () => {
    lireFormNR();
    const nr = ui.nr; if (!nr.nom || !nr.ing.length) return toast('Donne un nom et au moins un ingrédient.');
    const r = { id: 'perso-' + Date.now(), nom: nr.nom, cuisine: 'Ma recette', prep: Number(nr.prep) || 10, cuisson: Number(nr.cuisson) || 10, garde: Number(nr.garde) || 1, gamelle: nr.garde > 1, ustensiles: nr.ustensiles || '—', ing: nr.ing, etapes: nr.etapes.split('\n').map((x) => x.trim()).filter(Boolean), subs: [], conservation: '', perso: true, portionsSaisies: Number(nr.portions) || 1 };
    // ramène à 1 portion de référence
    r.ing = r.ing.map(([id, g]) => [id, Math.round(g / r.portionsSaisies)]);
    S.recettesPerso.push(r); ui.nr = null; fermerFeuille(); maj(); toast('Recette ajoutée !');
  },
  'suppr-recette': (el) => { const avant = snap(); S.recettesPerso = S.recettesPerso.filter((r) => r.id !== el.dataset.r); fermerFeuille(); maj({ snapshot: avant }); toast('Recette supprimée.', true); },
};
function libererRestes(d, c) { const k = E.slotKey(d, c); for (const [dx, cr] of Object.entries(S.plan)) for (const [cx, sx] of Object.entries(cr)) if (sx.src === k) E.setSlot(S, dx, cx, null); }

// ---------------------------------------------------------------- « J'ai cuisiné »
function ouvrirCuisine(d, c) {
  const s = E.getSlot(S, d, c); const r = recetteDe(s.r);
  const stockIds = INGREDIENTS.filter((i) => !i.base && E.quantite(S, i.id) > 0 && !r.ing.some(([id]) => id === i.id));
  feuille(`<h2 class="titre-serif">J'ai cuisiné</h2><p><b>${esc(nomPlat(r, s))}</b> pour ${s.portions} portion${s.portions > 1 ? 's' : ''}.</p>
    <p class="discret">Les ingrédients de la recette seront retirés de ton stock. Tu as changé quelque chose ?</p>
    <h3>J'ai enlevé</h3><div class="puces">${r.ing.filter(([id]) => !ING[id].base).map(([id]) => `<button class="puce choix" data-a="basculer" data-i2="retrait" data-id="${id}">${esc(ING[id].nom)}</button>`).join('')}</div>
    <h3>J'ai ajouté</h3><select data-i="ajout-cuisine"><option value="">Choisir dans mon stock…</option>${stockIds.map((i) => `<option value="${i.id}">${esc(i.nom)}</option>`).join('')}</select>
    <div class="puces" id="ajouts"></div>
    <button class="btn plein large" data-a="cuisine-ok" data-d="${d}" data-c="${c}">${ic('check')} Valider</button>
    <label class="btn secondaire large">${ic('photo')} Ajouter une photo de mon plat<input type="file" accept="image/*" capture="environment" hidden data-i="photo" data-r="${r.id}"></label>`);
  ui.cuisine = { ajouts: [], retraits: [] };
}
actions.basculer = (el) => { const id = el.dataset.id; const l = ui.cuisine.retraits; const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.push(id); el.classList.toggle('actif'); };
actions['cuisine-ok'] = (el) => {
  const { d, c } = el.dataset; const avant = snap();
  E.cuisiner(S, d, c, { ajouts: ui.cuisine.ajouts, retraits: ui.cuisine.retraits });
  fermerFeuille(); maj({ snapshot: avant }); toast('Bon appétit ! Stock mis à jour.', true);
};

// ---------------------------------------------------------------- stock : édition / ajout / inventaire
function ouvrirEditionStock(id, ajout = false) {
  const i = ING[id]; const s = S.stock[id] || {}; const niv = E.niveau(S, id);
  const compteur = i.piece && !i.fraction;
  feuille(`<h2 class="titre-serif">${esc(i.nom)}</h2><p class="discret">${esc(LIEUX[s.lieu || i.lieu])} · format habituel : ${esc(i.pack.label)}</p>
    ${compteur ? `<div class="compteur"><button class="btn-rond" data-a="compte" data-id="${id}" data-d="-1">−</button><b>${Math.round((s.q || 0) / i.piece.g)} ${esc(Math.round((s.q || 0) / i.piece.g) > 1 ? i.piece.pl : i.piece.nom)}</b><button class="btn-rond" data-a="compte" data-id="${id}" data-d="1">+</button></div>` : ''}
    <div class="puces niveaux">${['plein', 'entame', 'presque', 'epuise'].map((v) => `<button class="puce choix ${niv === v && !ajout ? 'actif' : ''}" data-a="niveau" data-id="${id}" data-v="${v}">${E.NIVEAUX[v]}</button>`).join('')}</div>
    <label class="formulaire">Date limite (facultatif)<input type="date" data-i="dlc" data-id="${id}" value="${s.dlc || ''}"></label>
    ${i.ouvert && E.quantite(S, id) > 0 ? `<label class="interrupteur"><input type="checkbox" data-a="ouvert" data-id="${id}" ${s.ouvert ? 'checked' : ''}><span>Ouvert${s.ouvert ? ` depuis le ${esc(E.fmtDate(s.ouvert, { jour: false }))}` : ''} (à finir en ${i.ouvert} jours environ)</span></label>` : ''}
    <label class="formulaire">Rangé dans<select data-i="lieu-stock" data-id="${id}">${Object.entries(LIEUX).map(([k, l]) => `<option value="${k}" ${(s.lieu || i.lieu) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${E.quantite(S, id) > 0 ? `<button class="lien danger" data-a="suppr-stock" data-id="${id}">Supprimer de ma cuisine</button>` : ''}`);
}
function ouvrirAjoutStock() {
  feuille(`<h2 class="titre-serif">Ajouter un produit</h2>
    <input type="search" placeholder="Tape le nom : sauce barbecue, soupe…" data-i="cherche-ing" autofocus>
    <div class="choix-liste" id="res-ing">${listeAjout('')}</div>`, { classe: 'haute' });
}
const normTxt = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
function listeAjout(q) {
  const n = normTxt(q);
  const cat = INGREDIENTS.filter((i) => !i.base && (!n || normTxt(i.nom).includes(n) || (i.mots || []).some((w) => n.includes(w) || (n.length >= 3 && w.includes(n)))));
  const libre = `<button class="choix-ligne mis-en-avant" data-a="produit-libre" data-nom="${esc(q.trim())}"><span>${ic('plus')} ${q.trim() ? `Ajouter « ${esc(q.trim())} »` : 'Ajouter un autre produit (nom libre)'}</span><small>Frigo, congélo, placard ou condiments, avec la quantité que tu veux</small></button>`;
  const deja = S.autres.filter((x) => n && normTxt(x.nom).includes(n)).map((x) => `<button class="choix-ligne" data-a="edit-autre" data-id="${x.id}">${esc(x.nom)}<small>déjà dans ta cuisine · ${esc(libelleAutre(x))}</small></button>`).join('');
  const catHtml = cat.map((i) => `<button class="choix-ligne" data-a="choix-ajout" data-id="${i.id}">${esc(i.nom)}<small>${esc(RAYONS[i.rayon])}${E.quantite(S, i.id) > 0 ? ' · déjà : ' + esc(E.libelleStock(S, i.id)) : ''}</small></button>`).join('');
  if (n && cat.length) return `<p class="sur-titre petit-titre">Reconnu par Mijote (utilisé dans les menus)</p>` + catHtml + deja + `<p class="sur-titre petit-titre">Ce n'est pas ça ?</p>` + libre;
  return libre + deja + (cat.length ? `<p class="sur-titre petit-titre">Aliments utilisés dans les menus</p>` : '') + catHtml;
}
const libelleAutre = (x) => (x.nb ? `${x.nb} · ` : '') + E.NIVEAUX[x.niveau];
// Fiche d'un produit libre (nouveau ou existant)
function ouvrirProduitLibre({ id = null, nom = '', lieu = null, code = null, retourInv = null } = {}) {
  const x = id ? S.autres.find((a) => a.id === id) : null;
  ui.libre = { id, code, retourInv, lieu: x?.lieu || lieu || ui.lieu || 'frigo', niveau: x?.niveau || 'plein' };
  const lieux = [['frigo', 'Frigo'], ['congelo', 'Congélo'], ['placard', 'Placard'], ['condiments', 'Condiments et épices']];
  feuille(`<h2 class="titre-serif">${x ? 'Modifier le produit' : 'Nouveau produit'}</h2>
    <label class="formulaire">Nom<input type="text" data-i="libre-nom" value="${esc(x?.nom || nom)}" placeholder="ex. sauce barbecue"></label>
    <p class="etiquette">Rangé dans</p>
    <div class="puces">${lieux.map(([k, l]) => `<button class="puce choix ${ui.libre.lieu === k ? 'actif' : ''}" data-a="libre-lieu" data-v="${k}">${l}</button>`).join('')}</div>
    <p class="etiquette">Il en reste</p>
    <div class="puces">${['plein', 'entame', 'presque'].map((v) => `<button class="puce choix ${ui.libre.niveau === v ? 'actif' : ''}" data-a="libre-niveau" data-v="${v}">${E.NIVEAUX[v]}</button>`).join('')}</div>
    <label class="formulaire">Combien (facultatif)<input type="text" data-i="libre-nb" value="${esc(x?.nb || '')}" placeholder="ex. 2 pots, 1 bouteille"></label>
    <label class="formulaire">Date limite (facultatif)<input type="date" data-i="libre-dlc" value="${x?.dlc || ''}"></label>
    ${x ? (() => { const m = correspondance(x.nom); return m ? `<button class="choix-ligne mis-en-avant" data-a="convertir-autre" data-id="${x.id}" data-ing="${m.id}"><span>C'est « ${esc(m.nom)} » ?</span><small>Mijote connaît cet aliment : touche ici pour qu'il soit utilisé dans tes menus</small></button>` : ''; })() : ''}
    <button class="btn plein large" data-a="libre-ok">${x ? 'Enregistrer' : 'Ajouter à ma cuisine'}</button>
    ${x ? `<button class="lien danger" data-a="suppr-autre" data-id="${x.id}">Supprimer de ma cuisine</button>` : ''}`, { classe: 'haute' });
}
function correspondance(nom) {
  const n = normTxt(nom); if (!n) return null;
  const exact = INGREDIENTS.find((i) => normTxt(i.nom) === n); if (exact) return exact;
  let best = null; let lg = 0;
  for (const i of INGREDIENTS) for (const w of i.mots || []) if (n.includes(w) && w.length > lg) { best = i; lg = w.length; }
  return best;
}
actions['convertir-autre'] = (el) => {
  const x = S.autres.find((a) => a.id === el.dataset.id); const i = ING[el.dataset.ing]; if (!x || !i) return;
  S.autres = S.autres.filter((a) => a !== x);
  for (const p of Object.values(S.produits)) if (p.autre === x.id) { delete p.autre; p.id = i.id; }
  if (i.base) { (S.stock[i.id] ||= {}).a = true; fermerFeuille(); maj(); toast(`${i.nom} : c'est noté, Mijote l'utilisera.`); return; }
  sauver(S); ouvrirEditionStock(i.id, true);
};
actions['produit-libre'] = (el) => ouvrirProduitLibre({ nom: el.dataset.nom || '', lieu: el.dataset.lieu || null, retourInv: el.dataset.inv != null ? Number(el.dataset.inv) : null });
actions['libre-lieu'] = (el) => { ui.libre.lieu = el.dataset.v; el.parentElement.querySelectorAll('.puce').forEach((p) => p.classList.toggle('actif', p === el)); };
actions['libre-niveau'] = (el) => { ui.libre.niveau = el.dataset.v; el.parentElement.querySelectorAll('.puce').forEach((p) => p.classList.toggle('actif', p === el)); };
actions['libre-ok'] = () => {
  let nom = $('[data-i="libre-nom"]').value.trim(); nom = nom.charAt(0).toUpperCase() + nom.slice(1); if (!nom) { toast('Donne un nom au produit.'); return; }
  const L = ui.libre; const avant = snap();
  const val = { nom, lieu: L.lieu, niveau: L.niveau, nb: $('[data-i="libre-nb"]').value.trim() || undefined, dlc: $('[data-i="libre-dlc"]').value || undefined };
  let x = L.id ? S.autres.find((a) => a.id === L.id) : null;
  if (x) Object.assign(x, val); else { x = { id: 'a' + Date.now() + Math.random().toString(36).slice(2, 5), ...val }; S.autres.push(x); }
  if (L.code) S.produits[L.code] = { nom, autre: x.id };
  ui.lieu = L.lieu;
  if (L.retourInv != null) { sauver(S); ouvrirInventaire(L.retourInv); toast(`${nom} ajouté.`); return; }
  fermerFeuille(); maj({ replan: false, snapshot: avant }); toast(L.id ? 'Produit modifié.' : `${nom} ajouté à ta cuisine.`, true);
};
const ORDRE_INV = ['frigo', 'congelo', 'placard', 'condiments'];
function ouvrirInventaire(n) {
  const lieu = ORDRE_INV[n];
  if (!lieu) { fermerFeuille(); E.planifier(S, { refaire: true }); sauver(S); rendre(); toast('Ta cuisine est à jour, menus proposés !'); return; }
  const items = lieu === 'condiments' ? INGREDIENTS.filter((i) => i.base) : INGREDIENTS.filter((i) => !i.base && i.lieu === lieu);
  const ligne = (i) => {
    if (i.base) return `<div class="inv-ligne"><span>${esc(i.nom)}</span><div class="puces"><button class="puce choix ${E.quantite(S, i.id) ? 'actif' : ''}" data-a="inv-base" data-id="${i.id}" data-v="1">Oui</button><button class="puce choix ${E.quantite(S, i.id) ? '' : 'actif'}" data-a="inv-base" data-id="${i.id}" data-v="0">Non</button></div></div>`;
    const niv = E.niveau(S, i.id);
    if (i.piece && !i.fraction && i.pack.q / i.piece.g <= 12) {
      const cur = Math.round(E.quantite(S, i.id) / i.piece.g);
      const max = Math.max(4, Math.min(12, Math.round(i.pack.q / i.piece.g)));
      return `<div class="inv-ligne"><span>${esc(i.nom)}</span><div class="puces">${Array.from({ length: max + 1 }, (_, k) => `<button class="puce choix mini-p ${cur === k ? 'actif' : ''}" data-a="inv-niveau" data-id="${i.id}" data-v="n${k}">${k}</button>`).join('')}</div></div>`;
    }
    return `<div class="inv-ligne"><span>${esc(i.nom)}</span><div class="puces">${[['epuise', 'Rien'], ['presque', 'Un peu'], ['entame', 'Entamé'], ['plein', 'Plein']].map(([v, l]) => `<button class="puce choix ${niv === v ? 'actif' : ''}" data-a="inv-niveau" data-id="${i.id}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
  };
  feuille(`<p class="sur-titre">Étape ${n + 1} sur 4</p><h2 class="titre-serif">${lieu === 'condiments' ? 'Condiments et épices' : LIEUX[lieu]}</h2>
    <p class="discret">${lieu === 'condiments' ? "Tu en as chez toi ?" : "Pour chaque aliment, indique ce qu'il te reste. Les pièces se comptent."}</p>
    ${true ? `<button class="btn secondaire large" data-a="produit-libre" data-lieu="${lieu}" data-inv="${n}">${ic('plus')} Ajouter un produit qui n'est pas dans la liste</button>` : ''}
    <div class="inventaire">${true ? S.autres.filter((x) => x.lieu === lieu).map((x) => `<div class="inv-ligne"><span>${esc(x.nom)}</span><div class="puces"><button class="puce choix actif" data-a="inv-autre" data-id="${x.id}" data-n="${n}">${esc(libelleAutre(x))} · modifier</button></div></div>`).join('') : ''}
      ${items.map(ligne).join('')}</div>
    <button class="btn plein large" data-a="inv-suivant" data-n="${n + 1}">${n < 3 ? 'Suivant' : 'Terminer'}</button>`, { classe: 'haute' });
}
actions['inv-autre'] = (el) => ouvrirProduitLibre({ id: el.dataset.id, retourInv: Number(el.dataset.n) });
actions['inv-base'] = (el) => { const s = S.stock[el.dataset.id] || (S.stock[el.dataset.id] = {}); s.a = el.dataset.v === '1'; sauver(S); el.parentElement.querySelectorAll('.puce').forEach((p) => p.classList.toggle('actif', p === el)); };

// ---------------------------------------------------------------- nouvelle recette
function lireFormNR() { if (!ui.nr) return; for (const k of ['nom', 'prep', 'cuisson', 'portions', 'garde', 'ustensiles', 'etapes']) { const el = $(`[data-i="nr-${k}"]`); if (el) ui.nr[k] = el.value; } }
function ouvrirNouvelleRecette() {
  lireFormNR();
  ui.nr ||= { nom: '', prep: 10, cuisson: 10, portions: 1, garde: 1, ustensiles: '', etapes: '', ing: [] };
  const nr = ui.nr;
  feuille(`<h2 class="titre-serif">Ma recette</h2><div class="formulaire">
    <label>Nom du plat<input data-i="nr-nom" value="${esc(nr.nom)}"></label>
    <div class="grille3"><label>Préparation (min)<input type="number" data-i="nr-prep" value="${esc(nr.prep)}"></label><label>Cuisson (min)<input type="number" data-i="nr-cuisson" value="${esc(nr.cuisson)}"></label><label>Portions<input type="number" data-i="nr-portions" value="${esc(nr.portions)}"></label></div>
    <div class="grille3"><label>Se garde (jours)<input type="number" data-i="nr-garde" value="${esc(nr.garde)}"></label><label class="deux">Ustensiles<input data-i="nr-ustensiles" value="${esc(nr.ustensiles)}" placeholder="1 poêle"></label></div>
    <h3>Ingrédients (pour toutes les portions)</h3>
    <ul class="ingredients">${nr.ing.map(([id, g], n) => `<li><span class="ing-nom">${esc(ING[id].nom)}</span><span class="ing-q">${esc(E.mesureComplete(id, g))}</span><button class="btn-rond petit" data-a="nr-suppr-ing" data-n="${n}">${ic('x')}</button></li>`).join('')}</ul>
    <div class="ligne"><select data-i="nr-ing"><option value="">Ingrédient…</option>${INGREDIENTS.map((i) => `<option value="${i.id}">${esc(i.nom)}</option>`).join('')}</select>
      <input type="number" inputmode="decimal" data-i="nr-qte" placeholder="Qté" style="max-width:70px">
      <select data-i="nr-unite"><option value="piece">pièce(s)</option><option value="cs">c. à soupe</option><option value="cc">c. à café</option><option value="verre">verre 25 cl</option><option value="g">g</option></select>
      <button class="btn-rond" data-a="nr-ajout-ing">${ic('plus')}</button></div>
    <label>Étapes (une par ligne)<textarea data-i="nr-etapes" rows="6">${esc(nr.etapes)}</textarea></label>
    <button class="btn plein large" data-a="nr-enregistrer">Enregistrer</button></div>`, { classe: 'haute' });
}

// ---------------------------------------------------------------- scan de code-barres (Open Food Facts)
let lecteur = null; let scanTrouve = null;
function arreterScan() { try { lecteur && lecteur.reset(); } catch (e) { /* rien */ } lecteur = null; }
function ouvrirScan() {
  feuille(`<h2 class="titre-serif">Scanner un produit</h2><p class="discret">Vise le code-barres. Il faut une connexion internet.</p>
    <div class="video"><video id="cam" playsinline muted></video><div class="viseur"></div></div>
    <div class="formulaire ligne"><input inputmode="numeric" placeholder="ou tape le code" data-i="code-manuel"><button class="btn petit" data-a="code-ok">OK</button></div>
    <div id="scan-res"></div>`, { classe: 'haute' });
  if (!window.ZXing) { $('#scan-res').innerHTML = '<p>Le lecteur de code-barres ne s\'est pas chargé.</p>'; return; }
  try {
    lecteur = new window.ZXing.BrowserMultiFormatReader();
    lecteur.decodeFromConstraints({ video: { facingMode: 'environment' } }, 'cam', (res) => { if (res) { const code = res.getText(); arreterScan(); chercherProduit(code); } })
      .catch(() => { $('#scan-res').innerHTML = "<p>Impossible d'ouvrir la caméra. Vérifie l'autorisation dans Réglages, ou tape le code.</p>"; });
  } catch (e) { $('#scan-res').innerHTML = "<p>Impossible d'ouvrir la caméra.</p>"; }
}
actions['code-ok'] = () => { const v = $('[data-i="code-manuel"]').value.replace(/\D/g, ''); if (v) { arreterScan(); chercherProduit(v); } };
async function chercherProduit(code) {
  const zone = $('#scan-res'); if (!zone) return;
  zone.innerHTML = '<p class="discret">Recherche du produit…</p>';
  const connu = S.produits[code];
  let p = null;
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_fr,brands,quantity,nutriments`);
    const j = await r.json(); if (j.status === 1) p = j.product;
  } catch (e) { /* hors ligne */ }
  const nom = p ? (p.product_name_fr || p.product_name || 'Produit sans nom') : (connu?.nom || null);
  const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const sugg = connu?.id ? [connu.id] : INGREDIENTS.filter((i) => (i.mots || []).some((w) => norm(nom).includes(w))).map((i) => i.id).slice(0, 4);
  scanTrouve = { code, nom: nom || `Produit ${code}`, quantite: p?.quantity || '', n: p?.nutriments || null };
  const nomPropose = connu?.nom || (p ? scanTrouve.nom : '');
  zone.innerHTML = `<div class="carte produit"><b>${esc(scanTrouve.nom)}</b>${p?.brands ? `<small> · ${esc(p.brands)}</small>` : ''}${p?.quantity ? `<small> · ${esc(p.quantity)}</small>` : ''}
    ${!p ? `<p class="discret">${connu ? 'Produit déjà scanné.' : "Ce produit n'est pas dans la base Open Food Facts. Donne-lui un nom et il sera reconnu la prochaine fois."}</p>` : ''}</div>
    <div class="choix-liste">
      ${connu?.autre && S.autres.some((a) => a.id === connu.autre) ? `<button class="choix-ligne mis-en-avant" data-a="edit-autre" data-id="${connu.autre}">Mettre à jour « ${esc(connu.nom)} »<small>Déjà dans ta cuisine</small></button>` : ''}
      <button class="choix-ligne mis-en-avant" data-a="scan-autre"><span>${ic('plus')} ${nomPropose ? `Ajouter « ${esc(nomPropose)} »` : 'Ajouter ce produit (je le nomme)'}</span><small>Tu choisis où il est rangé et combien il en reste</small></button>
      ${sugg.length ? `<p class="sur-titre petit-titre">Ou c'est un aliment des recettes ?</p>` : ''}
      ${sugg.map((id) => `<button class="choix-ligne" data-a="scan-associer" data-id="${id}">${esc(ING[id].nom)}</button>`).join('')}
      <select data-i="scan-choix"><option value="">${sugg.length ? 'Un autre' : 'C\'est un aliment des recettes'}…</option>${INGREDIENTS.filter((i) => !i.base).map((i) => `<option value="${i.id}">${esc(i.nom)}</option>`).join('')}</select></div>`;
}
function quantiteOFF(txt) {
  const m = String(txt || '').replace(',', '.').match(/([\d.]+)\s*(kg|g|l|cl|ml)\b/i); if (!m) return null;
  const v = parseFloat(m[1]); const u = m[2].toLowerCase();
  return u === 'kg' || u === 'l' ? v * 1000 : u === 'cl' ? v * 10 : v;
}
function associerScan(id) {
  const x = scanTrouve; if (!x) return; const avant = snap();
  if (id) {
    const q = quantiteOFF(x.quantite) || ING[id].pack.q;
    S.produits[x.code] = { id, nom: x.nom };
    E.ajouterStock(S, id, q);
    fermerFeuille(); maj({ snapshot: avant }); toast(`${ING[id].nom} ajouté à ton stock.`, true);
  } else {
    arreterScan(); ouvrirProduitLibre({ nom: S.produits[x.code]?.nom || (x.nom.startsWith('Produit ') ? '' : x.nom), code: x.code });
  }
}

// ---------------------------------------------------------------- photos
async function photo(fichier, rid) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(fichier); });
  const max = 600; const k = Math.min(1, max / Math.max(img.width, img.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  S.photos[rid] = cv.toDataURL('image/jpeg', 0.72);
  maj({ replan: false }); toast('Photo enregistrée !');
  if (ui.recetteOuverte?.r === rid) actions['voir-recette']({ dataset: { r: rid, d: ui.recetteOuverte.d, c: ui.recetteOuverte.c } });
}

// ---------------------------------------------------------------- export
async function exporterDonnees() {
  const txt = exporter(S); const nom = `mijote-sauvegarde-${E.today()}.json`;
  const f = new File([txt], nom, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Sauvegarde Mijote' }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); }
    S.derniereExport = new Date().toISOString(); sauver(S); rendre(); toast('Sauvegarde exportée.');
  } catch (e) { if (e.name !== 'AbortError') toast("L'export n'a pas pu se faire."); }
}

// ---------------------------------------------------------------- évènements
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (e.target.classList.contains('voile')) { fermerFeuille(); return; }
  if (!el) return;
  const a = actions[el.dataset.a];
  if (a) { if (el.tagName !== 'INPUT' && el.tagName !== 'LABEL') e.preventDefault(); a(el); }
});
document.addEventListener('input', (e) => {
  const el = e.target; const i = el.dataset.i;
  if (i === 'recherche') { ui.recherche = el.value; const pos = el.selectionStart; rendre(); const n = $('[data-i="recherche"]'); n.focus(); n.setSelectionRange(pos, pos); }
  if (i === 'cherche-ing') $('#res-ing').innerHTML = listeAjout(el.value);
});
document.addEventListener('change', (e) => {
  const el = e.target; const i = el.dataset.i;
  if (i === 'profil') { const k = el.dataset.k; let v = el.value; if (['age', 'taille', 'poids', 'activite'].includes(k)) v = v === '' ? null : Number(v); S.profil[k] = v; if (!S.installe) S.installe = new Date().toISOString(); maj(); }
  if (i === 'date-courses') { S.courses.date = el.value || null; maj(); toast('Date des courses changée, menus réorganisés.'); }
  if (i === 'dlc') { const s = S.stock[el.dataset.id] || (S.stock[el.dataset.id] = {}); s.dlc = el.value || undefined; maj(); }
  if (i === 'lieu-stock') { const s = S.stock[el.dataset.id] || (S.stock[el.dataset.id] = {}); s.lieu = el.value; maj({ replan: false }); }
  if (i === 'naimepas' && el.value) { S.naimePas.push(el.value); maj(); }
  if (i === 'reglage-nutri') { S.reglages.nutri = el.checked; maj({ replan: false }); }
  if (i === 'reglage-rep') { S.reglages.maxRepetition = Number(el.value); E.planifier(S, { refaire: true }); sauver(S); rendre(); }
  if (i === 'photo' && el.files[0]) photo(el.files[0], el.dataset.r);
  if (i === 'scan-choix' && el.value) associerScan(el.value);
  if (i === 'ajout-cuisine' && el.value) {
    const id = el.value; const g = ING[id].piece && !ING[id].fraction ? ING[id].piece.g : Math.round(ING[id].pack.q * 0.25);
    ui.cuisine.ajouts.push({ id, g }); $('#ajouts').innerHTML = ui.cuisine.ajouts.map((a) => `<span class="puce actif">${esc(ING[a.id].nom)}</span>`).join(''); el.value = '';
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.i === 'ajout-article') actions['ajouter-article'](); });

// ---------------------------------------------------------------- lien de configuration (#setup=…)
function appliquerConfig(code) {
  try {
    const brut = decodeURIComponent(String(code).trim().replace(/^.*setup=/, '').replace(/&.*$/, ''));
    const j = JSON.parse(decodeURIComponent(escape(atob(brut))));
    if (j.profil) S.profil = { ...S.profil, ...j.profil };
    if (j.calendrier) S.calendrier = j.calendrier;
    if (j.naimePas) S.naimePas = j.naimePas;
    S.installe ||= new Date().toISOString();
    E.planifier(S, { refaire: true }); sauver(S); toast('Ton profil et ton calendrier sont configurés !');
    return true;
  } catch (e) { console.error(e); return false; }
}
function configDepuisLien() {
  const m = location.hash.match(/setup=([^&]+)/); if (!m) return;
  appliquerConfig(m[1]);
  history.replaceState(null, '', location.pathname);
}

// Produits saisis en nom libre que Mijote sait maintenant reconnaître : on les range dans le stock utilisé par les menus.
function reconnaitreAutres() {
  const faits = [];
  for (const x of [...S.autres]) {
    const i = correspondance(x.nom); if (!i) continue;
    if (i.base) { (S.stock[i.id] ||= {}).a = true; }
    else {
      const nb = parseFloat(String(x.nb || '').replace(',', '.'));
      const q = nb && i.piece ? nb * i.piece.g : ({ plein: 1, entame: 0.5, presque: 0.15 }[x.niveau] || 0) * i.pack.q;
      if (q <= 0) continue;
      const st = S.stock[i.id] ||= {}; st.q = (st.q || 0) + q;
      if (x.lieu && x.lieu !== 'condiments' && x.lieu !== i.lieu) st.lieu = x.lieu;
      if (x.dlc) st.dlc = x.dlc;
    }
    for (const pr of Object.values(S.produits)) if (pr.autre === x.id) { delete pr.autre; pr.id = i.id; }
    S.autres = S.autres.filter((a) => a !== x); faits.push(x.nom);
  }
  if (faits.length) { E.planifier(S, { refaire: true }); sauver(S); setTimeout(() => toast(`Mijote reconnaît maintenant : ${faits.join(', ')}. Ils sont utilisés dans tes menus.`), 400); }
}

// ---------------------------------------------------------------- démarrage
configDepuisLien();
reconnaitreAutres();
persister();
E.planifier(S); sauver(S);
rendre();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { E.planifier(S); sauver(S); rendre(); } });
window.__mijote = { get S() { return S; }, E };
