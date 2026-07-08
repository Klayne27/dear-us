export const LOVE_QUOTES = [
  { text: 'Whatever our souls are made of, his and mine are the same.', author: 'Emily Brontë' },
  { text: 'Doubt thou the stars are fire; doubt that the sun doth move; doubt truth to be a liar; but never doubt I love.', author: 'William Shakespeare' },
  { text: 'If I know what love is, it is because of you.', author: 'Hermann Hesse' },
  { text: 'Love is composed of a single soul inhabiting two bodies.', author: 'Aristotle' },
  { text: 'The best thing to hold onto in life is each other.', author: 'Audrey Hepburn' },
  { text: 'You are my heart, my life, my one and only thought.', author: 'Arthur Conan Doyle' },
  { text: 'In vain have I struggled. It will not do. My feelings will not be repressed. You must allow me to tell you how ardently I admire and love you.', author: 'Jane Austen' },
  { text: 'I love you as certain dark things are to be loved, in secret, between the shadow and the soul.', author: 'Pablo Neruda' },
  { text: 'Where there is love there is life.', author: 'Mahatma Gandhi' },
  { text: 'Being deeply loved by someone gives you strength, while loving someone deeply gives you courage.', author: 'Lao Tzu' },
  { text: 'There is only one happiness in this life, to love and be loved.', author: 'George Sand' },
  { text: 'Grow old along with me! The best is yet to be.', author: 'Robert Browning' },
  { text: "You know you're in love when you can't fall asleep because reality is finally better than your dreams.", author: 'Dr. Seuss' },
  { text: 'Love recognizes no barriers. It jumps hurdles, leaps fences, penetrates walls to arrive at its destination full of hope.', author: 'Maya Angelou' },
  { text: 'We loved with a love that was more than love.', author: 'Edgar Allan Poe' },
  { text: 'The giving of love is an education in itself.', author: 'Eleanor Roosevelt' },
  { text: 'Love does not consist in gazing at each other, but in looking outward together in the same direction.', author: 'Antoine de Saint-Exupéry' },
  { text: 'At the touch of love everyone becomes a poet.', author: 'Plato' },
  { text: 'If you live to be a hundred, I want to live to be a hundred minus one day so I never have to live without you.', author: 'A. A. Milne' },
  { text: 'I would rather share one lifetime with you than face all the ages of this world alone.', author: 'J. R. R. Tolkien' },
  { text: 'Love is friendship that has caught fire.', author: 'Ann Landers' },
  { text: 'I saw that you were perfect, and so I loved you. Then I saw that you were not perfect and I loved you even more.', author: 'Angelita Lim' },
  { text: 'To love and be loved is to feel the sun from both sides.', author: 'David Viscott' },
  { text: 'I am, in every thought of my heart, yours.', author: 'Woodrow Wilson' },
];

// Deterministic hash of the local calendar date, so the "quote of the day" is
// random across days but stable within one — both partners see the same quote.
const daySeed = (date = new Date()) => {
  const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  let h = key ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
  return (h ^ (h >>> 16)) >>> 0;
};

export const getDailyQuote = (date = new Date()) => LOVE_QUOTES[daySeed(date) % LOVE_QUOTES.length];

export const getRandomQuote = (excludeText) => {
  const pool = LOVE_QUOTES.filter((q) => q.text !== excludeText);
  return pool[Math.floor(Math.random() * pool.length)] || LOVE_QUOTES[0];
};
