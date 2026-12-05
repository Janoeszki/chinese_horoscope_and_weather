import type { AnimalProfile, ChineseAnimal, ChineseElement, ElementProfile } from './horoscope';

export const ANIMAL_PROFILES: Readonly<Record<ChineseAnimal, AnimalProfile>> = {
  Rat: {
    animal: 'Rat',
    traits: ['Quick-witted', 'Resourceful', 'Observant'],
    entries: [
      {
        id: 'rat-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Small doors open big rooms for those who notice the latch first.',
      },
      {
        id: 'rat-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Preparation turns a crowded path into a clear lane.',
      },
      {
        id: 'rat-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Spots practical shortcuts and hidden opportunities before others look twice.',
      },
      {
        id: 'rat-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Adapts fast when plans shift and keeps calm under tight deadlines.',
      },
    ],
  },
  Ox: {
    animal: 'Ox',
    traits: ['Steady', 'Dependable', 'Patient'],
    entries: [
      {
        id: 'ox-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'A slow plow reaches the far edge of the field without breaking.',
      },
      {
        id: 'ox-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Reliability is quiet strength repeated day after day.',
      },
      {
        id: 'ox-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Finishes long-term commitments with patience, focus, and zero shortcuts.',
      },
      {
        id: 'ox-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Brings grounded stability to teams when everyone else feels rushed.',
      },
    ],
  },
  Tiger: {
    animal: 'Tiger',
    traits: ['Brave', 'Decisive', 'Magnetic'],
    entries: [
      {
        id: 'tiger-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Courage is taking the first step while the mist is still thick.',
      },
      {
        id: 'tiger-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Momentum belongs to the one willing to test the unknown.',
      },
      {
        id: 'tiger-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Steps up naturally in moments that call for bold judgment and energy.',
      },
      {
        id: 'tiger-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Defends fairness fiercely and rallies people around a clear goal.',
      },
    ],
  },
  Rabbit: {
    animal: 'Rabbit',
    traits: ['Gentle', 'Perceptive', 'Tactful'],
    entries: [
      {
        id: 'rabbit-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'A calm voice travels further than a loud argument.',
      },
      {
        id: 'rabbit-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Grace is knowing when to pause and when to leap.',
      },
      {
        id: 'rabbit-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Reads the mood of a room early and softens friction before it grows.',
      },
      {
        id: 'rabbit-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Creates welcoming spaces with careful taste and quiet kindness.',
      },
    ],
  },
  Dragon: {
    animal: 'Dragon',
    traits: ['Ambitious', 'Charismatic', 'Visionary'],
    entries: [
      {
        id: 'dragon-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Big horizons reward those who build wings before they jump.',
      },
      {
        id: 'dragon-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Confidence shines brightest when it lifts others alongside you.',
      },
      {
        id: 'dragon-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Thinks at a wide scale and turns bold ideas into shared momentum.',
      },
      {
        id: 'dragon-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Thrives on challenge and brings natural presence to creative work.',
      },
    ],
  },
  Snake: {
    animal: 'Snake',
    traits: ['Insightful', 'Composed', 'Strategic'],
    entries: [
      {
        id: 'snake-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Still water sees the whole sky without making a sound.',
      },
      {
        id: 'snake-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Timing beats speed when the puzzle has many layers.',
      },
      {
        id: 'snake-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Looks beneath surface noise to grasp motives, patterns, and root causes.',
      },
      {
        id: 'snake-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Trusts measured reflection and acts with clean precision.',
      },
    ],
  },
  Horse: {
    animal: 'Horse',
    traits: ['Energetic', 'Independent', 'Warm'],
    entries: [
      {
        id: 'horse-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Open roads keep the spirit light and the mind sharp.',
      },
      {
        id: 'horse-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Joy grows fastest when shared at full stride.',
      },
      {
        id: 'horse-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Brings upbeat drive and sparks lively conversation wherever they go.',
      },
      {
        id: 'horse-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Values autonomy and learns best through direct, hands-on movement.',
      },
    ],
  },
  Goat: {
    animal: 'Goat',
    traits: ['Creative', 'Empathetic', 'Harmonious'],
    entries: [
      {
        id: 'goat-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Gentleness paired with imagination shapes things that last.',
      },
      {
        id: 'goat-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Care is an art form practiced in ordinary details.',
      },
      {
        id: 'goat-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Combines artistic sensitivity with genuine concern for how others feel.',
      },
      {
        id: 'goat-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Finds peaceful compromises without losing sight of beauty or craft.',
      },
    ],
  },
  Monkey: {
    animal: 'Monkey',
    traits: ['Clever', 'Playful', 'Inventive'],
    entries: [
      {
        id: 'monkey-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Curiosity turns every dead end into a new puzzle.',
      },
      {
        id: 'monkey-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'A light heart solves heavy problems faster.',
      },
      {
        id: 'monkey-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Connects unrelated ideas quickly and keeps problem-solving playful.',
      },
      {
        id: 'monkey-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Picks up new skills rapidly and improvises cleanly on the spot.',
      },
    ],
  },
  Rooster: {
    animal: 'Rooster',
    traits: ['Observant', 'Candid', 'Organized'],
    entries: [
      {
        id: 'rooster-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Clarity at dawn sets the rhythm for the whole day.',
      },
      {
        id: 'rooster-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Honesty and craftsmanship never go out of season.',
      },
      {
        id: 'rooster-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Notices fine details early and keeps schedules, tools, and plans crisp.',
      },
      {
        id: 'rooster-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Speaks plainly and takes pride in well-finished work.',
      },
    ],
  },
  Dog: {
    animal: 'Dog',
    traits: ['Loyal', 'Sincere', 'Protective'],
    entries: [
      {
        id: 'dog-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'True trust is built by showing up when it is inconvenient.',
      },
      {
        id: 'dog-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Stand by what is right, even when the room goes quiet.',
      },
      {
        id: 'dog-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Stands firmly by friends and values honesty over easy flattery.',
      },
      {
        id: 'dog-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Keeps a strong sense of duty and looks out for the vulnerable.',
      },
    ],
  },
  Pig: {
    animal: 'Pig',
    traits: ['Generous', 'Warm-hearted', 'Sincere'],
    entries: [
      {
        id: 'pig-quote-1',
        kind: 'quote',
        source: 'animal',
        text: 'Generosity leaves the table richer than it found it.',
      },
      {
        id: 'pig-quote-2',
        kind: 'quote',
        source: 'animal',
        text: 'Patience and good humor carry you past most storms.',
      },
      {
        id: 'pig-feature-1',
        kind: 'feature',
        source: 'animal',
        text: 'Welcomes others warmly and savors honest work and good company.',
      },
      {
        id: 'pig-feature-2',
        kind: 'feature',
        source: 'animal',
        text: 'Approaches life with open-handed trust and steady perseverance.',
      },
    ],
  },
};

export const ELEMENT_PROFILES: Readonly<Record<ChineseElement, ElementProfile>> = {
  Wood: {
    element: 'Wood',
    summary: 'Wood adds growth, flexibility, and a cooperative outlook to your sign.',
    traits: ['Growth-minded', 'Cooperative', 'Creative'],
    entries: [
      {
        id: 'wood-quote-1',
        kind: 'quote',
        source: 'element',
        text: 'Roots hold steady so branches can reach toward new light.',
      },
      {
        id: 'wood-quote-2',
        kind: 'quote',
        source: 'element',
        text: 'Bend with the wind today and grow taller tomorrow.',
      },
      {
        id: 'wood-feature-1',
        kind: 'feature',
        source: 'element',
        text: 'Wood energy encourages steady personal growth, learning, and generous teamwork.',
      },
      {
        id: 'wood-feature-2',
        kind: 'feature',
        source: 'element',
        text: 'Balances idealism with practical patience so projects mature naturally.',
      },
    ],
  },
  Fire: {
    element: 'Fire',
    summary: 'Fire brings passion, warmth, and visible drive to your sign.',
    traits: ['Passionate', 'Expressive', 'Dynamic'],
    entries: [
      {
        id: 'fire-quote-1',
        kind: 'quote',
        source: 'element',
        text: 'A single spark of enthusiasm can warm an entire project.',
      },
      {
        id: 'fire-quote-2',
        kind: 'quote',
        source: 'element',
        text: 'Let brightness guide your pace, not burn out your focus.',
      },
      {
        id: 'fire-feature-1',
        kind: 'feature',
        source: 'element',
        text: 'Fire energy amplifies charisma, bold initiative, and fast creative sparks.',
      },
      {
        id: 'fire-feature-2',
        kind: 'feature',
        source: 'element',
        text: 'Inspires action in others through direct warmth and clear conviction.',
      },
    ],
  },
  Earth: {
    element: 'Earth',
    summary: 'Earth grounds your sign with balance, realism, and steady care.',
    traits: ['Grounded', 'Practical', 'Supportive'],
    entries: [
      {
        id: 'earth-quote-1',
        kind: 'quote',
        source: 'element',
        text: 'Solid ground makes every ambitious leap safer to land.',
      },
      {
        id: 'earth-quote-2',
        kind: 'quote',
        source: 'element',
        text: 'Steady habits build more than sudden bursts of effort.',
      },
      {
        id: 'earth-feature-1',
        kind: 'feature',
        source: 'element',
        text: 'Earth energy brings calm judgment, fairness, and reliable follow-through.',
      },
      {
        id: 'earth-feature-2',
        kind: 'feature',
        source: 'element',
        text: 'Centers groups during change by focusing on what truly matters.',
      },
    ],
  },
  Metal: {
    element: 'Metal',
    summary: 'Metal sharpens your sign with discipline, clarity, and resolve.',
    traits: ['Focused', 'Principled', 'Resilient'],
    entries: [
      {
        id: 'metal-quote-1',
        kind: 'quote',
        source: 'element',
        text: 'Clean edges come from knowing what to trim away.',
      },
      {
        id: 'metal-quote-2',
        kind: 'quote',
        source: 'element',
        text: 'Quiet resolve outlasts every passing distraction.',
      },
      {
        id: 'metal-feature-1',
        kind: 'feature',
        source: 'element',
        text: 'Metal energy strengthens clear boundaries, high standards, and decisive focus.',
      },
      {
        id: 'metal-feature-2',
        kind: 'feature',
        source: 'element',
        text: 'Stays composed under pressure and turns structure into freedom.',
      },
    ],
  },
  Water: {
    element: 'Water',
    summary: 'Water deepens your sign with intuition, reflection, and adaptability.',
    traits: ['Intuitive', 'Adaptable', 'Reflective'],
    entries: [
      {
        id: 'water-quote-1',
        kind: 'quote',
        source: 'element',
        text: 'Water finds the path around stone without losing its direction.',
      },
      {
        id: 'water-quote-2',
        kind: 'quote',
        source: 'element',
        text: 'Listening deeply reveals answers that haste always misses.',
      },
      {
        id: 'water-feature-1',
        kind: 'feature',
        source: 'element',
        text: 'Water energy heightens empathy, quiet insight, and diplomatic flexibility.',
      },
      {
        id: 'water-feature-2',
        kind: 'feature',
        source: 'element',
        text: 'Navigates uncertainty smoothly by reading subtle shifts early.',
      },
    ],
  },
};
