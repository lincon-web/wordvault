export type Difficulty = {
  id: string;
  name: string;
  size: number;
  wordCount: number;
  levelNumber: number;
};

export type Cell = {
  row: number;
  col: number;
};

export type WordPlacement = {
  word: string;
  cells: Cell[];
};

export type Puzzle = {
  grid: string[][];
  words: string[];
  placements: WordPlacement[];
};

const WORD_POOLS: Record<string, string[]> = {
  beginner: [
    "MIND", "STAR", "BOOK", "DREAM", "LIGHT",
    "BRAIN", "CLOUD", "SMILE", "PLANT", "STONE",
    "GRAPE", "CHAIR", "WATER", "MUSIC", "TRAIN",
    "HOUSE", "GREEN", "HAPPY", "TABLE", "SWEET",
    "FRUIT", "RIVER", "HEART", "EARTH", "DANCE",
    "NIGHT", "BREAD", "CLOCK", "APPLE", "BEACH",
    "CROWN", "PAPER", "SHEEP", "TIGER", "MOUSE",
    "BRAVE", "FLAME", "GRASS", "SHELL", "VOICE",
  ],

  easy: [
    "PLANET", "GARDEN", "POCKET", "BRIDGE", "SILVER",
    "FLOWER", "CASTLE", "FOREST", "STREAM", "MARKET",
    "PURPLE", "WINTER", "SUMMER", "BOTTLE", "CAMERA",
    "CANDLE", "CIRCLE", "JUNGLE", "LADDER", "MONKEY",
    "ORANGE", "PILLOW", "ROCKET", "SCHOOL", "SPIRIT",
    "THUNDER", "TURTLE", "VIOLET", "WINDOW", "ANCIENT",
    "BALANCE", "CAPTAIN", "DOLPHIN", "EVENING", "GLOWING",
    "HUNGRY", "ISLAND", "JOURNAL", "KITCHEN", "MORNING",
    "NATURE", "OCTOPUS", "RAINBOW", "SUNRISE", "TREASURE",
    "PICTURE", "FAMILY", "FRIENDS",
  ],

  intermediate: [
    "JOURNEY", "COURAGE", "HISTORY", "SCIENCE", "CULTURE",
    "MYSTERY", "HORIZON", "PASSION", "CURIOUS", "DYNAMIC",
    "EMOTION", "FANTASY", "GRAVITY", "HARVEST", "INSIGHT",
    "JUSTICE", "KINGDOM", "LOYALTY", "MACHINE", "NATURAL",
    "OPTIMAL", "PATTERN", "QUALITY", "REFLECT", "SUCCESS",
    "TRIUMPH", "UNIQUE", "VIBRANT", "WHISPER", "ABSTRACT",
    "BRILLIANT", "CHAMPION", "DISTANCE", "ELEGANCE", "FORTRESS",
    "GENUINE", "IDENTITY", "LANDSCAPE", "OBSTACLE", "PARADISE",
    "QUESTION", "RELIABLE", "SINCERITY", "THOUGHTFUL", "UNIVERSE",
    "VALUABLE", "WONDERFUL", "YESTERDAY", "ADAPTIVE", "CREATION",
    "DISCIPLINE", "FRIENDSHIP", "IMPORTANT", "LANGUAGE", "REMEMBER",
    "TOGETHER",
  ],

  advanced: [
    "DISCOVERY", "KNOWLEDGE", "ADVENTURE", "CREATIVE", "BACKPACK",
    "HARMONY", "STRATEGY", "EXCELLENCE", "AMBITION", "ANALYSIS",
    "AUTHORITY", "CAPABILITY", "CHARACTER", "COMPLEXITY", "CONFIDENCE",
    "CONSISTENT", "CONSTRUCT", "DELICATE", "DETERMINED", "EFFICIENT",
    "ENCOURAGE", "ESSENTIAL", "EXPRESSION", "FASCINATE", "FLEXIBILITY",
    "FOUNDATION", "WILDLIFE", "INFLUENCE", "INTEGRITY",
    "INTUITION", "OBSERVATION", "PATIENCE", "PERSISTENT", "PRINCIPLE",
    "REASONING", "RESILIENT", "SENSATION", "SIGNIFICANT", "STABILITY",
    "SYMPATHY", "TOLERANCE", "TRADITION", "TRANSPARENT", "AUTHENTIC",
    "COMPASSION", "CONVICTION", "CURIOSITY", "DEVOTION", "DIGNIFIED",
    "EMPATHY", "INSPIRATION", "PRECISION", "PROSPERITY", "REFLECTION",
    "SENSIBILITY", "VERSATILITY", "WATERFALL", "PAINTING", "CELEBRATION",
    "KEYBOARD", "KNOWLEDGEABLE", "GENERATION", "SUNFLOWER", "RAINCOAT",
  ],

  expert: [
    "ABUNDANCE", "AFFECTION", "AFTERNOON", "BACKYARD",
    "ARCHITECTURE", "ATTENTION", "BASKETBALL", "BASEMENT",
    "BOOKCASE", "BUTTERFLY", "CALENDAR", "CAMPFIRE",
    "CELEBRATE", "CHALLENGE", "CLASSMATE", "COMFORTABLE",
    "COMMUNITY", "CONSCIOUS", "CONSEQUENCE", "CONVERSATION",
    "COLLABORATION", "CONCENTRATION", "DELIBERATE", "DEMOCRACY",
    "DETERMINATION", "DISTINCTION", "DAYLIGHT", "EFFECTIVE",
    "EMERGENCY", "ENCOURAGING", "ENTHUSIASM", "EVERYTHING",
    "FIREPLACE", "EXCITEMENT", "EXPERIENCE", "EXPERIMENT",
    "EXPLORATION", "FANTASTIC", "FAVORITE", "FOOTBALL",
    "FUNDAMENTAL", "AIRPLANE", "GRADUATION", "GRANDMOTHER",
    "HAPPINESS", "HOMEWORK", "HOUSEWORK", "ILLUSTRATION",
    "IMAGINATION", "IMPOSSIBLE", "FOUNTAIN", "INDEPENDENT",
    "INDIVIDUAL", "INFORMATION", "INTELLIGENCE", "INTERACTION",
    "INVESTIGATION", "LEADERSHIP", "LIGHTHOUSE", "MAGNIFICENT",
    "MEMORABLE", "MOTORCYCLE", "NEIGHBORHOOD", "NEGOTIATION",
    "OPPORTUNITY", "PERSPECTIVE", "PHOTOGRAPH", "PLAYGROUND",
    "HOSPITAL","NOTEBOOK","SANDWICH","SWIMMING",
], 

 master: [
  "ALLOWANCE", "AMBULANCE", "AMUSEMENT", "ANCHORAGE",
  "APARTMENT", "ARGUMENTS", "ARTICHOKE", "ASTRONOMY",
  "ATHLETICS", "AWARENESS", "BADMINTON", "BEGINNING",
  "BEHAVIOUR", "BLUEPRINT", "BOOKSHELF", "BOTANICAL",
  "BOUNDARIES", "BRAINSTORM", "BREAKTHROUGH", "BROTHERHOOD",
  "BUTTERCUP", "CALCULATOR", "CAMPAIGNER", "CANDIDATES",
  "CENTURIES", "CHALLENGING", "CHECKPOINT", "CHILDHOOD",
  "CHURCHYARD", "CITIZENSHIP", "CLASSMATES", "CLEARWATER",
  "COLLECTION", "COMFORTING", "COMMITTEES", "COMMERCIAL",
  "COMPANIONS", "COMPLIMENT", "COMPLAINING", "COMPUTERIZED",
  "CONCENTRATE", "CONFERENCE", "CONFUSIONS", "CONGRATULATE",
  "CONSIDERATE", "CONSTANTLY", "CONTAINERS", "CONTINENTAL",
  "CONVENIENCE", "COOPERATION", "CORRECTION", "COUNTLESS",
  "CREATURES", "CUSTOMERS", "DANGEROUSLY", "DASHBOARD",
  "DAYDREAMER", "DECORATION", "DELICIOUSLY", "DEMONSTRATE",
  "DEPARTMENT", "DEPOSITORY", "DESPERATELY", "DESTINATION",
  "DICTIONARY", "DIFFERENCE", "DIFFICULTY", "DINOSAURS",
  "DISCOVERIES", "DISHWASHER", "EDUCATIONAL", "ELECTRICITY",
  "EMPLOYMENT", "ENCYCLOPEDIA", "ENTERTAINER", "ENVIRONMENT",
  "EQUIPMENT", "EXAMINATION", "FINGERPRINT",
  "FLOURISHING", "HEADPHONES","AGREEMENT", "APOLOGIES", "ASSIGNMENT",
  "ATTENDANCE", "ADULTHOOD", "BROADCASTS", "DEVELOPMENT",
  "DISCUSSION", "EXPLANATION", "INTRODUCTION", "TELEVISION",
  "TELEPHONE", "PHOTOGRAPHER", "CROSSWORD", "ORGANIZATION",
  "PRESERVATION", "RELATIONSHIP", "STRAWBERRY", "SUPERMARKET",
  ],

  
};
function getLevelWords(difficulty: Difficulty): string[] {
  const stageRanges: Record<string, number> = {
    beginner: 1,
    easy: 9,
    intermediate: 17,
    advanced: 25,
    expert: 33,
    master: 41,
  };

  const pool = WORD_POOLS[difficulty.id];

  if (!pool) {
    throw new Error(`Unknown difficulty: ${difficulty.id}`);
  }

  const firstLevel = stageRanges[difficulty.id];

  const levelIndex = difficulty.levelNumber - firstLevel;

  if (levelIndex < 0) {
    throw new Error("Invalid level number");
  }

  // Remove words that cannot fit in this stage's grid.
  // Sort by length so vocabulary becomes progressively harder.
  const sortedWords = pool
    .filter((word) => word.length <= difficulty.size)
    .sort((a, b) => a.length - b.length || a.localeCompare(b));

  const startIndex = levelIndex * difficulty.wordCount;

  const selectedWords = sortedWords.slice(
    startIndex,
    startIndex + difficulty.wordCount,
  );

  if (selectedWords.length !== difficulty.wordCount) {
    throw new Error(
      `Not enough suitable words for Level ${difficulty.levelNumber}`,
    );
  }

  return selectedWords;
}

export function validateWordPools() {
  const stages = [
    { id: "beginner", start: 1, end: 8, size: 8, count: 5 },
    { id: "easy", start: 9, end: 16, size: 9, count: 6 },
    { id: "intermediate", start: 17, end: 24, size: 11, count: 7 },
    { id: "advanced", start: 25, end: 32, size: 13, count: 8 },
    { id: "expert", start: 33, end: 40, size: 15, count: 9 },
    { id: "master", start: 41, end: 50, size: 17, count: 10 },
  ];

  const usedWords = new Map<string, number>();
  const errors: string[] = [];
  const results: {
    level: number;
    wordCount: number;
    words: string[];
  }[] = [];

  for (const stage of stages) {
    const pool = WORD_POOLS[stage.id];

    for (let level = stage.start; level <= stage.end; level++) {
      const levelIndex = level - stage.start;

      const sortedWords = pool
        .filter((word) => word.length <= stage.size)
        .sort(
          (a, b) =>
            a.length - b.length || a.localeCompare(b),
        );

      const startIndex = levelIndex * stage.count;

      const words = sortedWords.slice(
        startIndex,
        startIndex + stage.count,
      );

      if (words.length !== stage.count) {
        errors.push(
          `Level ${level}: Expected ${stage.count} words, found ${words.length}.`,
        );
      }

      words.forEach((word) => {
        const minimumLengths: Record<string, number> = {
  beginner: 4,
  easy: 5,
  intermediate: 6,
  advanced: 7,
  expert: 8,
  master: 9,
};

if (word.length < minimumLengths[stage.id]) {
  errors.push(
    `Level ${level}: ${word} is too short for ${stage.id}.`,
  );
}
        if (word.length > stage.size) {
          errors.push(
            `Level ${level}: ${word} exceeds the grid size.`,
          );
        }

        if (usedWords.has(word)) {
          errors.push(
            `${word} appears in Levels ${usedWords.get(word)} and ${level}.`,
          );
        } else {
          usedWords.set(word, level);
        }
      });

      results.push({
        level,
        wordCount: words.length,
        words,
      });
    }
  }

  return {
    passed: errors.length === 0,
    totalLevels: results.length,
    totalUniqueWords: usedWords.size,
    errors,
    levels: results,
  };
}

function getDirections(levelNumber: number) {
  // Levels 1–3: Horizontal and vertical.
  const basic = [
    [0, 1],
    [1, 0],
  ] as const;

  // Levels 4–8: Introduce diagonal placements.
  const diagonal = [
    [1, 1],
    [1, -1],
  ] as const;

  // Levels 9–16: Introduce reversed horizontal
  // and vertical placements.
  const reversedBasic = [
    [0, -1],
    [-1, 0],
  ] as const;

  // Levels 17–50: All eight directions.
  const reversedDiagonal = [
    [-1, -1],
    [-1, 1],
  ] as const;

  if (levelNumber <= 3) {
    return [...basic];
  }

  if (levelNumber <= 8) {
    return [...basic, ...diagonal];
  }

  if (levelNumber <= 16) {
    return [...basic, ...diagonal, ...reversedBasic];
  }

  return [
    ...basic,
    ...diagonal,
    ...reversedBasic,
    ...reversedDiagonal,
  ];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
}

type Candidate = {
  cells: Cell[];
  newCells: Cell[];
};

function getCandidates(
  grid: string[][],
  word: string,
  directions: readonly (readonly [number, number])[],
): Candidate[] {
  const size = grid.length;
  const candidates: Candidate[] = [];

  for (const [rowDirection, colDirection] of directions) {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const cells: Cell[] = [];
        const newCells: Cell[] = [];

        let valid = true;

        for (let i = 0; i < word.length; i++) {
          const nextRow = row + i * rowDirection;
          const nextCol = col + i * colDirection;

          if (
            nextRow < 0 ||
            nextRow >= size ||
            nextCol < 0 ||
            nextCol >= size
          ) {
            valid = false;
            break;
          }

          const existingLetter = grid[nextRow][nextCol];

          if (
            existingLetter !== "" &&
            existingLetter !== word[i]
          ) {
            valid = false;
            break;
          }

          cells.push({
            row: nextRow,
            col: nextCol,
          });

          if (existingLetter === "") {
            newCells.push({
              row: nextRow,
              col: nextCol,
            });
          }
        }

        if (valid) {
          candidates.push({
            cells,
            newCells,
          });
        }
      }
    }
  }

  return shuffle(candidates);
}

function generatePlacements(
  grid: string[][],
  words: string[],
  directions: readonly (readonly [number, number])[],
): WordPlacement[] | null {
  const placements: WordPlacement[] = [];

  // Place longer words first.
  const sortedWords = [...words].sort(
    (a, b) => b.length - a.length,
  );

  let attempts = 0;
  const MAX_ATTEMPTS = 30000;

  function solve(index: number): boolean {
    if (index === sortedWords.length) {
      return true;
    }

    if (attempts >= MAX_ATTEMPTS) {
      return false;
    }

    const word = sortedWords[index];
    const candidates = getCandidates(
  grid,
  word,
  directions,
);

    for (const candidate of candidates) {
      attempts++;

      if (attempts >= MAX_ATTEMPTS) {
        return false;
      }

      // Place the word.
      candidate.cells.forEach((cell, i) => {
        grid[cell.row][cell.col] = word[i];
      });

      placements.push({
        word,
        cells: candidate.cells,
      });

      if (solve(index + 1)) {
        return true;
      }

      // Undo placement when this arrangement fails.
      placements.pop();

      candidate.newCells.forEach((cell) => {
        grid[cell.row][cell.col] = "";
      });
    }

    return false;
  }

  return solve(0) ? placements : null;
}

function fillEmptyCells(grid: string[][]): void {
  // Weighted letter distribution makes filler letters
  // feel more natural than completely uniform randomness.
  const alphabet = "EEEEEEEEAAAAAAAARRRRRRIIIIIIIII";
  const remaining = "OOOONNNNNNTTTTTTSSSSLLLLCCCCUUUUDDDD";

  const letters = alphabet + remaining + "FGHJKMPQVWXYZ";

  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid.length; col++) {
      if (grid[row][col] === "") {
        grid[row][col] =
          letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }
}

export function generatePuzzle(
  difficulty: Difficulty,
): Puzzle {
  const size = difficulty.size;

const selectedWords = getLevelWords(difficulty).filter(
  (word) => word.length <= size,
);
 const directions = getDirections(difficulty.levelNumber);

  // Try multiple fresh grids if a placement arrangement fails.
  for (let attempt = 0; attempt < 10; attempt++) {
    const grid: string[][] = Array.from(
      { length: size },
      () => Array(size).fill(""),
    );

    const placements = generatePlacements(
      grid,
      selectedWords,
      directions
    );

    if (placements) {
      fillEmptyCells(grid);

      return {
        grid,
        words: selectedWords,
        placements,
      };
    }
  }

  // Safe fallback: return a puzzle with as many words
  // as the generator can successfully place.
  const fallbackGrid: string[][] = Array.from(
    { length: size },
    () => Array(size).fill(""),
  );

  const fallbackPlacements: WordPlacement[] = [];
 

  for (const word of selectedWords) {
    const candidates = getCandidates(fallbackGrid, word, directions);

    const candidate = candidates[0];

    if (!candidate) continue;

    candidate.cells.forEach((cell, index) => {
      fallbackGrid[cell.row][cell.col] = word[index];
    });

    fallbackPlacements.push({
      word,
      cells: candidate.cells,
    });
  }

  fillEmptyCells(fallbackGrid);

  return {
    grid: fallbackGrid,
    words: fallbackPlacements.map(
      (placement) => placement.word,
    ),
    placements: fallbackPlacements,
  };
}

export function getSelectedWord(
  grid: string[][],
  start: Cell,
  end: Cell,
): string | null {
  const rowDifference = end.row - start.row;
  const colDifference = end.col - start.col;

  const rowStep = Math.sign(rowDifference);
  const colStep = Math.sign(colDifference);

  if (
    rowDifference !== 0 &&
    colDifference !== 0 &&
    Math.abs(rowDifference) !== Math.abs(colDifference)
  ) {
    return null;
  }

  const letters: string[] = [];

  const length =
    Math.max(
      Math.abs(rowDifference),
      Math.abs(colDifference),
    ) + 1;

  for (let i = 0; i < length; i++) {
    const row = start.row + i * rowStep;
    const col = start.col + i * colStep;

    if (!grid[row] || !grid[row][col]) {
      return null;
    }

    letters.push(grid[row][col]);
  }

  return letters.join("");
}

export function inspectWordPools() {
  const stages = [
    { id: "beginner", size: 8 },
    { id: "easy", size: 9 },
    { id: "intermediate", size: 11 },
    { id: "advanced", size: 13 },
    { id: "expert", size: 15 },
    { id: "master", size: 17 },
  ];

  const allWords = new Map<string, string[]>();

  const report = stages.map((stage) => {
    const pool = WORD_POOLS[stage.id];

    const tooLong = pool.filter(
      (word) => word.length > stage.size
    );

    const eligible = pool.filter(
      (word) => word.length <= stage.size
    );

    pool.forEach((word) => {
      const locations = allWords.get(word) || [];
      locations.push(stage.id);
      allWords.set(word, locations);
    });

    return {
      stage: stage.id,
      totalWords: pool.length,
      eligibleWords: eligible.length,
      tooLong,
    };
  });

  const duplicates = [...allWords.entries()]
    .filter(([, locations]) => locations.length > 1)
    .map(([word, locations]) => ({
      word,
      appearsIn: locations,
    }));

  return {
  report,
  duplicates,
  advancedWords: WORD_POOLS.advanced,
  expertWords: WORD_POOLS.expert,
  masterWords: WORD_POOLS.master,
};
}