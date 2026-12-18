import { useEffect, useState } from "react";
import GameScreen from "./components/GameScreen";
import type { Difficulty } from "./lib/wordSearch";

import {
  Sun,
  Moon,
  Play,
  ChevronRight,
  Lock,
  Flame,
  Trophy,
  Settings,
  X,
  Volume2,
  VolumeX,
  Star,
} from "lucide-react";

const difficultyStages = [
  {
    id: "beginner",
    name: "Beginner",
    description: "A proper warm-up.",
    start: 1,
    end: 8,
    size: 8,
    wordCount: 5,
    color: "bg-emerald-500",
  },
  {
    id: "easy",
    name: "Easy",
    description: "Sharpen your searching skills.",
    start: 9,
    end: 16,
    size: 9,
    wordCount: 6,
    color: "bg-blue-500",
  },
  {
    id: "intermediate",
    name: "Intermediate",
    description: "Think carefully. Search thoroughly.",
    start: 17,
    end: 24,
    size: 11,
    wordCount: 7,
    color: "bg-violet-500",
  },
  {
    id: "advanced",
    name: "Advanced",
    description: "Challenge your vocabulary.",
    start: 25,
    end: 32,
    size: 13,
    wordCount: 8,
    color: "bg-orange-500",
  },
  {
    id: "expert",
    name: "Expert",
    description: "Only sharp minds get through.",
    start: 33,
    end: 40,
    size: 15,
    wordCount: 9,
    color: "bg-rose-500",
  },
  {
    id: "master",
    name: "Master",
    description: "The ultimate vocabulary challenge.",
    start: 41,
    end: 50,
    size: 17,
    wordCount: 10,
    color: "bg-amber-500",
  },
];

const difficulties = difficultyStages.flatMap((stage) =>
  Array.from(
    { length: stage.end - stage.start + 1 },
    (_, index) => ({
      id: stage.id,
      levelNumber: stage.start + index,
      name: stage.name,
      description: `Level ${stage.start + index}`,
      size: stage.size,
      wordCount: stage.wordCount,
      color: stage.color,
      unlocked: stage.start + index === 1,
    }),
  ),
);

function App() {

 const [dark, setDark] = useState(
    () => localStorage.getItem("wordvault-theme") === "dark"
  );

const [activeDifficulty, setActiveDifficulty] =
  useState<Difficulty | null>(null);

 const [completedLevels, setCompletedLevels] = useState<number[]>(
  () => {
    try {
      const saved = localStorage.getItem(
        "wordvault-completed-levels"
      );

      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }
);

const [levelStars, setLevelStars] = useState<Record<number, number>>(
  () => {
    try {
      const saved = localStorage.getItem("wordvault-level-stars");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }
);


const [showLevelMap, setShowLevelMap] = useState(false);

const highestUnlockedLevel = (() => {
  const completed = new Set(completedLevels);

  let nextLevel = 1;

  while (
    nextLevel < 50 &&
    completed.has(nextLevel)
  ) {
    nextLevel++;
  }

  return nextLevel;
})();

const currentDifficulty =
  difficulties.find(
    (level) => level.levelNumber === highestUnlockedLevel
  ) ?? difficulties[0]; 

const startGame = (difficulty: Difficulty) => {
  setActiveDifficulty(difficulty);
};

const startNextLevel = () => {
  if (!activeDifficulty) return;

  const currentLevel = activeDifficulty.levelNumber;

  if (!completedLevels.includes(currentLevel)) return;

  const nextLevelNumber = currentLevel + 1;

  if (nextLevelNumber > 50) return;

  const nextDifficulty = difficulties.find(
    (level) => level.levelNumber === nextLevelNumber
  );

  if (nextDifficulty) {
    setActiveDifficulty(nextDifficulty);
  }
};

const handleLevelComplete = (
  levelNumber: number,
  stars: number
) => {
  setCompletedLevels((previous) => {
    const updated = new Set(previous);

    updated.add(levelNumber);

    return [...updated].sort((a, b) => a - b);
  });

  setLevelStars((previous) => ({
    ...previous,
    [levelNumber]: Math.max(
      previous[levelNumber] || 0,
      stars
    ),
  }));
};

  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const [sound, setSound] = useState(
  () => localStorage.getItem("wordvault-sound") !== "off"
);

useEffect(() => {
  localStorage.setItem("wordvault-sound", sound ? "on" : "off");
}, [sound]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("wordvault-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
  localStorage.setItem(
    "wordvault-completed-levels",
    JSON.stringify(completedLevels)
  );
}, [completedLevels]);

useEffect(() => {
  localStorage.setItem(
    "wordvault-level-stars",
    JSON.stringify(levelStars)
  );
}, [levelStars]);

// LEVEL MAP SCREEN
if (showLevelMap) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-lg overflow-hidden bg-[#F8FAFC] px-5 pb-10 pt-6 text-[#111827] dark:bg-black dark:text-white">

      {/* HEADER */}
      <header className="mb-8 flex items-center justify-between">
        <button
          onClick={() => setShowLevelMap(false)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#111]"
        >
          <ChevronRight className="rotate-180" size={20} />
        </button>

        <div className="text-center">
          <p className="text-[10px] font-bold tracking-[0.2em] text-blue-600">
            WORDVAULT
          </p>
          <h1 className="text-lg font-black">Level Map</h1>
        </div>

        <div className="w-10" />
      </header>

      {/* PROGRESS CARD */}
      <section className="mb-10 rounded-2xl bg-[#111] p-5 text-white shadow-xl shadow-black/10">
        <p className="text-xs font-semibold tracking-wider text-white/50">
          YOUR JOURNEY
        </p>

        <div className="mt-2 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black">
              {completedLevels.length}/50
            </h2>
            <p className="mt-1 text-xs text-white/50">
              Levels completed
            </p>
          </div>

          <Trophy className="mb-1 text-blue-400" size={29} />
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-700"
            style={{
              width: `${(completedLevels.length / 50) * 100}%`,
            }}
          />
        </div>
      </section>

      {/* DIFFICULTY STAGES */}
      {difficultyStages.map((stage) => {
        const stageLevels = difficulties.filter(
          (level) => level.id === stage.id
        );

        const stageCompleted = completedLevels.filter(
          (level) =>
            level >= stage.start && level <= stage.end
        ).length;

        // Positions create the winding path.
        const positions = [
          0, 35, 58, 35, 0, -35, -58, -35, 0, 35,
        ];

        return (
          <section key={stage.id} className="mb-12">

            {/* STAGE HEADING */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-9 w-1.5 rounded-full ${stage.color}`}
                />

                <div>
                  <h2 className="text-sm font-black">
                    {stage.name}
                  </h2>

                  <p className="text-[10px] text-gray-400">
                    Levels {stage.start}–{stage.end}
                  </p>
                </div>
              </div>

              <div className="rounded-full bg-black/5 px-3 py-1.5 text-[10px] font-bold text-gray-500 dark:bg-white/10 dark:text-gray-400">
                {stageCompleted}/{stage.end - stage.start + 1}
              </div>
            </div>

            {/* WINDING LEVEL PATH */}
            <div className="relative">

              {/* DOTTED GUIDE LINE */}
              <div className="absolute bottom-8 left-1/2 top-8 -translate-x-1/2 border-l-2 border-dashed border-gray-200 dark:border-white/10" />

              <div className="relative flex flex-col items-center gap-5">

                {stageLevels.map((level, index) => {
                  const isCompleted = completedLevels.includes(
                    level.levelNumber
                  );

                  const isUnlocked =
                    level.levelNumber <= highestUnlockedLevel;

                  const isCurrent =
                    level.levelNumber === highestUnlockedLevel;

                  const earnedStars =
                    levelStars[level.levelNumber] || 0;

                  const offset =
                    positions[index % positions.length];

                  return (
                    <div
                      key={level.levelNumber}
                      className="relative flex w-full justify-center"
                      style={{
                        transform: `translateX(${offset}px)`,
                      }}
                    >

                      <button
                        disabled={!isUnlocked}
                        onClick={() => {
                          setShowLevelMap(false);
                          startGame(level);
                        }}
                        className={`relative flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full border-[3px] transition-all duration-200 active:scale-90 ${
                          isCompleted
                            ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                            : isCurrent
                              ? "border-blue-600 bg-white text-blue-600 shadow-lg shadow-blue-600/20 ring-4 ring-blue-600/10 dark:bg-[#111]"
                              : "border-gray-200 bg-white text-gray-300 dark:border-white/10 dark:bg-[#111] dark:text-gray-600"
                        }`}
                      >

                        {/* LEVEL NUMBER */}
                        <span className="text-xl font-black">
                          {level.levelNumber}
                        </span>

                        {/* STATUS */}
                        {isCompleted ? (
                          <div className="mt-0.5 flex items-center gap-0.5">
                            {[1, 2, 3].map((star) => (
                              <Star
                                key={star}
                                size={10}
                                fill={
                                  star <= earnedStars
                                    ? "currentColor"
                                    : "none"
                                }
                                className={
                                  star <= earnedStars
                                    ? "text-yellow-300"
                                    : "text-white/40"
                                }
                              />
                            ))}
                          </div>
                        ) : isCurrent ? (
                          <span className="mt-0.5 text-[9px] font-black tracking-wider">
                            PLAY
                          </span>
                        ) : (
                          <Lock size={12} className="mt-0.5" />
                        )}

                        {/* CURRENT LEVEL INDICATOR */}
                        {isCurrent && (
                          <span className="absolute -right-2 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white shadow-md">
                            <Play size={11} fill="currentColor" />
                          </span>
                        )}

                      </button>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* STAGE COMPLETION */}
            {stageCompleted === stage.end - stage.start + 1 && (
              <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 py-3 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Trophy size={15} />
                STAGE COMPLETED
              </div>
            )}

          </section>
        );
      })}

      {/* FOOTER */}
      <div className="mt-8 border-t border-black/5 pt-6 text-center dark:border-white/10">
        <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400">
          50 LEVELS. ONE WORD AT A TIME.
        </p>
      </div>

    </main>
  );
}
  

if (activeDifficulty) {
  return (
    <GameScreen
      key={activeDifficulty.levelNumber}
      difficulty={activeDifficulty}
      onBack={() => setActiveDifficulty(null)}
      onComplete={handleLevelComplete}
      onNextLevel={startNextLevel}
      isLastLevel={activeDifficulty.levelNumber === 50}
      soundEnabled={sound}
      darkMode={dark}
    />
  );
}

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] transition-colors dark:bg-black dark:text-white">

      <div className="mx-auto min-h-screen max-w-lg px-5 pb-10 sm:px-7">

        {/* HEADER */}

        <header className="flex items-center justify-between py-6">

  <div className="flex items-center gap-3">
    <img
      src="/wordvault-logo.svg"
      alt="WORDVAULT logo"
      className="h-12 w-12 rounded-xl object-contain"
    />

    <div>
      <h1 className="text-lg font-black tracking-tight">
        WORDVAULT
      </h1>

      <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400">
        UNLOCK YOUR VOCABULARY
      </p>
    </div>
  </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/5 hover:bg-gray-100 dark:border-white/10 dark:hover:bg-white/10"
            aria-label="Settings"
          >
            <Settings size={19} />
          </button>

        </header>

        {/* PLAYER PROGRESS */}

        <section className="mt-7 flex items-center justify-between">

          <div>
            <p className="text-xs font-medium text-gray-400">
              YOUR JOURNEY
            </p>

            <h2 className="mt-1 text-2xl font-black">
              Ready to play?
            </h2>
          </div>

          <div className="rounded-xl border border-black/5 bg-white px-4 py-2 text-right dark:border-white/10 dark:bg-[#0A0A0A]">
            <p className="text-[9px] font-bold tracking-wider text-gray-400">
              PLAYER LEVEL
            </p>
            <p className="text-lg font-black text-blue-600 dark:text-blue-400">
             {String(highestUnlockedLevel).padStart(2, "0")} 
            </p>
          </div>

        </section>

        {/* PROGRESS BAR */}

        <section className="mt-6">
          <div className="mb-2 flex justify-between text-xs">
            <span className="font-semibold">Your progress</span>
            <span className="text-gray-400">
             {completedLevels.length} / 50 levels completed
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-[#202020]">
           <div
  className="h-full rounded-full bg-blue-600 transition-all"
  style={{
    width: `${(completedLevels.length / 50) * 100}%`,
  }}
/>
          </div>
        </section>

        {/* MAIN PLAY CARD */}

        <section className="relative mt-9 overflow-hidden rounded-[28px] bg-[#111111] p-7 text-white sm:p-8">

          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

          <div className="relative z-10">

            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1.5 text-[10px] font-bold tracking-wider text-blue-400">
              <Flame size={13} />
              YOUR NEXT CHALLENGE
            </div>

            <h2 className="mt-7 text-3xl font-black leading-tight">
              Discover the
              <br />
              hidden words.
            </h2>

            <p className="mt-3 max-w-xs text-sm leading-6 text-gray-400">
              Search the grid, find hidden words and put your vocabulary to the test.
            </p>

         <div className="mt-7 flex items-center gap-3">

  <button
    onClick={() => startGame(currentDifficulty)}
    className="flex flex-1 items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-[0.98]"
  >
    <Play size={17} fill="currentColor" />
    PLAY NOW
  </button>

  <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-yellow-400">
    <Trophy size={20} />
  </div>

</div>

          </div>
        </section>

        {/* DAILY CHALLENGE */}

        <section className="mt-8 flex items-center gap-4 rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-[#0A0A0A]">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">
            <Flame size={23} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold">
              Daily Challenge
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              A new puzzle awaits every day.
            </p>
          </div>

          <ChevronRight size={19} className="text-gray-400" />

        </section>

          {/* LEVEL MAP */}
        <section className="mt-8">
  <button
    onClick={() => setShowLevelMap(true)}
    className="flex w-full items-center justify-between rounded-2xl border border-black/5 bg-white p-5 text-left dark:border-white/10 dark:bg-[#0A0A0A]"
  >
    <div>
      <p className="text-sm font-bold">Explore all 50 levels</p>
      <p className="mt-1 text-xs text-gray-400">
        {completedLevels.length} completed · Level {highestUnlockedLevel} unlocked
      </p>
    </div>

    <ChevronRight size={20} />
  </button>
</section>

      
        {/* FOOTER */}

        <footer className="mt-12 border-t border-black/5 pt-6 text-center dark:border-white/10">
          <p className="text-xs font-semibold text-gray-400">
            WORDVAULT
          </p>
          <p className="mt-2 text-[10px] text-gray-400">
            Train your mind. One word at a time.
          </p>
        </footer>

      </div>

      {/* SETTINGS MODAL */}

      {settingsOpen && (

        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center"
          onClick={() => setSettingsOpen(false)}
        >

          <div
            className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-6 dark:border-white/10 dark:bg-[#0A0A0A]"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mb-7 flex items-center justify-between">
              <h2 className="text-lg font-black">Settings</h2>

              <button
                onClick={() => setSettingsOpen(false)}
                className="rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-black/5 py-5 dark:border-white/10">
              <div>
                <p className="text-sm font-bold">Appearance</p>
                <p className="mt-1 text-xs text-gray-400">
                  {dark ? "Dark mode" : "Light mode"}
                </p>
              </div>

              <button
                onClick={() => setDark(!dark)}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 dark:bg-white/10"
              >
                {dark ? <Sun size={19} /> : <Moon size={19} />}
              </button>
            </div>

            <div className="flex items-center justify-between py-5">
              <div>
                <p className="text-sm font-bold">Sound effects</p>
                <p className="mt-1 text-xs text-gray-400">
                  Game interaction sounds
                </p>
              </div>

              <button
                onClick={() => setSound(!sound)}
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  sound
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                    : "bg-gray-100 text-gray-400 dark:bg-white/10"
                }`}
              >
                {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
              </button>
            </div>

            <button
              onClick={() => setSettingsOpen(false)}
              className="mt-4 w-full rounded-xl bg-blue-600 py-4 text-sm font-bold text-white"
            >
              Done
            </button>

          </div>
        </div>

      )}

    </div>
  );
}

export default App;
