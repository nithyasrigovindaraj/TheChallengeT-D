// Rich word bank for Draw & Guess (Skribbl.io party mode)
export const SKRIBBL_WORDS = [
  // Easy / Animals
  'Cat', 'Dog', 'Elephant', 'Giraffe', 'Penguin', 'Monkey', 'Dolphin', 'Lion', 'Tiger', 'Rabbit', 
  'Kangaroo', 'Octopus', 'Butterfly', 'Spider', 'Frog', 'Shark', 'Panda', 'Koala', 'Owl', 'Eagle',

  // Food & Drinks
  'Pizza', 'Burger', 'Ice Cream', 'Taco', 'Sushi', 'Donut', 'Popcorn', 'Pancake', 'Spaghetti', 'Cupcake', 
  'Watermelon', 'Avocado', 'Banana', 'Chocolate', 'Cookie', 'Sandwich', 'Pineapple', 'Hot Dog', 'Strawberry', 'Coffee',

  // Everyday Objects & Tools
  'Guitar', 'Clock', 'Umbrella', 'Glasses', 'Backpack', 'Camera', 'Headphones', 'Laptop', 'Bicycle', 'Car', 
  'Rocket', 'Airplane', 'Boat', 'Castle', 'Crown', 'Diamond', 'Key', 'Ladder', 'Mirror', 'Telescope',

  // Nature & Places
  'Volcano', 'Rainbow', 'Mountain', 'Waterfall', 'Campfire', 'Desert', 'Beach', 'Island', 'Forest', 'Tornado', 
  'Snowman', 'Lightning', 'Cave', 'Pyramid', 'Bridge', 'Windmill', 'Lighthouse', 'Planet', 'Sun', 'Moon',

  // Actions & Pop Culture
  'Dancing', 'Sleeping', 'Cooking', 'Surfing', 'Gaming', 'Singing', 'Fishing', 'Skateboarding', 'Boxing', 'Painting',
  'Superman', 'Batman', 'Pikachu', 'Mario', 'Zombie', 'Ghost', 'Alien', 'Robot', 'Wizard', 'Ninja'
];

export function getRandomWordChoices(count: number = 3): string[] {
  const shuffled = [...SKRIBBL_WORDS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function generateWordHint(word: string, revealedIndices: number[] = []): string {
  return word
    .split('')
    .map((char, idx) => {
      if (char === ' ') return '  ';
      if (revealedIndices.includes(idx)) return char.toUpperCase();
      return '_';
    })
    .join(' ');
}

