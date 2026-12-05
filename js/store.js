// Données de Mijote : stockées uniquement sur le téléphone (localStorage).
const KEY = 'mijote-v1';

export function defaut() {
  return {
    v: 1,
    profil: { prenom: '', age: null, taille: null, poids: null, activite: 1.55, objectif: 'maintien', semaineDefaut: 'entreprise' },
    calendrier: [],
    stock: {},
    autres: [],
    plan: {},
    courses: { date: null, liste: [], conseil: null, historique: [] },
    historique: [],
    sport: {},
    favoris: [],
    recettesPerso: [],
    photos: {},
    naimePas: [],
    produits: {},
    reglages: { nutri: false, maxRepetition: 3 },
    derniereExport: null,
    installe: null,
  };
}

export function charger() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaut();
    const d = JSON.parse(raw);
    const base = defaut();
    return { ...base, ...d, profil: { ...base.profil, ...d.profil }, courses: { ...base.courses, ...d.courses }, reglages: { ...base.reglages, ...d.reglages } };
  } catch (e) {
    console.error(e);
    return defaut();
  }
}

export function sauver(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

export function exporter(state) {
  return JSON.stringify({ app: 'mijote', exporte: new Date().toISOString(), data: state }, null, 1);
}

export function importer(texte) {
  const j = JSON.parse(texte);
  const d = j && j.app === 'mijote' ? j.data : j;
  if (!d || typeof d !== 'object' || !d.profil || !d.stock) throw new Error('Fichier non reconnu');
  const base = defaut();
  return { ...base, ...d, profil: { ...base.profil, ...d.profil }, courses: { ...base.courses, ...d.courses }, reglages: { ...base.reglages, ...d.reglages } };
}

// Demande au navigateur de ne pas effacer les données (si possible).
export async function persister() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* rien */ }
}
