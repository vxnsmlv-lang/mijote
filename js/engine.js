// Logique de Mijote : dates, besoins estimés, quantités, stock, planning, courses.
import { ING, SUBS } from './ingredients.js';
import { RECETTES, RECETTE } from './recettes.js';

// ---------- Dates ----------
export const iso = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x.toISOString().slice(0, 10); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const dow = (s) => new Date(s + 'T12:00:00').getDay();
export const jour = (s) => JOURS[dow(s)];
export const fmtDate = (s, opts = {}) => {
  const d = new Date(s + 'T12:00:00');
  const base = `${d.getDate()} ${MOIS[d.getMonth()]}`;
  return opts.jour === false ? base : `${JOURS[d.getDay()]} ${base}`;
};
export const relDay = (s) => {
  const n = diffDays(today(), s);
  if (n === 0) return "aujourd'hui";
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  return fmtDate(s);
};

// ---------- Rythme de la semaine ----------
export function typeJour(state, s) {
  const p = (state.calendrier || []).find((c) => s >= c.debut && s <= c.fin);
  return p ? p.type : (state.profil.semaineDefaut || 'entreprise');
}
export const CRENEAUX = { dejeuner: 'Déjeuner', diner: 'Dîner' };
// Créneaux à planifier pour une date donnée.
export function creneaux(state, s) {
  const t = typeJour(state, s);
  if (t === 'vacances') return [];
  const we = dow(s) === 0 || dow(s) === 6;
  if (we) return ['dejeuner', 'diner'];
  if (t === 'entreprise') return ['dejeuner', 'diner']; // déjeuner = gamelle préparée la veille
  return ['diner']; // école : cantine le midi
}
export const estGamelle = (state, s, c) => c === 'dejeuner' && !(dow(s) === 0 || dow(s) === 6) && typeJour(state, s) === 'entreprise';
export const nomCreneau = (state, s, c) => (estGamelle(state, s, c) ? 'Gamelle' : CRENEAUX[c]);

// ---------- Besoins estimés ----------
// Mifflin-St Jeor (femme) × facteur d'activité. Estimation, pas une mesure.
export function besoinJour(profil) {
  const { age, taille, poids } = profil;
  if (!age || !taille || !poids) return 2000;
  const bmr = 10 * poids + 6.25 * taille - 5 * age - 161;
  const f = Number(profil.activite || 1.55);
  const obj = profil.objectif === 'leger' ? 0.9 : 1;
  return Math.round(bmr * f * obj);
}
// Part d'un déjeuner ou dîner dans la journée (petit-déjeuner ~25 %, collation ~10 %).
export const PART_REPAS = 0.325;
export const cibleRepas = (profil) => Math.round(besoinJour(profil) * PART_REPAS);

export function nutriRecette(r) {
  const t = { kcal: 0, prot: 0, lip: 0, gluc: 0, fib: 0 };
  for (const [id, g] of r.ing) {
    const i = ING[id]; if (!i || !i.n) continue;
    t.kcal += i.n[0] * g / 100; t.prot += i.n[1] * g / 100; t.lip += i.n[2] * g / 100; t.gluc += i.n[3] * g / 100; t.fib += i.n[4] * g / 100;
  }
  return t;
}
// Facteur appliqué à la portion de référence pour viser la cible du repas.
export function facteur(state, r) {
  const k = nutriRecette(r).kcal || 600;
  const f = cibleRepas(state.profil) / k;
  return Math.min(1.4, Math.max(0.75, f));
}
// Ingrédients d'une recette pour n portions, ajustés.
export function besoinsRecette(state, r, portions = 1) {
  const f = facteur(state, r);
  const np = state.naimePas || [];
  return r.ing.filter(([id]) => !(np.includes(id) && (ING[id]?.base || OPTIONNELS.has(id)))).map(([id, g]) => ({ id, g: ING[id]?.base ? g * portions : g * f * portions }));
}

// ---------- Affichage des quantités (mesures ménagères approximatives) ----------
const FRACS = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾']];
function frac(x) {
  const n = Math.floor(x + 0.0001); const r = x - n;
  let best = [0, '']; let d = r;
  for (const [v, s] of FRACS) if (Math.abs(r - v) < d) { d = Math.abs(r - v); best = [v, s]; }
  if (1 - r < d) return String(n + 1);
  if (!best[1]) return String(n || 0);
  return n ? `${n} ${best[1]}` : best[1];
}
function arrondiDemi(x) { return Math.max(0.5, Math.round(x * 2) / 2); }
function demiTxt(x) { const n = Math.floor(x); return x - n ? (n ? `${n} ½` : '½') : String(n); }
export function grammes(g) { return g >= 1000 ? `${(g / 1000).toFixed(1).replace('.0', '').replace('.', ',')} kg` : `${Math.round(g / 5) * 5 || Math.round(g)} g`; }

export function mesure(id, g) {
  const i = ING[id]; if (!i) return grammes(g);
  if (i.cc && g <= 10) { const n = arrondiDemi(g / i.cc); return n <= 0.5 ? 'une pincée' : `${demiTxt(n)} c. à café`; }
  if (i.piece && (!i.fraction)) {
    const n = g / i.piece.g;
    if (n >= 0.4 || !i.cs) { const a = arrondiDemi(n); return `${demiTxt(a)} ${a > 1 ? i.piece.pl : i.piece.nom}`; }
  }
  if (i.cs && g <= i.cs * 4) { const n = arrondiDemi(g / i.cs); return `${demiTxt(n)} c. à soupe`; }
  if (i.noisette && g <= 20) { const n = Math.max(1, Math.round(g / i.noisette)); return `${n} noisette${n > 1 ? 's' : ''} (≈ ${n * i.noisette} g)`; }
  if (i.poignee) { const n = arrondiDemi(g / i.poignee); return `${demiTxt(n)} poignée${n > 1 ? 's' : ''}`; }
  if (i.verre) {
    const ml = g / i.verre;
    if (i.verre === 1) return `${Math.round(ml / 10)} cl`;
    return `${frac(Math.round((ml / 250) * 4) / 4)} verre doseur de 25 cl`;
  }
  if (i.fraction && i.pack) {
    const r = g / i.pack.q;
    const mot = i.pack.label.split(' ')[0]; const fem = ['boîte', 'brique', 'barquette', 'bouteille', 'tête', 'boule', 'gourde', 'conserve'].includes(mot);
    if (r >= 0.9 && r <= 1.1) return `1 ${i.pack.label.replace(/ de .*/, '')} ${fem ? 'entière' : 'entier'}`;
    return `${frac(Math.round(r * 4) / 4 || 0.25)} ${fem ? 'de la' : 'du'} ${mot}`;
  }
  return grammes(g);
}
export const mesureComplete = (id, g) => {
  const m = mesure(id, g); const i = ING[id];
  if (i && (i.cc || /pincée/.test(m))) return m;
  return /\bg\b|kg/.test(m) ? m : `${m} (≈ ${grammes(g)})`;
};

// ---------- Stock ----------
// stock[id] = { q (g estimés), dlc, ouvert, achat } ; pour les condiments : { a: true/false }
export function quantite(state, id) {
  const s = state.stock[id]; if (!s) return 0;
  if (ING[id]?.base) return s.a ? Infinity : 0;
  return Math.max(0, s.q || 0);
}
export function niveau(state, id) {
  const i = ING[id]; const q = quantite(state, id);
  if (i?.base) return q ? 'oui' : 'non';
  if (q <= 0.5) return 'epuise';
  const ref = i?.pack?.q || 100;
  const r = q / ref;
  if (r >= 0.75) return 'plein';
  if (r >= 0.3) return 'entame';
  return 'presque';
}
export const NIVEAUX = { plein: 'Plein', entame: 'Entamé', presque: 'Presque vide', epuise: 'Épuisé', oui: "J'en ai", non: 'Je n\'en ai pas' };
export function libelleStock(state, id) {
  const i = ING[id]; const q = quantite(state, id);
  if (i.base) return q ? "J'en ai" : "Je n'en ai pas";
  if (i.piece && !i.fraction && q > 0) { const n = Math.round(q / i.piece.g * 2) / 2; if (n >= 1 && n <= 24) return `${demiTxt(n)} ${n > 1 ? i.piece.pl : i.piece.nom}`; }
  return NIVEAUX[niveau(state, id)];
}
// Jours avant la date limite (ou fin de conservation après ouverture).
export function joursRestants(state, id) {
  const s = state.stock[id]; const i = ING[id]; if (!s || quantite(state, id) <= 0 || i?.base) return null;
  let lim = s.dlc || null;
  if (s.ouvert && i.ouvert) { const o = addDays(s.ouvert, i.ouvert); if (!lim || o < lim) lim = o; }
  return lim ? diffDays(today(), lim) : null;
}
export function aFinir(state) {
  return Object.keys(state.stock).filter((id) => ING[id]).map((id) => ({ id, j: joursRestants(state, id) }))
    .filter((x) => x.j !== null && x.j <= 3).sort((a, b) => a.j - b.j);
}
export function ajouterStock(state, id, g, opts = {}) {
  const i = ING[id]; const s = state.stock[id] || (state.stock[id] = {});
  if (i.base) { s.a = true; return; }
  s.q = Math.max(0, (s.q || 0)) + g;
  s.achat = opts.achat || today();
  if (opts.dlc) s.dlc = opts.dlc; else if (i.dlc && !s.dlc) s.dlc = addDays(today(), i.dlc);
  delete s.ouvert;
}
export function retirerStock(state, id, g) {
  const i = ING[id]; const s = state.stock[id]; if (!s || i.base) return;
  s.q = Math.max(0, (s.q || 0) - g);
  if (s.q > 0 && i.ouvert && !s.ouvert) s.ouvert = today();
  if (s.q <= 0.5) { s.q = 0; delete s.ouvert; delete s.dlc; }
}

// ---------- Faisabilité d'une recette avec un stock (avec remplacements) ----------
// Familles d'aliments : servent aux remplacements quand la recette exacte n'est pas possible.
const FAMILLES = {
  legume: ['brocoli', 'haricots', 'epinards', 'melange', 'petitspois', 'choufleur', 'poivron', 'champignon', 'courgette', 'poireau'],
  viande: ['poulet', 'dinde', 'boeuf'],
  fume: ['lardons', 'chorizo'],
  saucisses: ['saucisse', 'knacki'],
  fromage: ['emmental', 'mozza', 'parmesan', 'feta'],
  pates: ['pates', 'nouilles'],
  grains: ['riz', 'couscous', 'quinoa'],
};
const FAMILLE = Object.fromEntries(Object.entries(FAMILLES).flatMap(([f, ids]) => ids.map((id) => [id, f])));
// Ingrédients dont on peut se passer : la recette reste faisable sans eux.
const OPTIONNELS = new Set(['oignon', 'ail', 'citron', 'emmental', 'mozza', 'parmesan', 'feta', 'champignon', 'mais', 'tomate', 'herbes', 'pain']);
export const estOptionnel = (id) => OPTIONNELS.has(id);
// Recette écartée si elle repose sur un aliment que tu n'aimes pas et qu'on ne peut pas remplacer.
export const exclue = (state, r) => (state.naimePas || []).some((n) => r.ing.some(([id]) => id === n) && !ING[n]?.base && !OPTIONNELS.has(n) && !FAMILLE[n] && !(SUBS[n] || []).length);
export function analyse(state, r, portions, simStock) {
  const np = state.naimePas || [];
  const q = (id) => np.includes(id) ? 0 : (ING[id]?.base ? ((simStock[id] ?? quantite(state, id)) ? Infinity : 0) : (simStock[id] ?? quantite(state, id)));
  const manque = []; const remplace = []; const sans = []; let couvert = 0; let total = 0;
  for (const { id, g } of besoinsRecette(state, r, portions)) {
    const i = ING[id]; if (!i || id === 'sel') continue;
    if (i.base) { if (!q(id)) manque.push({ id, g, base: true }); continue; }
    total += 1;
    const tol = i.piece && !i.fraction ? 0.75 : 0.8;
    if (q(id) >= g * tol) { couvert += 1; continue; }
    const deja = (x) => r.ing.some(([j]) => j === x) || remplace.some((rp) => rp.par === x);
    let sub = (SUBS[id] || []).find((x) => q(x) >= g * tol && !deja(x));
    if (!sub && FAMILLE[id]) sub = FAMILLES[FAMILLE[id]].filter((x) => x !== id && !deja(x) && q(x) >= g * tol).sort((a, b) => q(b) - q(a))[0];
    if (sub) { remplace.push({ de: id, par: sub, g }); couvert += 1; continue; }
    if (OPTIONNELS.has(id)) { sans.push(id); continue; }
    manque.push({ id, g: Math.max(0, g - q(id)) });
  }
  return { ok: !manque.some((m) => !m.base), manque, remplace, sans, couverture: total ? couvert / total : 1 };
}
function consommer(state, r, portions, sim, remplace = []) {
  for (const { id, g } of besoinsRecette(state, r, portions)) {
    if (ING[id]?.base) continue;
    const rp = remplace.find((x) => x.de === id); const k = rp ? rp.par : id;
    sim[k] = Math.max(0, (sim[k] ?? quantite(state, k)) - g);
  }
}
function urgence(state, r) {
  let u = 0;
  for (const [id] of r.ing) { const j = joursRestants(state, id); if (j !== null) u += j <= 1 ? 3 : j <= 3 ? 2 : j <= 6 ? 0.5 : 0; }
  return u;
}

// ---------- Planning ----------
// plan[date][creneau] = { r, portions, role: 'cuisine'|'restes', src: 'date|creneau', statut, verrou, remplace }
export const slotKey = (d, c) => `${d}|${c}`;
export function slotsEntre(state, de, a) {
  const out = []; for (let d = de; d <= a; d = addDays(d, 1)) for (const c of creneaux(state, d)) out.push([d, c]);
  return out;
}
export function getSlot(state, d, c) { return state.plan[d]?.[c] || null; }
export function setSlot(state, d, c, v) { (state.plan[d] ||= {}); if (v) state.plan[d][c] = v; else { delete state.plan[d][c]; if (!Object.keys(state.plan[d]).length) delete state.plan[d]; } }
function maintenant() { const h = new Date().getHours(); return h; }
// Un créneau est « à venir » s'il n'est pas encore passé.
export function aVenir(d, c) { const t = today(); if (d > t) return true; if (d < t) return false; return c === 'diner' ? maintenant() < 22 : maintenant() < 14; }

export const HORIZON = 14;
// Recalcule : date de courses conseillée, planning des créneaux libres, liste de courses.
export function planifier(state, { refaire = false } = {}) {
  const t = today();
  const fin = addDays(t, HORIZON + 6);
  // nettoie le planning futur non verrouillé si on refait tout
  if (refaire) for (const [d, c] of slotsEntre(state, t, fin)) { const s = getSlot(state, d, c); if (s && !s.verrou && s.statut === 'prevu' && aVenir(d, c)) setSlot(state, d, c, null); }
  // retire les créneaux qui n'existent plus (calendrier changé : école, vacances…)
  for (const [d, cr] of Object.entries(state.plan)) {
    if (d < t) continue;
    const ok = creneaux(state, d);
    for (const [c, s] of Object.entries(cr)) if (!ok.includes(c) && s?.statut === 'prevu') delete cr[c];
    if (!Object.keys(cr).length) delete state.plan[d];
  }
  // retire les restes orphelins
  for (const [d, c] of slotsEntre(state, t, fin)) { const s = getSlot(state, d, c); if (s?.role === 'restes') { const [sd, sc] = s.src.split('|'); const src = getSlot(state, sd, sc); if (!src || src.r !== s.r || src.statut === 'pas-mange') setSlot(state, d, c, null); } }

  const slots = slotsEntre(state, t, fin).filter(([d, c]) => aVenir(d, c));
  const sim = {};
  // Les plats déjà prévus consomment le stock simulé (ceux pas encore cuisinés).
  const dateManuelle = state.courses.date && state.courses.date >= t ? state.courses.date : null;
  let dateCourses = dateManuelle; // sans date choisie : devient la date conseillée dès que le stock ne suffit plus
  let premierManque = null;
  const recents = historiqueRecettes(state, t, 6);
  const aPlanifier = [];
  for (const [d, c] of slots) {
    const s = getSlot(state, d, c);
    if (s && s.role === 'restes' && !getSlot(state, ...s.src.split('|'))) { setSlot(state, d, c, null); aPlanifier.push([d, c]); continue; }
    if (s) {
      if (s.role === 'cuisine' && s.statut === 'prevu' && !s.pret) {
        const r = RECETTE[s.r] || state.recettesPerso.find((x) => x.id === s.r);
        if (r) {
          const avantCourses = !dateCourses || d < dateCourses;
          const a = analyse(state, r, s.portions, sim);
          if (avantCourses && !a.ok && !s.verrou) {
            // plus faisable avec le stock (il a changé) : on le replanifie
            const k = slotKey(d, c);
            for (const [d2, c2] of slotsEntre(state, d, fin)) if (getSlot(state, d2, c2)?.src === k) setSlot(state, d2, c2, null);
            setSlot(state, d, c, null); aPlanifier.push([d, c]); continue;
          }
          if (avantCourses && !a.ok && !premierManque) { premierManque = d; if (!dateManuelle) dateCourses = d; }
          // après les courses, le stock sera renouvelé : seuls les repas d'avant réservent le stock actuel
          if (avantCourses) consommer(state, r, s.portions, sim, a.remplace);
        }
      }
      recents.push(s.r);
      continue;
    }
    aPlanifier.push([d, c]);
  }
  // Remplit les créneaux libres dans l'ordre.
  const toutes = toutesRecettes(state);
  const protRecentes = recents.map((id) => { const r = recette(state, id); return r ? proteine(r) : null; });
  for (let k = 0; k < aPlanifier.length; k++) {
    const [d, c] = aPlanifier[k];
    if (getSlot(state, d, c)) continue;
    let avantCourses = !dateCourses || d < dateCourses;
    if (avantCourses && !dateManuelle && !toutes.some((r) => analyse(state, r, 1, sim).ok)) { premierManque ||= d; dateCourses = d; avantCourses = false; }
    const rapide = !(dow(d) === 0 || dow(d) === 6);
    // nombre de créneaux suivants libres et proches (restes) : jusqu'à 2 de plus (3 fois le même plat au maximum)
    const suivants = [];
    for (let j = k + 1; j < aPlanifier.length && suivants.length < 2; j++) {
      const [d2, c2] = aPlanifier[j];
      if (diffDays(d, d2) > 1 || getSlot(state, d2, c2)) break;
      if (diffDays(d, d2) < 1) continue; // les restes vont au lendemain, pas au repas suivant du même jour
      suivants.push([d2, c2]);
    }
    let best = null;
    for (const r of toutes) {
      if (exclue(state, r)) continue;
      if (rapide && r.prep + r.cuisson > 25) continue;
      // par défaut : un plat cuisiné pour 2 repas (le 2e en restes ou en gamelle), si le plat se garde
      let portions = suivants.length && r.garde >= 2 && (state.reglages.maxRepetition || 3) >= 2 ? 2 : 1;
      if (portions > 1 && estGamelle(state, suivants[0][0], suivants[0][1]) && !r.gamelle) portions = 1;
      const a = analyse(state, r, portions, sim);
      if (avantCourses && !a.ok) continue;
      let score = a.couverture * 4 + urgence(state, r) * 2 - a.remplace.length * 0.5 - a.sans.length * 0.4 - a.manque.length * 0.6;
      const vu = recents.lastIndexOf(r.id); if (vu >= 0) score -= 6 - Math.min(5, (recents.length - vu) * 0.5);
      const pr = proteine(r); if (pr) score -= 1.6 * protRecentes.slice(-4).filter((x) => x === pr).length;
      if (state.favoris.includes(r.id)) score += 1;
      // budget : on évite les produits chers qu'il faudrait acheter
      score -= 2.5 * r.ing.filter(([id]) => ING[id]?.cher && (sim[id] ?? quantite(state, id)) <= 0).length;
      score += hash(d + c + r.id) * 1.5; // variété
      if (!best || score > best.score) best = { r, score, portions, a };
    }
    if (!best) {
      if (avantCourses && !premierManque) premierManque = d;
      if (avantCourses && !dateManuelle) { dateCourses = d; k--; } // les courses permettront ce repas : on réessaie
      continue;
    }
    setSlot(state, d, c, { r: best.r.id, portions: best.portions, role: 'cuisine', statut: 'prevu', remplace: best.a.remplace.length ? best.a.remplace : undefined });
    if (best.portions > 1 && suivants[0]) setSlot(state, suivants[0][0], suivants[0][1], { r: best.r.id, portions: 1, role: 'restes', src: slotKey(d, c), statut: 'prevu' });
    consommer(state, best.r, best.portions, sim, best.a.remplace);
    recents.push(best.r.id, best.r.id); protRecentes.push(proteine(best.r));
  }
  // Date de courses conseillée
  state.courses.conseil = premierManque ? (premierManque <= t ? t : premierManque) : null;
  state.courses.couvertJusqua = premierManque ? addDays(premierManque, -1) : fin;
  calculerListe(state);
}
const PROTEINES = ['poulet', 'dinde', 'boeuf', 'lardons', 'jambon', 'chorizo', 'saumon', 'oeuf', 'pchiches', 'hrouges', 'lentilles'];
export function proteine(r) { let best = null; for (const [id, g] of r.ing) if (PROTEINES.includes(id) && (!best || g > best[1])) best = [id, g]; return best ? best[0] : null; }
function hash(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return ((h >>> 0) % 1000) / 1000; }
export function toutesRecettes(state) { return [...RECETTES, ...state.recettesPerso]; }
export function recette(state, id) { return RECETTE[id] || state.recettesPerso.find((r) => r.id === id); }
function historiqueRecettes(state, t, n) {
  const out = []; for (let d = addDays(t, -n); d < t; d = addDays(d, 1)) for (const c of ['dejeuner', 'diner']) { const s = getSlot(state, d, c); if (s) out.push(s.r); }
  return out;
}

// ---------- Liste de courses ----------
// Besoins des repas prévus à partir de la date des courses, moins ce qui restera en stock.
export function calculerListe(state) {
  const t = today();
  const date = state.courses.date && state.courses.date >= t ? state.courses.date : (state.courses.conseil || t);
  const fin = addDays(date, HORIZON - 1);
  const sim = {}; const besoin = {};
  for (const [d, c] of slotsEntre(state, t, fin)) {
    const s = getSlot(state, d, c);
    if (!s || s.role !== 'cuisine' || s.statut !== 'prevu' || s.pret || !aVenir(d, c)) continue;
    const r = recette(state, s.r); if (!r) continue;
    if (d < date) { const a = analyse(state, r, s.portions, sim); consommer(state, r, s.portions, sim, a.remplace); continue; }
    const a = analyse(state, r, s.portions, sim);
    for (const { id, g } of besoinsRecette(state, r, s.portions)) {
      const rp = a.remplace.find((x) => x.de === id); let k = rp ? rp.par : id;
      if ((state.naimePas || []).includes(k) && FAMILLE[k]) k = FAMILLES[FAMILLE[k]].find((x) => !state.naimePas.includes(x)) || k;
      besoin[k] = (besoin[k] || 0) + g;
    }
  }
  const auto = [];
  for (const [id, g] of Object.entries(besoin)) {
    const i = ING[id]; if (!i || id === 'sel') continue;
    if (i.base) { if (!quantite(state, id)) auto.push({ k: id, id, n: 1, txt: i.nom }); continue; }
    const dispo = sim[id] ?? quantite(state, id);
    const manque = g - dispo;
    if (manque <= (i.pack.q * 0.08)) continue;
    const n = Math.max(1, Math.ceil(manque / i.pack.q - 0.15));
    auto.push({ k: id, id, n, txt: i.nom, besoin: Math.round(manque) });
  }
  const anciens = Object.fromEntries((state.courses.liste || []).map((x) => [x.k, x]));
  const manuels = (state.courses.liste || []).filter((x) => x.manuel);
  state.courses.liste = [
    ...auto.map((x) => ({ ...x, coche: anciens[x.k]?.coche || false, indispo: anciens[x.k]?.indispo || false, n: anciens[x.k]?.nModifie ? anciens[x.k].n : x.n, nModifie: anciens[x.k]?.nModifie, retire: anciens[x.k]?.retire })),
    ...manuels,
  ];
}
export function rayonItem(x) { return x.id ? ING[x.id].rayon : (x.rayon || 'autres'); }
export function libelleItem(x) {
  if (!x.id) return x.txt;
  const i = ING[x.id]; if (i.base) return i.nom;
  return `${i.nom} : ${x.n} × ${i.pack.label}`;
}

// ---------- Valider un repas ----------
export function cuisiner(state, d, c, { portions, ajouts = [], retraits = [] } = {}) {
  const s = getSlot(state, d, c); const r = recette(state, s.r);
  const p = portions || s.portions;
  for (const { id, g } of besoinsRecette(state, r, p)) {
    if (retraits.includes(id)) continue;
    const rp = (s.remplace || []).find((x) => x.de === id);
    const k = rp ? rp.par : (quantite(state, id) > 0 || !(SUBS[id] || []).some((x) => quantite(state, x) > 0) ? id : SUBS[id].find((x) => quantite(state, x) > 0));
    retirerStock(state, k, g);
  }
  for (const a of ajouts) retirerStock(state, a.id, a.g);
  s.statut = 'mange'; s.fait = today();
  state.historique.unshift({ date: d, c, r: s.r, statut: 'cuisine', ajouts: ajouts.map((a) => a.id), retraits });
}
export function nbRestes(state, d, c) {
  const k = slotKey(d, c); let n = 0;
  for (const [, cr] of Object.entries(state.plan)) for (const s of Object.values(cr)) if (s.src === k) n++;
  return n;
}

// ---------- Noms et étapes adaptés aux remplacements ----------
// Mots utilisés dans les noms/étapes de recettes pour chaque aliment, et mot à écrire quand il en remplace un autre.
const TERMES = {
  poulet: [['blancs de poulet', 'poulet'], 'poulet'], dinde: [['escalopes de dinde', 'dinde'], 'dinde'],
  boeuf: [['steaks hachés', 'steak haché', 'viande hachée', 'bœuf', 'boeuf'], 'steak haché'],
  lardons: [['lardons'], 'lardons'], chorizo: [['chorizo'], 'chorizo'], jambon: [['jambon'], 'jambon'],
  saucisse: [['saucisses', 'saucisse'], 'saucisses'], knacki: [['saucisses', 'saucisse', 'knacki'], 'saucisses'],
  brocoli: [['brocoli'], 'brocoli'], epinards: [['épinards'], 'épinards'], haricots: [['haricots verts'], 'haricots verts'],
  petitspois: [['petits pois'], 'petits pois'], melange: [['poêlée de légumes', 'légumes'], 'légumes'], choufleur: [['chou-fleur'], 'chou-fleur'],
  poivron: [['poivrons', 'poivron'], 'poivron'], champignon: [['champignons'], 'champignons'], courgette: [['courgettes', 'courgette'], 'courgette'],
  poireau: [['poireaux'], 'poireaux'], pates: [['pâtes'], 'pâtes'], nouilles: [['nouilles'], 'nouilles'], riz: [['riz'], 'riz'],
  couscous: [['semoule'], 'semoule'], quinoa: [['quinoa'], 'quinoa'],
  emmental: [['emmental'], 'emmental'], mozza: [['mozzarella'], 'mozzarella'], parmesan: [['parmesan'], 'parmesan'], feta: [['feta'], 'feta'],
  creme: [['crème'], 'crème'], coco: [['lait de coco', 'coco'], 'crème'], pchiches: [['pois chiches'], 'pois chiches'], hrouges: [['haricots rouges'], 'haricots rouges'],
  tomconc: [['tomates concassées'], 'tomates concassées'], passata: [['coulis de tomate'], 'coulis de tomate'],
  mais: [['maïs'], 'maïs'], tomate: [['tomates', 'tomate'], 'tomate'], oignon: [['oignons', 'oignon'], 'oignon'], citron: [['citron'], 'citron'],
  pain: [['baguette'], 'pain'], painmie: [['pain de mie'], 'pain de mie'], skyr: [['skyr'], 'skyr'], yaourt: [['yaourt'], 'yaourt'],
};
const echapRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// genre/nombre des mots de remplacement, pour accorder « au / à la / aux »
const ACCORD = { 'steak haché': 'm', poulet: 'm', dinde: 'f', lardons: 'p', chorizo: 'm', jambon: 'm', saucisses: 'p', brocoli: 'm', 'épinards': 'p', 'haricots verts': 'p', 'petits pois': 'p', 'légumes': 'p', 'chou-fleur': 'm', poivron: 'm', champignons: 'p', courgette: 'f', poireaux: 'p', 'pâtes': 'p', nouilles: 'p', riz: 'm', semoule: 'f', quinoa: 'm', emmental: 'm', mozzarella: 'f', parmesan: 'm', feta: 'f', 'crème': 'f', 'pois chiches': 'p', 'haricots rouges': 'p', 'tomates concassées': 'p', 'coulis de tomate': 'm', pain: 'm', 'pain de mie': 'm', skyr: 'm', yaourt: 'm' };
function accorder(txt, mot) {
  const g = ACCORD[mot]; if (!g) return txt;
  const art = g === 'p' ? 'aux' : g === 'f' ? 'à la' : 'au';
  return txt.replace(new RegExp(`(^|[^\\p{L}])(aux|au|à la) (${echapRe(mot)})(?![\\p{L}])`, 'giu'), (m, a, _x, w) => `${a}${art} ${w}`);
}
export function adapterTexte(txt, remplace) {
  if (!txt || !remplace || !remplace.length) return txt;
  let out = txt;
  for (const { de, par } of remplace) {
    const a = TERMES[de]; const b = TERMES[par]; if (!a || !b) continue;
    for (const mot of a[0]) {
      const re = new RegExp(`(^|[^\\p{L}])(${echapRe(mot)})(?![\\p{L}])`, 'giu');
      if (re.test(out)) {
        out = out.replace(re, (m, avant, trouve) => avant + (trouve[0] === trouve[0].toUpperCase() ? b[1][0].toUpperCase() + b[1].slice(1) : b[1]));
        out = accorder(out, b[1]);
        break;
      }
    }
  }
  // évite « saucisses et saucisses » si deux remplacements tombent sur le même mot
  return out.replace(/(\p{L}[\p{L} ]*?) et \1\b/giu, '$1');
}
// Nom du plat avec les remplacements, sans les ingrédients facultatifs absents ou non aimés.
export function nomAdapte(state, r, remplace) {
  let nom = adapterTexte(r.nom, remplace);
  const np = state.naimePas || [];
  for (const [id] of r.ing) {
    if (!OPTIONNELS.has(id) || !TERMES[id]) continue;
    if (!np.includes(id) && quantite(state, id) > 0) continue;
    for (const mot of TERMES[id][0]) {
      const m = echapRe(mot);
      const avant = nom;
      nom = nom.replace(new RegExp(`(,| et| aux?| à la| à l'| au| de la| de)\\s+${m}(?![\\p{L}])`, 'iu'), '');
      if (nom !== avant) break;
    }
  }
  // « A, B » en fin de nom → « A et B »
  if (nom !== r.nom && / et /.test(r.nom) && !/ et /.test(nom) && /, /.test(nom)) nom = nom.replace(/, ([^,]+)$/, ' et $1');
  return nom.trim();
}
