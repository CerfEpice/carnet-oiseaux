// Quand l'entendre en France (repères) : mois de chant (1 à 12) et une phrase
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ALL = range(1, 12);
export const SEASONS = {
  'Erithacus rubecula': [[1, 2, 3, 4, 5, 6, 9, 10, 11, 12], 'Là toute l\'année, chante même en hiver.'],
  'Turdus merula': [range(2, 7), 'Là toute l\'année, chante au printemps.'],
  'Parus major': [range(1, 6), 'Là toute l\'année, chante dès janvier.'],
  'Cyanistes caeruleus': [range(1, 5), 'Là toute l\'année, chante fin d\'hiver.'],
  'Fringilla coelebs': [range(2, 7), 'Surtout du printemps au début d\'été.'],
  'Passer domesticus': [ALL, 'Bavarde toute l\'année.'],
  'Columba palumbus': [range(3, 9), 'Roucoule du printemps à l\'automne.'],
  'Streptopelia decaocto': [range(2, 10), 'Roucoule presque toute l\'année.'],
  'Corvus corone': [ALL, 'Se fait entendre toute l\'année.'],
  'Pica pica': [ALL, 'Jacasse toute l\'année.'],
  'Garrulus glandarius': [ALL, 'Crie toute l\'année, surtout à l\'automne.'],
  'Sturnus vulgaris': [[...range(1, 6), ...range(9, 12)], 'Plus discret en plein été.'],
  'Dendrocopos major': [range(1, 5), 'Tambourine en fin d\'hiver et au printemps.'],
  'Picus viridis': [range(2, 6), 'Son « rire » résonne surtout au printemps.'],
  'Nannus troglodytes': [ALL, 'Chante presque toute l\'année.'],
  'Sylvia atricapilla': [range(3, 7), 'Surtout du printemps au début d\'été.'],
  'Chloris chloris': [range(2, 7), 'Surtout au printemps.'],
  'Carduelis carduelis': [range(3, 8), 'Du printemps à l\'été.'],
  'Phylloscopus collybita': [[...range(3, 7), 9, 10], 'Dès mars, puis un peu à l\'automne.'],
  'Hirundo rustica': [range(4, 9), 'Absente l\'hiver, elle est en Afrique.'],
  'Phoenicurus ochruros': [range(3, 10), 'Surtout de mars à l\'automne.'],
  'Periparus ater': [range(2, 6), 'Chante de la fin d\'hiver au printemps.'],
  'Apus apus': [range(5, 8), 'Là de mai à août seulement.'],
  'Prunella modularis': [range(2, 7), 'Surtout au printemps.'],
  'Turdus philomelos': [range(2, 7), 'Chante de la fin d\'hiver à l\'été.'],
  'Motacilla alba': [ALL, 'Se fait entendre toute l\'année.'],
  'Sitta europaea': [range(1, 5), 'Siffle surtout en fin d\'hiver.'],
  'Luscinia megarhynchos': [range(4, 6), 'Chante d\'avril à juin.'],
  'Buteo buteo': [ALL, 'Miaule toute l\'année, surtout au printemps.'],
  'Anas platyrhynchos': [ALL, 'Cancane toute l\'année.'],
  'Chroicocephalus ridibundus': [ALL, 'Crie toute l\'année.'],
  'Ardea cinerea': [ALL, 'Toute l\'année, mais peu bavard.'],
};
export const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
// Le décor du classeur, mois par mois : couleur de couverture et autocollants
export const DECOR = [
  ['#9db4c9', 'flocon', 'nuage', 'flocon'], ['#d9a3ad', 'coeur', 'flocon', 'coeur'], ['#a9bd7e', 'feuille', 'goutte', 'fleur'],
  ['#9fc3c9', 'goutte', 'fleur', 'nuage'], ['#c6b0d6', 'fleur', 'abeille', 'papillon'], ['#e3bc62', 'soleil', 'coccinelle', 'fleur'],
  ['#8fc0d8', 'soleil', 'poisson', 'papillon'], ['#e2a877', 'soleil', 'abeille', 'pomme'], ['#c99a6b', 'pomme', 'feuille', 'gland'],
  ['#cf8a52', 'champi', 'gland', 'feuille'], ['#a8917c', 'gland', 'nuage', 'champi'], ['#8fae94', 'flocon', 'etoile', 'lune'],
];
