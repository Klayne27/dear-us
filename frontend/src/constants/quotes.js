export const LOVE_QUOTES = [
  "You are my today and all of my tomorrows.",
  "In your smile I see something more beautiful than the stars.",
  "Being deeply loved by you gives me strength; loving you deeply gives me courage.",
  "You are my sun, my moon, and all my stars.",
  "I have found the one whom my soul loves.",
  "Every love story is beautiful, but ours is my favorite.",
  "You're the missing piece I didn't know I needed.",
  "Home isn't a place, it's a person, and I found mine in you.",
  "With you, I am home.",
  "Forever is a long time, but I wouldn't mind spending it by your side.",
];

export const getRandomQuote = () => LOVE_QUOTES[Math.floor(Math.random() * LOVE_QUOTES.length)];
