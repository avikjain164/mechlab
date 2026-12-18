import type { Article } from '../types';

export const article: Article = {
  slug: 'heat-and-temperature',
  title: 'Heat, Temperature and Phase Change',
  subject: 'thermodynamics',
  readingMinutes: 6,
  summary:
    'The difference between heat and temperature, why water is so hard to warm up, and the large amounts of energy hidden in melting and boiling.',
  sections: [
    {
      id: 'heat-vs-temperature',
      heading: 'Temperature versus heat',
      blocks: [
        {
          type: 'p',
          text: 'Temperature measures how energetically the particles of a substance are moving on average. Heat is energy that flows from a hotter object to a cooler one because of their temperature difference. A bathtub of warm water holds far more thermal energy than a cup of boiling water, even though the cup is hotter.',
        },
        {
          type: 'p',
          text: 'Scientists use the kelvin scale, which starts at absolute zero. A change of one kelvin equals a change of one degree Celsius:',
        },
        { type: 'eq', tex: 'T_{\\mathrm{K}} = T_{^\\circ\\mathrm{C}} + 273.15' },
      ],
    },
    {
      id: 'specific-heat',
      heading: 'Specific heat capacity',
      blocks: [
        {
          type: 'p',
          text: 'The energy needed to change the temperature of a substance depends on its mass and on its specific heat capacity $c$, the energy needed to warm 1 kg by 1 K:',
        },
        { type: 'eq', tex: 'Q = m\\,c\\,\\Delta T' },
        {
          type: 'p',
          text: 'Water has an unusually high specific heat, $4186\\,\\mathrm{J/(kg\\,K)}$, about nine times that of iron. That is why coastal climates are mild and why water is used to cool engines.',
        },
        {
          type: 'example',
          title: 'Heating water for tea',
          problem: 'How much energy warms 2.0 kg of water from 20 °C to 80 °C?',
          steps: ['$\\Delta T = 80 - 20 = 60\\,\\mathrm{K}$', '$Q = (2.0)(4186)(60)$'],
          answer: '$Q \\approx 5.02 \\times 10^5\\,\\mathrm{J}$, about 502 kJ.',
        },
      ],
    },
    {
      id: 'phase-change',
      heading: 'Phase changes and latent heat',
      blocks: [
        {
          type: 'p',
          text: 'While ice melts or water boils, the temperature stays constant even though heat keeps flowing in. That energy breaks the bonds holding molecules in a solid or liquid. It is called latent heat:',
        },
        { type: 'eq', tex: 'Q = m\\,L' },
        {
          type: 'list',
          items: [
            'Melting ice (latent heat of fusion): $L_f = 334\\,\\mathrm{kJ/kg}$.',
            'Boiling water (latent heat of vaporisation): $L_v = 2257\\,\\mathrm{kJ/kg}$, almost seven times more.',
          ],
        },
        {
          type: 'callout',
          title: 'Reading the heating curve',
          text: 'The diagram plots temperature against heat added to 1 kg of water. Sloped segments are sensible heating ($Q = mc\\Delta T$); the flat plateaus are phase changes ($Q = mL$). The long boiling plateau shows why steam burns are so severe: condensing steam releases that latent heat on your skin.',
        },
      ],
    },
    {
      id: 'heat-transfer',
      heading: 'How heat moves',
      blocks: [
        {
          type: 'list',
          items: [
            'Conduction: energy passes through a material by particle collisions, as along a metal spoon in hot soup.',
            'Convection: a moving fluid carries energy with it, as when warm air rises from a radiator.',
            'Radiation: energy travels as electromagnetic waves and needs no medium, as with sunlight.',
          ],
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Sensible heat',
      tex: 'Q = m c \\Delta T',
      where: 'm: mass (kg), c: specific heat (J/(kg·K)), ΔT: temperature change (K)',
    },
    { name: 'Latent heat', tex: 'Q = m L', where: 'L: latent heat (J/kg)' },
    {
      name: 'Kelvin scale',
      tex: 'T_{\\mathrm K} = T_{^\\circ\\mathrm C} + 273.15',
      where: 'absolute temperature in kelvin',
    },
  ],
  diagram: {
    key: 'heating-curve',
    caption:
      'Heating curve for 1 kg of water from −20 °C to 120 °C, computed from real specific and latent heats.',
  },
  applications: [
    {
      title: 'Engine cooling',
      text: 'Water-based coolant absorbs large amounts of heat with only a modest temperature rise, thanks to its high specific heat.',
    },
    {
      title: 'Sweating',
      text: 'Evaporating sweat carries away latent heat, cooling the skin even when the air is warmer than your body.',
    },
    {
      title: 'Thermal storage',
      text: 'Ice-storage air conditioning freezes water at night and uses its latent heat to cool buildings during the day.',
    },
  ],
  related: { calculators: [], simulations: [], articles: ['laws-of-thermodynamics'] },
  quiz: [
    {
      question: 'While water boils at constant atmospheric pressure, its temperature…',
      options: ['stays at 100 °C', 'keeps rising', 'falls', 'rises, then falls'],
      answer: 0,
      explanation:
        'The added heat goes into the phase change (latent heat), not into raising the temperature.',
    },
    {
      question: 'How much energy raises 1 kg of water by 10 K? (c = 4186 J/(kg·K))',
      options: ['418.6 J', '4186 J', '41 860 J', '418 600 J'],
      answer: 2,
      explanation: 'Q = mcΔT = 1 × 4186 × 10 = 41 860 J.',
    },
    {
      question:
        'Which needs more energy for 1 kg of water: melting it at 0 °C or boiling it at 100 °C?',
      options: ['Melting', 'Boiling', 'They are equal', 'It depends on the container'],
      answer: 1,
      explanation: 'Boiling needs 2257 kJ/kg; melting needs only 334 kJ/kg.',
    },
  ],
};
