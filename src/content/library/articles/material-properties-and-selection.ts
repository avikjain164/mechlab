import type { Article } from '../types';

export const article: Article = {
  slug: 'material-properties-and-selection',
  title: 'Material Properties and Selection',
  subject: 'materials-science',
  readingMinutes: 6,
  summary:
    'Stiffness, strength, density and toughness are different properties. Here is how engineers compare them to choose the right material.',
  sections: [
    {
      id: 'stiffness-vs-strength',
      heading: 'Stiffness is not strength',
      blocks: [
        {
          type: 'p',
          text: 'Stiffness (Young’s modulus, $E$) is how much a material resists stretching elastically. Strength (yield or ultimate stress) is how much stress it takes before it deforms permanently or breaks. They are independent: glass is stiff but breaks easily; a nylon rope is strong but stretchy.',
        },
      ],
    },
    {
      id: 'specific',
      heading: 'Density and specific properties',
      blocks: [
        {
          type: 'p',
          text: 'When weight matters, as in aircraft, bicycles and robots, engineers divide properties by density $\\rho$ to compare materials fairly:',
        },
        {
          type: 'eq',
          tex: '\\text{specific stiffness} = \\frac{E}{\\rho} \\qquad \\text{specific strength} = \\frac{\\sigma_y}{\\rho}',
        },
        {
          type: 'callout',
          title: 'A surprising result',
          text: 'Steel, aluminium and titanium all have almost exactly the same specific stiffness, about 25 MJ/kg. A beam of each with the same mass is about equally stiff. The choice between them comes down to strength, cost, corrosion and how they are manufactured. Carbon-fibre composites break the pattern, which is why they dominate high-performance designs.',
        },
      ],
    },
    {
      id: 'toughness',
      heading: 'Ductile, brittle and tough',
      blocks: [
        {
          type: 'list',
          items: [
            'Ductile materials (most metals) stretch and bend a lot before breaking, giving visible warning.',
            'Brittle materials (glass, ceramics, cast iron) break suddenly with little deformation.',
            'Toughness is the energy a material absorbs before fracture, roughly the area under its stress–strain curve.',
          ],
        },
        {
          type: 'p',
          text: 'Temperature matters too: some steels become brittle when very cold, which contributed to famous ship hull failures in icy seas.',
        },
      ],
    },
    {
      id: 'families',
      heading: 'Common engineering materials',
      blocks: [
        {
          type: 'list',
          items: [
            'Steels: stiff, strong, tough and cheap; heavy and can rust.',
            'Aluminium alloys: one-third the density of steel; corrosion resistant; less stiff per volume.',
            'Titanium alloys: high specific strength and excellent corrosion resistance; expensive.',
            'Polymers: light, cheap and easy to mould; low stiffness and heat resistance.',
            'Composites: fibres in a resin; very high specific stiffness and strength along the fibres.',
            'Wood: a natural composite, stiff and strong along the grain but weak across it.',
          ],
        },
      ],
    },
    {
      id: 'choosing',
      heading: 'Choosing a material',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Define what the part must do: carry a load, stay stiff, survive heat, resist corrosion.',
            'Translate that into required properties and limits.',
            'Shortlist materials that meet them, comparing specific properties where weight matters.',
            'Decide on cost, availability and how the part will be made.',
          ],
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Specific stiffness',
      tex: 'E / \\rho',
      where: 'E: Young’s modulus (Pa), ρ: density (kg/m³); units J/kg',
    },
    { name: 'Specific strength', tex: '\\sigma_y / \\rho', where: 'σ_y: yield strength (Pa)' },
  ],
  diagram: {
    key: 'specific-stiffness',
    caption:
      'Specific stiffness E/ρ of common structural materials (typical room-temperature values; composite shown as quasi-isotropic laminate).',
  },
  applications: [
    {
      title: 'Bicycle frames',
      text: 'Steel, aluminium, titanium and carbon frames can all be made equally stiff; they differ in weight, ride feel, durability and price.',
    },
    {
      title: 'Aircraft structures',
      text: 'Airliners use aluminium alloys and, increasingly, carbon-fibre composites to save weight, which saves fuel over decades of flying.',
    },
    {
      title: 'Building and bridges',
      text: 'Steel and reinforced concrete win where weight matters less than cost, stiffness and toughness.',
    },
  ],
  related: {
    calculators: ['spring-force'],
    simulations: [],
    articles: ['stress-strain-and-hookes-law'],
  },
  quiz: [
    {
      question: 'Which property measures a material’s resistance to stretching elastically?',
      options: ['Yield strength', 'Young’s modulus', 'Density', 'Toughness'],
      answer: 1,
      explanation:
        'Young’s modulus is the slope of the elastic part of the stress–strain curve: stiffness.',
    },
    {
      question:
        'Steel, aluminium and titanium have nearly the same specific stiffness. What does that imply?',
      options: [
        'They have the same density',
        'Parts of equal mass made from each are about equally stiff',
        'They have the same strength',
        'They cost about the same',
      ],
      answer: 1,
      explanation:
        'Equal E/ρ means stiffness per unit mass is the same, so same-mass designs are similarly stiff.',
    },
    {
      question: 'A material that shatters with very little deformation is called…',
      options: ['ductile', 'brittle', 'elastic', 'tough'],
      answer: 1,
      explanation: 'Brittle materials fracture with little or no plastic deformation.',
    },
  ],
};
