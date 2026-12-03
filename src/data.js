// d/h values are in units of 10^-4, sigma is 1σ

export const OCEAN = 1.5576;

export const SOURCES = [
  {
    id: 'asteroidal',
    label: 'Asteroidal water',
    color: 'var(--c-asteroid)',
    description: 'Water locked in the minerals of carbon-rich asteroids.',
    options: [
      { id: 'ryugu', label: 'Asteroid Ryugu (returned samples)', value: 1.65, sigma: 0.095, shown: '1.65 ± 0.19 (2σ)', kind: 'Lab measurement', ref: 'piani-2023', cite: 'Piani et al., 2023' },
      { id: 'cc', label: 'Carbonaceous chondrite meteorites', value: 1.4, sigma: 0.1, shown: '1.40 ± 0.10', kind: 'Lab measurements', ref: 'hartogh-2011', cite: 'Hartogh et al., 2011' },
    ],
  },
  {
    id: 'cometary',
    label: 'Cometary water',
    color: 'var(--c-comet)',
    description: 'Ice from comets. Comets don’t agree with each other, so pick which one to use.',
    options: [
      { id: '67p', label: 'Comet 67P', value: 5.3, sigma: 0.7, shown: '5.30 ± 0.70', kind: 'Rosetta spacecraft', ref: 'altwegg-2015', cite: 'Altwegg et al., 2015' },
      { id: 'hartley2', label: 'Comet 103P/Hartley 2', value: 1.61, sigma: 0.24, shown: '1.61 ± 0.24', kind: 'Herschel telescope', ref: 'hartogh-2011', cite: 'Hartogh et al., 2011' },
      { id: 'oort', label: 'Long-period comets (average)', value: 2.96, sigma: 0.25, shown: '2.96 ± 0.25', kind: 'Telescopes', ref: 'hartogh-2011', cite: 'Hartogh et al., 2011' },
      { id: 'wirtanen', label: 'Comet 46P/Wirtanen', value: 1.61, sigma: 0.65, shown: '1.61 ± 0.65', kind: 'SOFIA telescope', ref: 'lis-2019', cite: 'Lis et al., 2019' },
    ],
  },
  {
    id: 'inherited',
    label: 'Inherited hydrogen',
    color: 'var(--c-primordial)',
    description: 'Hydrogen already inside the rocks Earth was built from (enstatite chondrite meteorites).',
    options: [
      { id: 'ec-low', label: 'Enstatite chondrites (less heated)', value: 1.397, sigma: 0.005, shown: '1.397 ± 0.005', kind: 'Lab measurement', ref: 'piani-2020', cite: 'Piani et al., 2020' },
      { id: 'ec-high', label: 'Enstatite chondrites (more heated)', value: 1.36, sigma: 0.023, shown: '1.360 ± 0.023', kind: 'Lab measurement', ref: 'piani-2020', cite: 'Piani et al., 2020' },
    ],
  },
  {
    id: 'nebular',
    label: 'Solar nebula hydrogen',
    color: 'var(--c-nebula)',
    description: 'Gas from around the young Sun that dissolved into Earth’s molten surface.',
    options: [
      { id: 'nebula', label: 'Solar nebula gas', value: 0.21, sigma: 0, shown: '0.21', kind: 'Reference value', ref: 'lis-2019', cite: 'Lis et al., 2019' },
    ],
  },
];

export const PRESETS = [
  {
    label: 'Mostly asteroidal',
    note: 'Mostly asteroids, plus up to 10% comets (<a class="cite" href="#ref-morbidelli-2000">Morbidelli et al., 2000</a>).',
    shares: { asteroidal: 90, cometary: 10, inherited: 0, nebular: 0 },
    options: { asteroidal: 'ryugu', cometary: 'hartley2', inherited: 'ec-low', nebular: 'nebula' },
  },
  {
    label: 'Inherited + late comets',
    note: 'Mostly hydrogen Earth started with, plus a little deuterium-rich comet water.',
    shares: { asteroidal: 0, cometary: 5, inherited: 95, nebular: 0 },
    options: { asteroidal: 'ryugu', cometary: '67p', inherited: 'ec-low', nebular: 'nebula' },
  },
  {
    label: 'Chondritic + nebular',
    note: 'Asteroid-type water plus a few percent of nebular gas, similar to <a class="cite" href="#ref-wu-2018">Wu et al. (2018)</a>.',
    shares: { asteroidal: 97, cometary: 0, inherited: 0, nebular: 3 },
    options: { asteroidal: 'ryugu', cometary: 'hartley2', inherited: 'ec-low', nebular: 'nebula' },
  },
];

// rough orbits: a in au, e = eccentricity
export const COMETS = [
  {
    id: 'hartley2',
    name: '103P/Hartley 2',
    short: '103P/Hartley 2',
    value: 1.61,
    sigma: 0.24,
    measuredBy: 'Herschel space telescope (2010)',
    why: 'The first comet found with ocean-like water, so comets could have helped.',
    ref: 'hartogh-2011',
    cite: 'Hartogh et al., 2011',
    orbit: { a: 3.5, e: 0.69, phase: 0.6 },
  },
  {
    id: '67p',
    name: '67P/Churyumov–Gerasimenko',
    short: '67P/C–G',
    value: 5.3,
    sigma: 0.7,
    measuredBy: 'Rosetta spacecraft, up close (2014)',
    why: 'Measured at about three times the ocean value, so not all comets match.',
    ref: 'altwegg-2015',
    cite: 'Altwegg et al., 2015',
    orbit: { a: 3.46, e: 0.64, phase: 3.4 },
  },
  {
    id: 'wirtanen',
    name: '46P/Wirtanen',
    short: '46P/Wirtanen',
    value: 1.61,
    sigma: 0.65,
    measuredBy: 'SOFIA airborne telescope',
    why: 'Another ocean-like comet. Very active comets seem to have Earth-like water.',
    ref: 'lis-2019',
    cite: 'Lis et al., 2019',
    orbit: { a: 3.09, e: 0.66, phase: 5.1 },
  },
];

export const PHASES = [
  { end: 0.08, title: 'Before migration', text: 'Jupiter forms early, around 3.5 AU. Dry rocky bodies fill the inner disk and icy, water-rich bodies sit farther out (<a class="cite" href="#ref-walsh-2011">Walsh et al., 2011</a>).' },
  { end: 0.42, title: 'Moving in', text: 'Gas in the disk drags Jupiter toward the Sun. On the way in it pushes the rocky disk inward and flings some bodies outward.' },
  { end: 0.52, title: 'The tack', text: 'Saturn catches up and locks into a 2:3 resonance with Jupiter (2 Saturn orbits for every 3 Jupiter orbits). Together they turn around at about 1.5 AU, like a sailboat tacking.' },
  { end: 0.9, title: 'Moving out', text: 'On the way out, the giants throw water-rich bodies inward. Some cross the area where Earth is forming, which could deliver water (<a class="cite" href="#ref-walsh-2011">Walsh et al., 2011</a>).' },
  { end: 1, title: 'Afterwards', text: 'Jupiter ends near 5.4 AU. The rocky disk is cut off near 1 AU, and the asteroid belt has dry bodies on the inside and wet ones on the outside.' },
];
