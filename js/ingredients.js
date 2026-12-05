// Catalogue des ingrédients de Mijote.
// Valeurs nutritionnelles pour 100 g : USDA FoodData Central, base « SR Legacy » (avril 2018),
// identifiant fdc indiqué pour chaque aliment. Ce sont des valeurs de référence génériques :
// les produits réels varient. Glucides = « carbohydrate by difference » (fibres incluses, convention USDA).
// Mesures ménagères (verre, cuillère, pièce) : approximations pratiques, pas des mesures exactes.

export const RAYONS = {
  fl: 'Fruits et légumes',
  viande: 'Viandes et poissons',
  cremerie: 'Produits laitiers et œufs',
  feculents: 'Féculents et céréales',
  conserves: 'Conserves',
  surgeles: 'Surgelés',
  epicerie: 'Épicerie',
  condiments: 'Condiments, sauces et épices',
  autres: 'Autres produits',
};

export const LIEUX = { frigo: 'Frigo', congelo: 'Congélateur', placard: 'Placard' };

// n = [kcal, protéines, lipides, glucides, fibres] pour 100 g
// pack = format habituel en magasin (q en g ou ml ≈ g)
// piece = { g, nom, pl } si l'aliment se compte
// verre = densité en g/ml pour les mesures au verre doseur
// cs = grammes dans une cuillère à soupe
// base = condiment suivi en « j'en ai / je n'en ai pas »
// ouvert = jours de conservation après ouverture (indicatif)
// mots = mots-clés pour reconnaître un produit scanné
export const INGREDIENTS = [
  // Féculents
  { id: 'pates', nom: 'Pâtes', rayon: 'feculents', lieu: 'placard', n: [371, 13.0, 1.5, 74.7, 3.2], fdc: 169736, pack: { q: 500, label: 'paquet de 500 g' }, verre: 0.4, mots: ['pate', 'penne', 'spaghetti', 'fusilli', 'coquillette', 'tagliatelle', 'macaroni', 'farfalle'] },
  { id: 'riz', nom: 'Riz', rayon: 'feculents', lieu: 'placard', n: [365, 7.1, 0.7, 80.0, 1.3], fdc: 168877, pack: { q: 1000, label: 'paquet de 1 kg' }, verre: 0.8, mots: ['riz', 'basmati', 'thai'] },
  { id: 'nouilles', nom: 'Nouilles de riz', rayon: 'feculents', lieu: 'placard', n: [364, 6.0, 0.6, 80.2, 1.6], fdc: 169742, pack: { q: 400, label: 'sachet de 400 g' }, mots: ['nouille', 'vermicelle', 'noodle'], fraction: true },
  { id: 'couscous', nom: 'Semoule (couscous)', rayon: 'feculents', lieu: 'placard', n: [376, 12.8, 0.6, 77.4, 5.0], fdc: 169699, pack: { q: 1000, label: 'paquet de 1 kg' }, verre: 0.7, mots: ['semoule', 'couscous'] },
  { id: 'quinoa', nom: 'Quinoa', rayon: 'feculents', lieu: 'placard', n: [368, 14.1, 6.1, 64.2, 7.0], fdc: 168874, pack: { q: 500, label: 'paquet de 500 g' }, verre: 0.75, mots: ['quinoa'] },
  { id: 'pdt', nom: 'Pommes de terre', rayon: 'fl', lieu: 'placard', n: [77, 2.1, 0.1, 17.5, 2.1], fdc: 170026, pack: { q: 2500, label: 'filet de 2,5 kg' }, piece: { g: 150, nom: 'pomme de terre moyenne', pl: 'pommes de terre moyennes' }, mots: ['pomme de terre', 'pommes de terre', 'patate'] },
  // Valeurs approximatives (flocons de purée nature, ordre de grandeur des étiquettes) : pas d'identifiant FDC vérifié.
  { id: 'puree', nom: 'Purée en flocons (sachets)', rayon: 'feculents', lieu: 'placard', n: [350, 8.0, 0.5, 78.0, 6.5], fdc: null, pack: { q: 500, label: 'boîte de 4 sachets' }, piece: { g: 125, nom: 'sachet', pl: 'sachets' }, fraction: true, verre: 0.2, mots: ['puree', 'flocons de puree', 'puree de pomme de terre', 'puree de pommes de terre', 'mousline'] },
  { id: 'lentilles', nom: 'Lentilles corail', rayon: 'feculents', lieu: 'placard', n: [358, 23.9, 2.2, 63.1, 10.8], fdc: 174284, pack: { q: 500, label: 'paquet de 500 g' }, verre: 0.8, mots: ['lentille'] },
  { id: 'pain', nom: 'Baguette', rayon: 'feculents', lieu: 'placard', n: [272, 10.8, 2.4, 51.9, 2.2], fdc: 172675, pack: { q: 250, label: 'baguette' }, piece: { g: 30, nom: 'morceau de baguette (un doigt de long ≈ 6 cm)', pl: 'morceaux de baguette (≈ 6 cm chacun)' }, ouvert: 2, mots: ['baguette', 'pain'] },
  { id: 'painmie', nom: 'Pain de mie', rayon: 'feculents', lieu: 'placard', n: [266, 8.9, 3.3, 49.4, 2.7], fdc: 174924, pack: { q: 500, label: 'paquet de 500 g' }, piece: { g: 25, nom: 'tranche', pl: 'tranches' }, ouvert: 7, mots: ['pain de mie', 'mie'] },
  { id: 'tortilla', nom: 'Tortillas de blé', rayon: 'feculents', lieu: 'placard', n: [297, 8.0, 7.6, 49.3, 2.4], fdc: 167535, pack: { q: 320, label: 'paquet de 8' }, piece: { g: 40, nom: 'tortilla', pl: 'tortillas' }, ouvert: 5, mots: ['tortilla', 'wrap', 'fajita'] },
  { id: 'avoine', nom: "Flocons d'avoine", rayon: 'feculents', lieu: 'placard', n: [389, 16.9, 6.9, 66.3, 10.6], fdc: 169705, pack: { q: 500, label: 'paquet de 500 g' }, verre: 0.35, mots: ['avoine', 'flocon'] },

  // Légumes et fruits
  { id: 'brocoli', nom: 'Brocoli surgelé', rayon: 'surgeles', lieu: 'congelo', n: [26, 2.8, 0.3, 4.8, 3.0], fdc: 169968, pack: { q: 1000, label: 'sachet de 1 kg' }, fraction: true, mots: ['brocoli'] },
  { id: 'haricots', nom: 'Haricots verts surgelés', rayon: 'surgeles', lieu: 'congelo', n: [33, 1.8, 0.2, 7.5, 2.6], fdc: 169962, pack: { q: 1000, label: 'sachet de 1 kg' }, fraction: true, mots: ['haricot vert', 'haricots verts'] },
  { id: 'epinards', nom: 'Épinards surgelés', rayon: 'surgeles', lieu: 'congelo', n: [29, 3.6, 0.6, 4.2, 2.9], fdc: 169287, pack: { q: 1000, label: 'sachet de 1 kg (galets)' }, piece: { g: 25, nom: 'galet', pl: 'galets' }, mots: ['epinard'] },
  { id: 'melange', nom: 'Poêlée de légumes surgelée', rayon: 'surgeles', lieu: 'congelo', n: [72, 3.3, 0.5, 13.5, 4.0], fdc: 170471, pack: { q: 1000, label: 'sachet de 1 kg' }, fraction: true, mots: ['poelee', 'legumes', 'jardiniere', 'wok', 'macedoine'] },
  { id: 'petitspois', nom: 'Petits pois surgelés', rayon: 'surgeles', lieu: 'congelo', n: [77, 5.2, 0.4, 13.6, 4.5], fdc: 170016, pack: { q: 1000, label: 'sachet de 1 kg' }, fraction: true, mots: ['petits pois', 'petit pois'] },
  { id: 'choufleur', nom: 'Chou-fleur surgelé', rayon: 'surgeles', lieu: 'congelo', n: [24, 2.0, 0.3, 4.7, 2.3], fdc: 170398, pack: { q: 1000, label: 'sachet de 1 kg' }, fraction: true, mots: ['chou-fleur', 'chou fleur'] },
  { id: 'poivron', nom: 'Poivron', rayon: 'fl', lieu: 'frigo', n: [26, 1.0, 0.3, 6.0, 2.1], fdc: 170108, pack: { q: 450, label: 'lot de 3' }, piece: { g: 150, nom: 'poivron', pl: 'poivrons' }, dlc: 7, mots: ['poivron'] },
  { id: 'champignon', nom: 'Champignons de Paris', rayon: 'fl', lieu: 'frigo', n: [22, 3.1, 0.3, 3.3, 1.0], fdc: 169251, pack: { q: 250, label: 'barquette de 250 g' }, fraction: true, dlc: 4, mots: ['champignon'] },
  { id: 'oignon', nom: 'Oignon', rayon: 'fl', lieu: 'placard', n: [40, 1.1, 0.1, 9.3, 1.7], fdc: 170000, pack: { q: 1000, label: 'filet de 1 kg' }, piece: { g: 100, nom: 'oignon moyen', pl: 'oignons moyens' }, mots: ['oignon'] },
  { id: 'ail', nom: 'Ail', rayon: 'fl', lieu: 'placard', n: [149, 6.4, 0.5, 33.1, 2.1], fdc: 169230, pack: { q: 50, label: 'tête' }, piece: { g: 5, nom: 'gousse', pl: 'gousses' }, mots: ['ail'] },
  { id: 'carotte', nom: 'Carottes', rayon: 'fl', lieu: 'frigo', n: [41, 0.9, 0.2, 9.6, 2.8], fdc: 170393, pack: { q: 1000, label: 'sachet de 1 kg' }, piece: { g: 80, nom: 'carotte', pl: 'carottes' }, dlc: 14, mots: ['carotte'] },
  { id: 'courgette', nom: 'Courgette', rayon: 'fl', lieu: 'frigo', n: [17, 1.2, 0.3, 3.1, 1.0], fdc: 169291, pack: { q: 250, label: 'pièce' }, piece: { g: 250, nom: 'courgette', pl: 'courgettes' }, dlc: 6, mots: ['courgette'] },
  { id: 'tomate', nom: 'Tomates', rayon: 'fl', lieu: 'placard', n: [18, 0.9, 0.2, 3.9, 1.2], fdc: 170457, pack: { q: 500, label: 'barquette de 500 g' }, piece: { g: 100, nom: 'tomate', pl: 'tomates' }, dlc: 6, mots: ['tomate'] },
  { id: 'poireau', nom: 'Poireaux', rayon: 'fl', lieu: 'frigo', n: [61, 1.5, 0.3, 14.2, 1.8], fdc: 169246, pack: { q: 450, label: 'botte de 3' }, piece: { g: 150, nom: 'poireau', pl: 'poireaux' }, dlc: 7, mots: ['poireau'] },
  { id: 'banane', nom: 'Bananes', rayon: 'fl', lieu: 'placard', n: [89, 1.1, 0.3, 22.8, 2.6], fdc: 173944, pack: { q: 720, label: 'régime de 6' }, piece: { g: 120, nom: 'banane', pl: 'bananes' }, dlc: 5, mots: ['banane'] },
  { id: 'pomme', nom: 'Pommes', rayon: 'fl', lieu: 'placard', n: [52, 0.3, 0.2, 13.8, 2.4], fdc: 171688, pack: { q: 1000, label: 'sachet de 1 kg' }, piece: { g: 150, nom: 'pomme', pl: 'pommes' }, dlc: 14, mots: ['pomme'] },
  { id: 'citron', nom: 'Citron', rayon: 'fl', lieu: 'frigo', n: [22, 0.4, 0.2, 6.9, 0.3], fdc: 167747, pack: { q: 35, label: 'citron' }, piece: { g: 35, nom: 'citron (pressé)', pl: 'citrons (pressés)' }, cs: 15, dlc: 14, mots: ['citron'] },

  // Conserves
  { id: 'compote', nom: 'Compotes', rayon: 'conserves', lieu: 'placard', n: [42, 0.2, 0.1, 11.3, 1.1], fdc: 171695, pack: { q: 360, label: 'lot de 4 gourdes' }, piece: { g: 90, nom: 'gourde', pl: 'gourdes' }, mots: ['compote', 'pomme'] },
  { id: 'soupe', nom: 'Soupe toute prête (pot ou brique)', rayon: 'conserves', lieu: 'frigo', n: [39, 1.1, 0.4, 7.9, 1.1], fdc: 171559, pack: { q: 1000, label: 'brique de 1 L ou 2 pots' }, piece: { g: 500, nom: 'pot de 50 cl', pl: 'pots de 50 cl' }, dlc: 10, ouvert: 3, mots: ['soupe', 'veloute', 'veloute de', 'soupe de', 'potage', 'gaspacho'] },
  { id: 'nuggets', nom: 'Nuggets de poulet surgelés', rayon: 'surgeles', lieu: 'congelo', n: [261, 14.4, 15.4, 16.2, 0.7], fdc: 172112, pack: { q: 400, label: 'sachet de 400 g' }, piece: { g: 20, nom: 'nugget', pl: 'nuggets' }, fraction: true, mots: ['nugget'] },
  { id: 'tomconc', nom: 'Tomates concassées', rayon: 'conserves', lieu: 'placard', n: [16, 0.8, 0.3, 3.5, 1.9], fdc: 170051, pack: { q: 400, label: 'boîte de 400 g' }, fraction: true, ouvert: 3, mots: ['concassee', 'tomates pelees', 'tomate concassee', 'pulpe'] },
  { id: 'passata', nom: 'Coulis de tomate', rayon: 'conserves', lieu: 'placard', n: [24, 1.2, 0.3, 5.3, 1.5], fdc: 170054, pack: { q: 500, label: 'brique de 500 g' }, verre: 1.0, ouvert: 4, mots: ['coulis', 'passata', 'sauce tomate'] },
  { id: 'pchiches', nom: 'Pois chiches (boîte)', rayon: 'conserves', lieu: 'placard', n: [139, 7.1, 2.8, 22.5, 6.4], fdc: 173800, pack: { q: 265, label: 'boîte de 400 g (265 g égouttés)' }, fraction: true, ouvert: 3, mots: ['pois chiche'] },
  { id: 'hrouges', nom: 'Haricots rouges (boîte)', rayon: 'conserves', lieu: 'placard', n: [124, 8.0, 1.1, 21.5, 5.5], fdc: 174285, pack: { q: 250, label: 'boîte de 400 g (250 g égouttés)' }, fraction: true, ouvert: 3, mots: ['haricot rouge', 'haricots rouges', 'red kidney'] },
  { id: 'mais', nom: 'Maïs (boîte)', rayon: 'conserves', lieu: 'placard', n: [67, 2.3, 1.2, 14.3, 2.0], fdc: 169214, pack: { q: 285, label: 'boîte de 285 g' }, cs: 15, ouvert: 3, mots: ['mais'] },
  { id: 'coco', nom: 'Lait de coco', rayon: 'conserves', lieu: 'placard', n: [197, 2.0, 21.3, 2.8, 0], fdc: 170173, pack: { q: 400, label: 'boîte de 40 cl' }, verre: 1.0, ouvert: 3, mots: ['lait de coco', 'coco'] },

  // Viandes et poissons
  { id: 'poulet', nom: 'Blancs de poulet', rayon: 'viande', lieu: 'frigo', n: [120, 22.5, 2.6, 0, 0], fdc: 171077, pack: { q: 520, label: 'barquette de 4 filets' }, piece: { g: 130, nom: 'filet', pl: 'filets' }, dlc: 4, mots: ['poulet', 'filet de poulet', 'aiguillette'] },
  { id: 'dinde', nom: 'Escalopes de dinde', rayon: 'viande', lieu: 'frigo', n: [114, 23.7, 1.5, 0.1, 0], fdc: 171098, pack: { q: 480, label: 'barquette de 4' }, piece: { g: 120, nom: 'escalope', pl: 'escalopes' }, dlc: 4, mots: ['dinde', 'escalope'] },
  { id: 'boeuf', nom: 'Steaks hachés 5 %', rayon: 'viande', lieu: 'congelo', n: [137, 21.4, 5.0, 0, 0], fdc: 171790, pack: { q: 1000, label: 'boîte de 10 surgelés' }, piece: { g: 100, nom: 'steak haché', pl: 'steaks hachés' }, mots: ['steak hache', 'hache', 'boeuf'] },
  { id: 'lardons', nom: 'Lardons fumés', rayon: 'viande', lieu: 'frigo', n: [393, 13.7, 37.1, 0, 0], fdc: 168277, pack: { q: 200, label: 'lot de 2 barquettes' }, piece: { g: 100, nom: 'barquette', pl: 'barquettes' }, dlc: 21, ouvert: 3, mots: ['lardon'] },
  { id: 'jambon', nom: 'Jambon blanc', rayon: 'viande', lieu: 'frigo', n: [164, 16.6, 8.8, 3.6, 1.3], fdc: 173864, pack: { q: 160, label: 'paquet de 4 tranches' }, piece: { g: 40, nom: 'tranche', pl: 'tranches' }, dlc: 10, ouvert: 3, mots: ['jambon'] },
  { id: 'saucisse', nom: 'Saucisses (Toulouse, chipolatas…)', rayon: 'viande', lieu: 'frigo', n: [290, 13.9, 24.3, 3.0, 0], fdc: 171631, pack: { q: 500, label: 'barquette de 5' }, piece: { g: 100, nom: 'saucisse', pl: 'saucisses' }, dlc: 7, ouvert: 2, mots: ['saucisse', 'chipolata', 'toulouse', 'merguez'] },
  { id: 'knacki', nom: 'Saucisses de Strasbourg (knacki)', rayon: 'viande', lieu: 'frigo', n: [269, 12.8, 23.7, 0.3, 0.1], fdc: 172964, pack: { q: 350, label: 'paquet de 10' }, piece: { g: 35, nom: 'saucisse', pl: 'saucisses' }, dlc: 21, ouvert: 4, mots: ['knack', 'strasbourg', 'francfort', 'saucisses fumees'] },
  { id: 'chorizo', nom: 'Chorizo', rayon: 'viande', lieu: 'frigo', n: [296, 13.6, 25.1, 3.8, 0], fdc: 173859, pack: { q: 100, label: 'paquet de 100 g' }, piece: { g: 5, nom: 'tranche', pl: 'tranches' }, dlc: 30, ouvert: 7, mots: ['chorizo'] },
  { id: 'saumon', nom: 'Pavés de saumon', cher: true, rayon: 'viande', lieu: 'congelo', n: [208, 20.4, 13.4, 0, 0], fdc: 175167, pack: { q: 250, label: 'lot de 2 pavés' }, piece: { g: 125, nom: 'pavé', pl: 'pavés' }, mots: ['saumon'] },

  // Produits laitiers et œufs
  { id: 'oeuf', nom: 'Œufs', rayon: 'cremerie', lieu: 'frigo', n: [143, 12.6, 9.5, 0.7, 0], fdc: 171287, pack: { q: 330, label: 'boîte de 6' }, piece: { g: 55, nom: 'œuf', pl: 'œufs' }, dlc: 21, mots: ['oeuf'] },
  { id: 'creme', nom: 'Crème liquide légère', rayon: 'cremerie', lieu: 'frigo', n: [195, 3.0, 19.1, 3.7, 0], fdc: 170857, pack: { q: 200, label: 'brique de 20 cl' }, verre: 1.0, cs: 15, dlc: 30, ouvert: 4, mots: ['creme'] },
  { id: 'lait', nom: 'Lait demi-écrémé', rayon: 'cremerie', lieu: 'placard', n: [50, 3.3, 2.0, 4.8, 0], fdc: 171267, pack: { q: 1000, label: 'bouteille de 1 L' }, verre: 1.0, ouvert: 4, mots: ['lait'] },
  // Valeurs approximatives d'étiquette (boisson à l'avoine) : pas d'identifiant FDC vérifié.
  { id: 'laitveg', nom: "Lait végétal (avoine, soja…)", rayon: 'cremerie', lieu: 'placard', n: [45, 0.5, 1.5, 7.0, 0.8], fdc: null, pack: { q: 1000, label: 'brique de 1 L' }, verre: 1.0, ouvert: 5, mots: ["lait d'avoine", 'lait d’avoine', 'lait davoine', 'boisson avoine', 'lait vegetal', 'lait de soja', "lait d'amande", 'lait d’amande'] },
  { id: 'emmental', nom: 'Emmental râpé', rayon: 'cremerie', lieu: 'frigo', n: [393, 27.0, 31.0, 1.4, 0], fdc: 171251, pack: { q: 200, label: 'sachet de 200 g' }, poignee: 20, dlc: 30, ouvert: 7, mots: ['emmental', 'rape', 'gruyere', 'fromage rape'] },
  { id: 'mozza', nom: 'Mozzarella', rayon: 'cremerie', lieu: 'frigo', n: [299, 22.2, 22.1, 2.4, 0], fdc: 170845, pack: { q: 125, label: 'boule de 125 g' }, piece: { g: 125, nom: 'boule', pl: 'boules' }, dlc: 14, ouvert: 2, mots: ['mozzarella'] },
  { id: 'parmesan', nom: 'Parmesan râpé', rayon: 'cremerie', lieu: 'frigo', n: [420, 28.4, 27.8, 13.9, 0], fdc: 171247, pack: { q: 70, label: 'sachet de 70 g' }, cs: 5, dlc: 30, ouvert: 14, mots: ['parmesan', 'parmigiano', 'grana'] },
  { id: 'feta', nom: 'Feta', rayon: 'cremerie', lieu: 'frigo', n: [265, 14.2, 21.5, 3.9, 0], fdc: 173420, pack: { q: 200, label: 'bloc de 200 g' }, fraction: true, dlc: 30, ouvert: 5, mots: ['feta'] },
  { id: 'yaourt', nom: 'Yaourts nature', rayon: 'cremerie', lieu: 'frigo', n: [61, 3.5, 3.3, 4.7, 0], fdc: 171284, pack: { q: 500, label: 'lot de 4 pots' }, piece: { g: 125, nom: 'pot', pl: 'pots' }, cs: 15, dlc: 20, mots: ['yaourt', 'yoghourt'] },
  { id: 'skyr', nom: 'Skyr / fromage blanc 0 %', rayon: 'cremerie', lieu: 'frigo', n: [59, 10.2, 0.4, 3.6, 0], fdc: 170894, pack: { q: 450, label: 'pot de 450 g' }, cs: 15, dlc: 20, ouvert: 5, mots: ['skyr', 'fromage blanc', 'grec'] },
  { id: 'beurre', nom: 'Beurre', rayon: 'cremerie', lieu: 'frigo', n: [717, 0.9, 81.1, 0.1, 0], fdc: 173410, pack: { q: 250, label: 'plaquette de 250 g' }, noisette: 5, dlc: 60, mots: ['beurre'] },

  // Épicerie (suivi en quantité)
  { id: 'pesto', nom: 'Pesto', rayon: 'epicerie', lieu: 'placard', n: [426, 5.0, 42.4, 6.1, 1.7], fdc: 171580, pack: { q: 190, label: 'pot de 190 g' }, cs: 15, ouvert: 10, ouvertLieu: 'frigo', mots: ['pesto'] },
  { id: 'cacahuete', nom: 'Beurre de cacahuète', rayon: 'epicerie', lieu: 'placard', n: [598, 22.2, 51.4, 22.3, 5.0], fdc: 172470, pack: { q: 350, label: 'pot de 350 g' }, cs: 16, mots: ['cacahuete', 'peanut'] },
  { id: 'confiture', nom: 'Confiture', rayon: 'epicerie', lieu: 'placard', n: [278, 0.4, 0.1, 68.9, 1.1], fdc: 169641, pack: { q: 370, label: 'pot de 370 g' }, cs: 20, ouvert: 30, ouvertLieu: 'frigo', mots: ['confiture'] },

  // Condiments de base (j'en ai / je n'en ai pas)
  { id: 'huile', nom: "Huile d'olive", rayon: 'condiments', lieu: 'placard', base: true, n: [884, 0, 100, 0, 0], fdc: 171413, cs: 13, mots: ['huile'] },
  { id: 'huilesesame', nom: 'Huile de sésame', rayon: 'condiments', lieu: 'placard', base: true, n: [884, 0, 100, 0, 0], fdc: 171016, cs: 13, mots: ['sesame'] },
  { id: 'soja', nom: 'Sauce soja', rayon: 'condiments', lieu: 'placard', base: true, n: [53, 8.1, 0.6, 4.9, 0.8], fdc: 174277, cs: 16, mots: ['soja'] },
  { id: 'miel', nom: 'Miel', rayon: 'condiments', lieu: 'placard', base: true, n: [304, 0.3, 0, 82.4, 0.2], fdc: 169640, cs: 21, mots: ['miel'] },
  { id: 'sucre', nom: 'Sucre', rayon: 'condiments', lieu: 'placard', base: true, n: [387, 0, 0, 100, 0], fdc: 169655, cs: 12, mots: ['sucre'] },
  { id: 'farine', nom: 'Farine', rayon: 'condiments', lieu: 'placard', base: true, n: [364, 10.3, 1.0, 76.3, 2.7], fdc: 168936, cs: 8, mots: ['farine'] },
  { id: 'bouillon', nom: 'Bouillon cube', rayon: 'condiments', lieu: 'placard', base: true, n: [267, 16.7, 13.9, 18.0, 0], fdc: 171562, piece: { g: 10, nom: 'cube', pl: 'cubes' }, mots: ['bouillon'] },
  { id: 'concentre', nom: 'Concentré de tomate', rayon: 'condiments', lieu: 'placard', base: true, n: [82, 4.3, 0.5, 18.9, 4.1], fdc: 170459, cs: 16, mots: ['concentre'] },
  { id: 'moutarde', nom: 'Moutarde', rayon: 'condiments', lieu: 'frigo', base: true, n: [60, 3.7, 3.3, 5.8, 4.0], fdc: 172234, cs: 15, mots: ['moutarde'] },
  { id: 'ailpoudre', nom: 'Ail en poudre / ail semoule', rayon: 'condiments', lieu: 'placard', base: true, n: [331, 16.6, 0.7, 72.7, 9.0], fdc: 171325, cc: 3, mots: ['ail semoule', 'ail en poudre', 'ail poudre', 'ail deshydrate'] },
  { id: 'bbq', nom: 'Sauce barbecue', rayon: 'condiments', lieu: 'placard', base: true, n: [172, 0.8, 0.6, 40.8, 0.9], fdc: 174523, cs: 17, mots: ['barbecue', 'bbq'] },
  { id: 'ketchup', nom: 'Ketchup', rayon: 'condiments', lieu: 'placard', base: true, n: [101, 1.0, 0.1, 27.4, 0.3], fdc: 168556, cs: 17, mots: ['ketchup'] },
  { id: 'mayo', nom: 'Mayonnaise', rayon: 'condiments', lieu: 'frigo', base: true, n: [680, 1.0, 74.8, 0.6, 0], fdc: 171009, cs: 14, mots: ['mayo'] },
  { id: 'vinaigre', nom: 'Vinaigre balsamique', rayon: 'condiments', lieu: 'placard', base: true, n: [88, 0.5, 0, 17.0, 0], fdc: 172241, cs: 15, mots: ['vinaigre'] },
  { id: 'curry', nom: 'Curry en poudre', rayon: 'condiments', lieu: 'placard', base: true, n: [325, 14.3, 14.0, 55.8, 53.2], fdc: 170924, cc: 2, mots: ['curry'] },
  { id: 'paprika', nom: 'Paprika', rayon: 'condiments', lieu: 'placard', base: true, n: [282, 14.1, 12.9, 54.0, 34.9], fdc: 171329, cc: 2, mots: ['paprika'] },
  { id: 'cumin', nom: 'Cumin', rayon: 'condiments', lieu: 'placard', base: true, n: [375, 17.8, 22.3, 44.2, 10.5], fdc: 170923, cc: 2, mots: ['cumin'] },
  { id: 'gingembre', nom: 'Gingembre en poudre', rayon: 'condiments', lieu: 'placard', base: true, n: [335, 9.0, 4.2, 71.6, 14.1], fdc: 170926, cc: 2, mots: ['gingembre'] },
  { id: 'herbes', nom: 'Herbes de Provence', rayon: 'condiments', lieu: 'placard', base: true, n: null, cc: 1, mots: ['herbes', 'provence', 'thym', 'origan'] },
  { id: 'poivre', nom: 'Poivre', rayon: 'condiments', lieu: 'placard', base: true, n: [251, 10.4, 3.3, 64.0, 25.3], fdc: 170931, cc: 2, mots: ['poivre'] },
  { id: 'sel', nom: 'Sel', rayon: 'condiments', lieu: 'placard', base: true, n: null, cc: 5, mots: ['sel'] },
];

export const ING = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

// Remplacements possibles quand un ingrédient manque (même rôle dans le plat).
export const SUBS = {
  poulet: ['dinde'], dinde: ['poulet'],
  brocoli: ['haricots', 'choufleur', 'epinards'], haricots: ['brocoli', 'petitspois'], epinards: ['brocoli'],
  choufleur: ['brocoli'], melange: ['petitspois', 'haricots', 'brocoli'], petitspois: ['haricots', 'melange'],
  creme: ['coco'], coco: ['creme'],
  emmental: ['mozza', 'parmesan'], mozza: ['emmental'], parmesan: ['emmental'], feta: ['mozza'],
  riz: ['couscous', 'quinoa'], couscous: ['riz', 'quinoa'], quinoa: ['couscous', 'riz'], nouilles: ['pates', 'riz'],
  pchiches: ['hrouges'], hrouges: ['pchiches'],
  tomconc: ['passata'], passata: ['tomconc'],
  skyr: ['yaourt'], yaourt: ['skyr'],
  pain: ['painmie'], painmie: ['pain'],
  champignon: ['courgette'], courgette: ['champignon', 'poivron'], poivron: ['courgette'],
  lardons: ['chorizo'], jambon: ['dinde'],
  saucisse: ['knacki'], knacki: ['saucisse'], ail: ['ailpoudre'], lait: ['laitveg'], laitveg: ['lait'],
};
