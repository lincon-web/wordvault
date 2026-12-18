import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Trophy,
  ArrowRight,
  RotateCcw,
  Flame,
  Star,
} from "lucide-react";
import { motion } from "framer-motion";

import {
  generatePuzzle,
  getSelectedWord,
  type Cell,
  type Difficulty,
} from "../lib/wordSearch";

type GameScreenProps = {
  difficulty: Difficulty;
  onBack: () => void;
  onComplete: (levelNumber: number, stars: number) => void;
  onNextLevel: () => void;
  isLastLevel: boolean;
  soundEnabled: boolean;
  darkMode: boolean;
};

function playGameSound(type: "found" | "complete") {
  try {
    const audio = new AudioContext();

    const notes =
      type === "complete"
        ? [523.25, 659.25, 783.99]
        : [659.25];

    notes.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      const startTime = audio.currentTime + index * 0.13;

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.15, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2);

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.22);
    });

    window.setTimeout(() => {
      void audio.close();
    }, 1000);
  } catch {
    // Sound is optional; the game should continue if audio is unavailable.
  }
}

export default function GameScreen({
  difficulty,
  onBack,
  onComplete,
  onNextLevel,
  isLastLevel,
  soundEnabled,
  darkMode,
}: GameScreenProps) {
  const [puzzle, setPuzzle] = useState(() =>
    generatePuzzle(difficulty)
  );

  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selection, setSelection] = useState<Cell[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bonusPoints, setBonusPoints] = useState(0);
 const baseScore = foundWords.reduce(
  (total, word) => total + word.length * 10,
  0
);

const score = baseScore + bonusPoints;
const maxBaseScore = puzzle.words.reduce(
  (total, word) => total + word.length * 10,
  0
);

const maxBonusScore = puzzle.words.reduce(
  (total, _, index) => total + Math.min(index + 1, 4) * 5,
  0
);

const maxPossibleScore = maxBaseScore + maxBonusScore;

const targetSeconds = difficulty.size * 15;

const stars = !completed
  ? 0
  : score >= maxPossibleScore * 0.9 && seconds <= targetSeconds
    ? 3
    : score >= maxPossibleScore * 0.7
      ? 2
      : 1;

  const selecting = useRef(false);
  const startCell = useRef<Cell | null>(null);
  const completionReported = useRef(false);

useEffect(() => {
  if (completed && !completionReported.current) {
    completionReported.current = true;
    onComplete(difficulty.levelNumber, stars);
  }
}, [completed, difficulty.levelNumber, onComplete, stars]);

  useEffect(() => {
    if (completed) return;

    const interval = window.setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [completed]);

useEffect(() => {
  if (
    puzzle.words.length > 0 &&
    foundWords.length === puzzle.words.length
  ) {
    if (soundEnabled) {
      playGameSound("complete");
    }

    setCompleted(true);
  }
}, [foundWords, puzzle.words.length, soundEnabled]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const remainingSeconds = time % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const getCellFromPointer = (
    event: React.PointerEvent<HTMLDivElement>
  ): Cell | null => {
    const element = document.elementFromPoint(
      event.clientX,
      event.clientY
    );

    const cell = element?.closest("[data-row][data-col]");

    if (!cell) return null;

    return {
      row: Number(cell.getAttribute("data-row")),
      col: Number(cell.getAttribute("data-col")),
    };
  };

  const getLineCells = (
    start: Cell,
    end: Cell
  ): Cell[] => {
    const rowDifference = end.row - start.row;
    const colDifference = end.col - start.col;

    if (
      rowDifference !== 0 &&
      colDifference !== 0 &&
      Math.abs(rowDifference) !== Math.abs(colDifference)
    ) {
      return [];
    }

    const rowStep = Math.sign(rowDifference);
    const colStep = Math.sign(colDifference);

    const length =
      Math.max(
        Math.abs(rowDifference),
        Math.abs(colDifference)
      ) + 1;

    return Array.from({ length }, (_, index) => ({
      row: start.row + index * rowStep,
      col: start.col + index * colStep,
    }));
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const cell = getCellFromPointer(event);

    if (!cell || completed) return;

    event.preventDefault();

    selecting.current = true;
    startCell.current = cell;

    event.currentTarget.setPointerCapture(event.pointerId);
    setSelection([cell]);
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!selecting.current || !startCell.current) return;

    const cell = getCellFromPointer(event);

    if (!cell) return;

    setSelection(
      getLineCells(startCell.current, cell)
    );
  };

  const handlePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!selecting.current || !startCell.current) return;

    const endCell = getCellFromPointer(event);

    selecting.current = false;

    if (endCell) {
      const selected = getSelectedWord(
        puzzle.grid,
        startCell.current,
        endCell
      );

      if (selected) {
        const reversed = selected.split("").reverse().join("");

        const matchedWord = puzzle.words.find(
          (word) =>
            word === selected || word === reversed
        );

      if (matchedWord) {
  if (!foundWords.includes(matchedWord)) {
    if (soundEnabled) {
  playGameSound("found");
}
    setFoundWords((previous) => [
      ...previous,
      matchedWord,
    ]);

    const nextStreak = streak + 1;

    setStreak(nextStreak);

    const bonus = Math.min(nextStreak, 4) * 5;

    setBonusPoints((points) => points + bonus);
  }
} else {
  setStreak(0);
}
      }
    }

    startCell.current = null;
    setSelection([]);
  };

  const foundCells = new Set(
    puzzle.placements
      .filter((placement) =>
        foundWords.includes(placement.word)
      )
      .flatMap((placement) =>
        placement.cells.map(
          (cell) => `${cell.row}-${cell.col}`
        )
      )
  );

  const isSelected = (row: number, col: number) =>
    selection.some(
      (cell) => cell.row === row && cell.col === col
    );

  const restartGame = () => {
    setPuzzle(generatePuzzle(difficulty));
    setFoundWords([]);
    setSelection([]);
    setSeconds(0);
    setStreak(0);
    setBonusPoints(0);
    setCompleted(false);
    completionReported.current = false;
  };

  const progress =
    (foundWords.length / puzzle.words.length) * 100;

  return (
    <main className="mx-auto min-h-screen w-full max-w-lg px-4 pb-8 pt-5">

<header className="mb-7 flex items-center justify-between">

  <button
    onClick={onBack}
    className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-black dark:border-white/20 dark:bg-[#111] dark:text-white"
    aria-label="Return home"
  >
    <ArrowLeft size={19} />
  </button>

  <div className="text-center">
    <p className="text-[10px] font-bold tracking-[0.2em] text-blue-600">
      WORDVAULT
    </p>

    <h1 className="text-sm font-semibold text-gray-900 dark:text-white">
      Level {difficulty.levelNumber} · {difficulty.name}
    </h1>
  </div>

 <div className="flex items-center gap-2">

  <div className="flex items-center gap-1 rounded-full bg-orange-500/10 px-3 py-2 text-xs font-bold text-orange-600 dark:text-orange-400">
    <Flame size={14} />
    {streak}
  </div>

  <div className="rounded-full bg-blue-600/10 px-3 py-2 text-xs font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
    {score} pts
  </div>

  <div className="flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-2 text-xs font-semibold text-gray-900 dark:bg-white/10 dark:text-white">
    <Clock3 size={14} />
    {formatTime(seconds)}
  </div>

</div>

</header>
      
<section className="mb-5">

        <div className="mb-2 flex items-center justify-between">

          <div>
            <p className="text-xs text-black/45 dark:text-white/45">
              LEVEL {difficulty.levelNumber} PROGRESS
            </p>

            <h2 className="mt-1 text-xl font-bold">
              Find the hidden words
            </h2>
          </div>

          <p className="text-sm font-semibold">
            {foundWords.length}/{puzzle.words.length}
          </p>

        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

      </section>

      <section className="mb-5 rounded-2xl border border-black/10 bg-white p-2 shadow-sm dark:border-white/10 dark:bg-[#111] sm:p-3">

        <div
          className="grid select-none gap-[3px] touch-none"
          style={{
            gridTemplateColumns: `repeat(${difficulty.size}, minmax(0, 1fr))`,
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >

          {puzzle.grid.map((row, rowIndex) =>
            row.map((letter, colIndex) => {
              const selected = isSelected(rowIndex, colIndex);

              const found = foundCells.has(
                `${rowIndex}-${colIndex}`
              );

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  data-row={rowIndex}
                  data-col={colIndex}
                  className={`flex aspect-square items-center justify-center rounded-[3px] text-[clamp(8px,3.1vw,14px)] font-bold transition-colors ${
                    selected
                      ? "bg-blue-600 text-white"
                      : found
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                        : "bg-black/[0.035] text-black/80 dark:bg-white/[0.06] dark:text-white/80"
                  }`}
                >
                  {letter}
                </div>
              );
            })
          )}

        </div>

      </section>

<section className="mb-6">
  <div className="mb-3 flex items-center justify-between">
    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
      Words to find
    </h3>

    <span className="text-xs text-gray-500 dark:text-gray-400">
      {puzzle.words.length} words
    </span>
  </div>

  <div className="flex flex-wrap gap-2">
    {puzzle.words.map((word) => {
      const found = foundWords.includes(word);

      return (
        <span
          key={word}
          className="rounded-lg border px-3 py-2 text-sm font-bold transition-colors"
          style={{
            color: found
              ? darkMode
                ? "#60A5FA"
                : "#2563EB"
              : darkMode
                ? "#FFFFFF"
                : "#111827",

            backgroundColor: darkMode
              ? found
                ? "#172554"
                : "#1A1A1A"
              : found
                ? "#EFF6FF"
                : "#FFFFFF",

            borderColor: darkMode
              ? found
                ? "#1D4ED8"
                : "#333333"
              : "#E5E7EB",

            textDecoration: found ? "line-through" : "none",

            opacity: found ? 0.7 : 1,
          }}
        >
          {word}
        </span>
      );
    })}
  </div>
</section>
      

      {completed && (

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm"
        >

          <div className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-7 text-center text-gray-900 shadow-2xl dark:border-white/10 dark:bg-[#171717] dark:text-white">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/10 text-blue-600">
              <Trophy size={30} />
            </div>

            <p className="text-xs font-bold tracking-widest text-blue-600">
              LEVEL {difficulty.levelNumber} COMPLETED
            </p>

           <p className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
  {stars === 3
    ? "Outstanding!"
    : stars === 2
      ? "Well Played!"
      : "Excellent!"}
</p>

<div className="mt-3 flex justify-center gap-2">
  {[1, 2, 3].map((star) => (
    <Star
      key={star}
      size={32}
      fill={star <= stars ? "currentColor" : "none"}
      className={
        star <= stars
          ? "text-yellow-500"
          : "text-black/15 dark:text-white/15"
      }
    />
  ))}
</div>

<p className="mt-2 text-xs font-semibold text-black/40 dark:text-white/40">
  {stars === 3
    ? "Perfect performance"
    : stars === 2
      ? "Great effort. Keep improving."
      : "Level completed. Aim higher next time."}
</p> 

            <p className="mt-2 text-sm text-black/50 dark:text-white/50">
              You found every hidden word in {formatTime(seconds)}.
            </p> 
             
             <div className="mt-6 rounded-xl border border-blue-600/20 bg-blue-50 p-4 dark:bg-blue-950/40">

  <p className="text-xs font-bold tracking-widest text-blue-600">
    YOUR FINAL SCORE
  </p>

  <p className="mt-1 text-3xl font-black text-blue-600">
    {score.toLocaleString()} 
    <span className="ml-1 text-sm">PTS</span>
  </p>

</div>
            <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-[#222]">
              <p className="text-xs text-black/50 dark:text-white/50">
                YOUR NEXT DESTINATION
              </p>

              <p className="mt-1 text-xl font-black">
                {isLastLevel
                  ? "WORDVAULT MASTER"
                  : `Level ${difficulty.levelNumber + 1}`}
              </p>
            </div>
            
{difficulty.levelNumber < 50 && (
              <button
                onClick={onNextLevel}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-[0.98]"
              >
                Next Level
                <ArrowRight size={18} />
              </button>
            )}

            <button
              onClick={restartGame}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-black/60 dark:text-white/60"
            >
              <RotateCcw size={15} />
              Play Again
            </button>

            <button
              onClick={onBack}
              className="mt-1 w-full rounded-xl py-3 text-sm font-semibold text-black/60 dark:text-white/60"
            >
              Return Home
            </button>

          </div>

        </motion.div>
      )}

    </main>
  );
}