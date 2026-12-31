import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  Square,
  XCircle,
} from 'lucide-react';
import { QUIZ_BANK, QuizQuestion } from '../data/quizBank';
import { ScrollNavControls } from './ScrollNavControls';
import { AppHeader } from './AppHeader';
import { AppTitleBanner } from './AppTitleBanner';
import { MainNavGrid, MainSection } from './MainNavGrid';

interface QuizModuleProps {
  onBack: () => void;
  onNavigate: (dest: Exclude<MainSection, 'home'>) => void;
  onExitToLessons: () => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
}

interface GeneratedQuizItem {
  id: string;
  source: QuizQuestion['source'];
  category: string;
  question: string;
  options: [string, string, string, string, string];
  correctIndices: number[];
  explanation: string;
  referenceNote: string;
}

type QuizStatus = 'ready' | 'running' | 'paused' | 'submitted' | 'expired';

const OPTION_LETTERS = ['a', 'b', 'c', 'd', 'e'] as const;
const TOTAL_ITEMS = 18;
const SINGLE_CORRECT_COUNT = 13; // ~70% (72.2%)
const MULTI_CORRECT_COUNT = 5; // ~30% (27.8%)
const MAX_SCORE = TOTAL_ITEMS * 5; // 90 puncte (+ 1 p din oficiu la notă)

const NUANCED_CATEGORY_HINTS = [
  'cultism',
  'paronim',
  'contamin',
  'contradic',
  'etimologi',
  'hipercorect',
  'prepozi',
  'sintax',
  'acord',
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildItemWithShuffledOptions(q: QuizQuestion): GeneratedQuizItem {
  const indexed = q.options.map((text, originalIdx) => ({
    text,
    isCorrect: q.correctIndices.includes(originalIdx),
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndices: number[] = [];
  shuffled.forEach((opt, idx) => {
    if (opt.isCorrect) newCorrectIndices.push(idx);
  });

  return {
    id: q.id,
    source: q.source,
    category: q.category,
    question: q.question,
    options: shuffled.map((o) => o.text) as [string, string, string, string, string],
    correctIndices: newCorrectIndices,
    explanation: q.explanation,
    referenceNote: q.referenceNote,
  };
}

function generateQuizSet(recentlyUsedIds: Set<string>): {
  items: GeneratedQuizItem[];
  usedIds: string[];
} {
  const singlePool = QUIZ_BANK.filter((q) => q.correctIndices.length === 1);
  const multiPool = QUIZ_BANK.filter((q) => q.correctIndices.length === 2);

  const pickFromPool = (pool: QuizQuestion[], count: number): QuizQuestion[] => {
    const unseen = shuffleArray(pool.filter((q) => !recentlyUsedIds.has(q.id)));
    const seen = shuffleArray(pool.filter((q) => recentlyUsedIds.has(q.id)));
    const combined = [...unseen, ...seen];
    return combined.slice(0, count);
  };

  const selectedSingles = pickFromPool(singlePool, SINGLE_CORRECT_COUNT);
  const selectedMultis = pickFromPool(multiPool, MULTI_CORRECT_COUNT);

  const combined = shuffleArray([...selectedSingles, ...selectedMultis]).map(
    buildItemWithShuffledOptions
  );

  return {
    items: combined,
    usedIds: combined.map((i) => i.id),
  };
}

/**
 * Calculează dinamic timpul maxim de rezolvare (în secunde) pe baza
 * lungimii textului, a numărului de variante corecte și a dificultății categoriei.
 */
function calculateDynamicTimeLimitSeconds(items: GeneratedQuizItem[]): number {
  let totalSeconds = 0;

  for (const item of items) {
    const isMulti = item.correctIndices.length === 2;
    const textCombined = `${item.question} ${item.options.join(' ')}`;
    const wordCount = textCombined
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    const baseSeconds = isMulti ? 46 : 30;
    const readingSeconds = wordCount * (isMulti ? 0.42 : 0.34);

    const catLower = item.category.toLowerCase();
    const isNuanced = NUANCED_CATEGORY_HINTS.some((kw) => catLower.includes(kw));
    const difficultyBonus = isNuanced ? 7 : 0;

    totalSeconds += baseSeconds + readingSeconds + difficultyBonus;
  }

  // Rotunjire la cel mai apropiat minut superior, încadrat realist pentru 18 itemi
  const minutes = Math.min(25, Math.max(10, Math.ceil(totalSeconds / 60)));
  return minutes * 60;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function scoreQuizItem(
  selected: number[],
  correctIndices: number[]
): {
  points: number;
  status: 'correct' | 'partial' | 'wrong';
} {
  if (selected.length === 0) {
    return { points: 0, status: 'wrong' };
  }

  const hasWrongOption = selected.some((idx) => !correctIndices.includes(idx));
  if (hasWrongOption) {
    return { points: 0, status: 'wrong' };
  }

  if (correctIndices.length === 1) {
    if (selected.length === 1 && selected[0] === correctIndices[0]) {
      return { points: 5, status: 'correct' };
    }
    return { points: 0, status: 'wrong' };
  }

  if (selected.length === 2 && correctIndices.every((c) => selected.includes(c))) {
    return { points: 5, status: 'correct' };
  }

  if (selected.length === 1 && correctIndices.includes(selected[0])) {
    return { points: 2.5, status: 'partial' };
  }

  return { points: 0, status: 'wrong' };
}

function formatPoints(value: number): string {
  return value.toString().replace('.', ',');
}

function formatGrade(pointsOutOf90: number): string {
  const grade = Math.min(10, Math.max(1, pointsOutOf90 / 10 + 1));
  return grade.toFixed(2).replace('.', ',');
}

function jumpToElement(el: HTMLElement | null) {
  if (!el) return;
  const headerOffset = 64;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
}

interface QuizSummaryData {
  totalPoints: number;
  fullCount: number;
  partialCount: number;
  wrongCount: number;
  answeredTotal: number;
  answeredSingle: number;
  answeredMulti: number;
  singleCorrectCount: number;
  multiCorrectCount: number;
  singleTotal: number;
  multiTotal: number;
  details: Array<{
    item: GeneratedQuizItem;
    selected: number[];
    points: number;
    status: 'correct' | 'partial' | 'wrong';
  }>;
}

function computeQuizSummary(
  items: GeneratedQuizItem[],
  answers: Record<string, number[]>
): QuizSummaryData {
  let totalPoints = 0;
  let fullCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  let answeredTotal = 0;
  let answeredSingle = 0;
  let answeredMulti = 0;
  let singleCorrectCount = 0;
  let multiCorrectCount = 0;
  let singleTotal = 0;
  let multiTotal = 0;

  const details = items.map((item) => {
    const isMulti = item.correctIndices.length === 2;
    if (isMulti) multiTotal += 1;
    else singleTotal += 1;

    const selected = answers[item.id] ?? [];
    if (selected.length > 0) {
      answeredTotal += 1;
      if (isMulti) answeredMulti += 1;
      else answeredSingle += 1;
    }

    const evalResult = scoreQuizItem(selected, item.correctIndices);
    totalPoints += evalResult.points;

    if (evalResult.status === 'correct') {
      fullCount += 1;
      if (isMulti) multiCorrectCount += 1;
      else singleCorrectCount += 1;
    } else if (evalResult.status === 'partial') {
      partialCount += 1;
    } else {
      wrongCount += 1;
    }

    return {
      item,
      selected,
      ...evalResult,
    };
  });

  return {
    totalPoints,
    fullCount,
    partialCount,
    wrongCount,
    answeredTotal,
    answeredSingle,
    answeredMulti,
    singleCorrectCount,
    multiCorrectCount,
    singleTotal,
    multiTotal,
    details,
  };
}

export const QuizModule: React.FC<QuizModuleProps> = ({
  onBack,
  onNavigate,
  onExitToLessons,
  isDark,
  onSetDark,
}) => {
  const recentlyUsedRef = useRef<Set<string>>(new Set());
  const quizContentRef = useRef<HTMLDivElement | null>(null);

  const initialState = useMemo(() => {
    const gen = generateQuizSet(recentlyUsedRef.current);
    gen.usedIds.forEach((id) => recentlyUsedRef.current.add(id));
    const limitSeconds = calculateDynamicTimeLimitSeconds(gen.items);
    return { items: gen.items, limitSeconds };
  }, []);

  const [quizItems, setQuizItems] = useState<GeneratedQuizItem[]>(initialState.items);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState<number>(initialState.limitSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(initialState.limitSeconds);
  const [quizStatus, setQuizStatus] = useState<QuizStatus>('ready');
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [limitNoticeId, setLimitNoticeId] = useState<string | null>(null);
  const [resultFilter, setResultFilter] = useState<'all' | 'mistakes'>('all');
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<
    'lessons' | Exclude<MainSection, 'home'> | null
  >(null);
  const [postFeedbackExitTarget, setPostFeedbackExitTarget] = useState<
    'lessons' | Exclude<MainSection, 'home'> | null
  >(null);

  useEffect(() => {
    const id = window.setTimeout(() => jumpToElement(quizContentRef.current), 30);
    return () => window.clearTimeout(id);
  }, []);

  // Cronometru live cât timp testul se află în desfășurare
  useEffect(() => {
    if (quizStatus !== 'running') return;

    const timerId = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [quizStatus]);

  // Finalizare automată la expirarea timpului
  useEffect(() => {
    if (quizStatus !== 'running' || remainingSeconds > 0) return;

    setQuizStatus('expired');
    setLimitNoticeId(null);
    const scrollId = window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
    return () => window.clearTimeout(scrollId);
  }, [quizStatus, remainingSeconds]);

  const summary = useMemo(
    () => computeQuizSummary(quizItems, answers),
    [answers, quizItems]
  );

  const isFinished = quizStatus === 'submitted' || quizStatus === 'expired';
  const isInProgress = quizStatus === 'running' || quizStatus === 'paused';
  const isLastThreeMinutes = quizStatus === 'running' && remainingSeconds <= 180;
  const allocatedMinutes = Math.round(timeLimitSeconds / 60);
  const elapsedSeconds = Math.max(0, timeLimitSeconds - remainingSeconds);

  const handleStartQuiz = () => {
    setQuizStatus('running');
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleStopQuiz = () => {
    if (quizStatus !== 'running') return;
    setQuizStatus('paused');
    setLimitNoticeId(null);
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleResumeQuiz = () => {
    if (quizStatus !== 'paused' || remainingSeconds <= 0) return;
    setQuizStatus('running');
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleToggleOption = (itemId: string, optionIdx: number) => {
    if (quizStatus !== 'running') return;

    const current = answers[itemId] ?? [];
    if (current.includes(optionIdx)) {
      setLimitNoticeId(null);
      setAnswers((prev) => ({
        ...prev,
        [itemId]: (prev[itemId] ?? []).filter((idx) => idx !== optionIdx),
      }));
      return;
    }

    if (current.length >= 2) {
      setLimitNoticeId(itemId);
      return;
    }

    setLimitNoticeId(null);
    setAnswers((prev) => {
      const prevList = prev[itemId] ?? [];
      if (prevList.includes(optionIdx) || prevList.length >= 2) return prev;
      return {
        ...prev,
        [itemId]: [...prevList, optionIdx].sort((a, b) => a - b),
      };
    });
  };

  const handleRegenerate = () => {
    if (recentlyUsedRef.current.size >= QUIZ_BANK.length - TOTAL_ITEMS) {
      recentlyUsedRef.current.clear();
    }
    const gen = generateQuizSet(recentlyUsedRef.current);
    gen.usedIds.forEach((id) => recentlyUsedRef.current.add(id));
    const newLimit = calculateDynamicTimeLimitSeconds(gen.items);

    setQuizItems(gen.items);
    setTimeLimitSeconds(newLimit);
    setRemainingSeconds(newLimit);
    setAnswers({});
    setQuizStatus('ready');
    setLimitNoticeId(null);
    setResultFilter('all');
    setPostFeedbackExitTarget(null);
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleSubmit = () => {
    setQuizStatus('submitted');
    setLimitNoticeId(null);
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleRequestExitToLessons = () => {
    if (isInProgress) {
      setPendingDestination('lessons');
      setShowExitWarning(true);
    } else {
      onExitToLessons();
    }
  };

  const handleConfirmExit = () => {
    const dest = pendingDestination ?? 'lessons';
    setShowExitWarning(false);
    setPendingDestination(null);
    setLimitNoticeId(null);
    setResultFilter('all');
    setPostFeedbackExitTarget(dest);
    setQuizStatus('submitted');
    window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
  };

  const handleProceedAfterFeedback = () => {
    const target = postFeedbackExitTarget;
    setPostFeedbackExitTarget(null);
    if (target && target !== 'lessons') {
      onNavigate(target);
    } else {
      onExitToLessons();
    }
  };

  const handleNavClick = (dest: Exclude<MainSection, 'home'>) => {
    if (dest === 'quiz') {
      window.setTimeout(() => jumpToElement(quizContentRef.current), 20);
      return;
    }
    if (isInProgress) {
      setPendingDestination(dest);
      setShowExitWarning(true);
      return;
    }
    onNavigate(dest);
  };

  const answeredDetails = useMemo(
    () => summary.details.filter((d) => d.selected.length > 0),
    [summary.details]
  );

  const answeredMistakesCount = useMemo(
    () => answeredDetails.filter((d) => d.status !== 'correct').length,
    [answeredDetails]
  );

  const pausedAnsweredDetails = quizStatus === 'paused' ? answeredDetails : [];

  const displayedDetails = useMemo(() => {
    if (quizStatus === 'paused') return pausedAnsweredDetails;
    if (!isFinished) return [];
    if (resultFilter === 'mistakes') {
      return answeredDetails.filter((d) => d.status !== 'correct');
    }
    return answeredDetails;
  }, [answeredDetails, isFinished, pausedAnsweredDetails, quizStatus, resultFilter]);

  const renderSummaryCard = (mode: 'paused' | 'submitted' | 'expired') => {
    const heading =
      mode === 'paused'
        ? 'Bilanț intermediar'
        : mode === 'expired'
        ? 'Timp expirat — Bilanț final'
        : 'Bilanț final';

    const gradeStr = formatGrade(summary.totalPoints);
    const pointsPartStr = (summary.totalPoints / 10).toFixed(2).replace('.', ',');

    return (
      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#EBE5DA] dark:border-[#2C2722]">
          <div>
            <p className="uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
              {heading}
            </p>
            <p className="font-serif font-semibold text-[#7C1D26] dark:text-[#E06C78] mt-1 tabular-nums">
              {formatPoints(summary.totalPoints)} / {MAX_SCORE} puncte
            </p>
          </div>

          <div className="sm:text-right tabular-nums">
            <p className="uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
              Nota finală (+1 p oficiu)
            </p>
            <p className="font-serif font-bold text-[#14532D] dark:text-[#6EE7B7] mt-1">
              {gradeStr} / 10{' '}
              <span className="font-normal text-[#57534E] dark:text-[#B8B0A4]">
                ({pointsPartStr} + 1,00)
              </span>
            </p>
          </div>
        </div>

        {/* Numărul de itemi rezolvați pe tipuri */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
          <div className="rounded-md bg-[#FBF9F5] dark:bg-[#25211D] border border-[#EBE5DA] dark:border-[#332D27] px-4 py-3 space-y-1">
            <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
              Cu un singur răspuns corect
            </p>
            <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify">
              Rezolvați: <strong>{summary.answeredSingle} / {summary.singleTotal}</strong>{' '}
              · Corecți: <strong className="text-[#14532D] dark:text-[#6EE7B7]">{summary.singleCorrectCount}</strong>
            </p>
          </div>

          <div className="rounded-md bg-[#FBF9F5] dark:bg-[#25211D] border border-[#EBE5DA] dark:border-[#332D27] px-4 py-3 space-y-1">
            <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
              Cu două răspunsuri corecte
            </p>
            <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify">
              Rezolvați: <strong>{summary.answeredMulti} / {summary.multiTotal}</strong>{' '}
              · Corecți integral: <strong className="text-[#14532D] dark:text-[#6EE7B7]">{summary.multiCorrectCount}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#44403C] dark:text-[#D6CFC4] tabular-nums">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#6EE7B7]" aria-hidden="true" />
            <span>Corecte integral (5 p): {summary.fullCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#92400E] dark:text-[#FCD34D]" aria-hidden="true" />
            <span>Parțiale (2,5 p): {summary.partialCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
            <span>Greșite / necompletate (0 p): {summary.wrongCount}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EBE5DA] dark:border-[#2C2722] text-[#57534E] dark:text-[#B8B0A4] tabular-nums">
          <span>
            Scurși: <strong className="text-[#1C1917] dark:text-[#F5F2EB]">{formatTimer(elapsedSeconds)}</strong>
          </span>
          <span>
            Rămași: <strong className="text-[#7C1D26] dark:text-[#F09BA3]">{formatTimer(remainingSeconds)}</strong>
          </span>
        </div>

        {mode === 'paused' && (
          <div className="pt-4 border-t border-[#DED7CA] dark:border-[#332D27] space-y-3">
            <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB] text-justify">
              Sesiunea nu a ajuns la final. Doriți să continuați de unde ați rămas,
              păstrând bifele anterioare, punctajul acumulat și minutele rămase?
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Finalizează</span>
              </button>
              <button
                type="button"
                onClick={handleResumeQuiz}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[42px]"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Continuă</span>
              </button>
            </div>
          </div>
        )}

        {mode === 'submitted' && postFeedbackExitTarget && (
          <div className="pt-4 border-t border-[#DED7CA] dark:border-[#332D27] flex flex-wrap items-center justify-between gap-3">
            <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify flex-1 min-w-[220px]">
              Sesiunea a fost oprită. Consultați mai jos punctajul și explicațiile
              itemilor rezolvați înainte de a părăsi pagina.
            </p>
            <button
              type="button"
              onClick={handleProceedAfterFeedback}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <span>
                {postFeedbackExitTarget === 'lessons'
                  ? 'Continuă spre lecții'
                  : 'Continuă spre secțiune'}
              </span>
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors">
      {/* Header without search bar, DOOM3, test number or answered count */}
      <AppHeader
        onGoHome={onBack}
        isDark={isDark}
        onSetDark={onSetDark}
        hideSearchAndDoom={true}
      />

      {/* Floating Timer: ONLY digits and stop icon (turns red in last 3 minutes) */}
      {quizStatus === 'running' && (
        <div
          className={`fixed top-16 right-2 sm:right-4 z-30 inline-flex items-center gap-2 px-3 py-2 rounded-md border shadow-md transition-colors tabular-nums ${
            isLastThreeMinutes
              ? 'bg-[#B91C1C] dark:bg-[#DC2626] border-[#7F1D1D] dark:border-[#FCA5A5] text-white'
              : 'bg-white/95 dark:bg-[#1D1A17]/95 border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB]'
          }`}
          role="timer"
          aria-live="off"
        >
          <span className="font-semibold tracking-wide">
            {formatTimer(remainingSeconds)}
          </span>
          <button
            type="button"
            onClick={handleStopQuiz}
            aria-label="Stop"
            title="Stop"
            className={`inline-flex items-center justify-center p-1.5 rounded border transition-colors cursor-pointer ${
              isLastThreeMinutes
                ? 'bg-white text-[#991B1B] border-white hover:bg-[#FEF2F2]'
                : 'bg-[#7C1D26] dark:bg-[#9E2A35] text-white border-[#64151D] dark:border-[#B23B46] hover:bg-[#64151D] dark:hover:bg-[#85222C]'
            }`}
          >
            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Floating compact "Alt test" button once expired or submitted */}
      {isFinished && (
        <button
          type="button"
          onClick={handleRegenerate}
          className="fixed top-16 right-2 sm:right-4 z-30 inline-flex items-center gap-1.5 px-3 py-2 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] border border-[#64151D] dark:border-[#B23B46] rounded-md shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
        >
          <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Alt test</span>
        </button>
      )}

      <main className="max-w-5xl mx-auto px-4 sm:px-8 pb-8">
        <AppTitleBanner compact />

        <div className="pb-5 mb-5 border-b border-[#DED7CA] dark:border-[#332D27]">
          <MainNavGrid activeSection="quiz" onNavigate={handleNavClick} />
        </div>

        {/* Centered Section Title */}
        <div
          ref={quizContentRef}
          className="scroll-mt-20 pb-5 text-center border-b border-[#DED7CA] dark:border-[#332D27]"
        >
          <h2 className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB] text-center">
            Teste
          </h2>
        </div>

        {/* Start Box: detailed prompt, grading scheme, rules, dynamic max time */}
        {quizStatus === 'ready' && (
          <section className="mt-6 bg-white dark:bg-[#1D1A17] border border-[#7C1D26]/35 dark:border-[#E06C78]/35 rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EBE5DA] dark:border-[#2C2722]">
              <span className="font-serif font-semibold text-[#7C1D26] dark:text-[#F09BA3]">
                Test cronometrat
              </span>
              <span className="inline-flex items-center gap-2 font-semibold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
                <Clock className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
                <span>Timp maxim alocat: {allocatedMinutes} min</span>
              </span>
            </div>

            <div className="space-y-4 leading-relaxed">
              <div className="space-y-1">
                <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Cerința detaliată
                </p>
                <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify">
                  Citiți cu atenție fiecare dintre cei {TOTAL_ITEMS} itemi și bifați
                  varianta sau variantele corecte (una ori cel mult două din cinci),
                  conform normei literare actuale și DOOM 3. Setul generat cuprinde{' '}
                  {summary.singleTotal} itemi cu un singur răspuns corect și{' '}
                  {summary.multiTotal} itemi cu două răspunsuri corecte.
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Baremul de evaluare
                </p>
                <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify">
                  Fiecare item rezolvat integral valorează 5 puncte (total maxim{' '}
                  {MAX_SCORE} puncte). Pentru itemii cu două variante corecte se acordă
                  2,5 puncte parțial dacă bifați doar una dintre ele. Orice variantă
                  greșită bifată anulează punctajul acelui item (0 puncte). La calculul
                  notei finale se adaugă 1 punct din oficiu (punctaj împărțit la 10, plus
                  1,00 din oficiu).
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Regulile de desfășurare
                </p>
                <p className="text-[#44403C] dark:text-[#D6CFC4] text-justify">
                  Limita temporală ({allocatedMinutes} minute) a fost calculată dinamic în
                  funcție de complexitatea și întinderea celor {TOTAL_ITEMS} itemi
                  generați. Puteți apăsa butonul Stop oricând pentru a vedea bilanțul
                  intermediar și a decide dacă reluați cu bifele, punctajul și minutele
                  păstrate. În ultimele 3 minute, cronometrul flotant se înroșește ca
                  avertizare; la expirarea timpului sau la apăsarea butonului „Punctaj
                  explicat” apar bilanțul final și explicațiile.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EBE5DA] dark:border-[#2C2722] flex justify-center">
              <button
                type="button"
                onClick={handleStartQuiz}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Începe</span>
              </button>
            </div>
          </section>
        )}

        {/* Paused Intermediate Summary & Automatic Feedback */}
        {quizStatus === 'paused' && (
          <div className="mt-6 space-y-8">
            {renderSummaryCard('paused')}

            <div className="border-b border-[#DED7CA] dark:border-[#332D27] pb-4">
              <h3 className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                Răspunsuri explicate (itemi rezolvați: {pausedAnsweredDetails.length} / {TOTAL_ITEMS})
              </h3>
              <p className="text-[#57534E] dark:text-[#B8B0A4] mt-1 text-justify">
                Sunt afișate exclusiv explicațiile itemilor completați până la ultimul
                pas. Răspunsurile celorlalți itemi nu sunt divulgate.
              </p>
            </div>

            {pausedAnsweredDetails.length === 0 ? (
              <div className="p-6 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-[#57534E] dark:text-[#B8B0A4]">
                Nu ați bifat încă niciun item. Apăsați „Continuă” pentru a relua sau
                „Finalizează” pentru bilanț.
              </div>
            ) : (
              <div className="space-y-6">
                {pausedAnsweredDetails.map(({ item, selected, points, status }) => {
                  const itemNumber =
                    quizItems.findIndex((q) => q.id === item.id) + 1;
                  const correctLetters = item.correctIndices
                    .map((idx) => `${OPTION_LETTERS[idx]})`)
                    .join(' și ');
                  const userLetters = selected
                    .map((idx) => `${OPTION_LETTERS[idx]})`)
                    .join(', ');

                  return (
                    <article
                      key={item.id}
                      className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[#57534E] dark:text-[#B8B0A4]">
                          <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
                            Itemul {itemNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>

                        <div
                          className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${
                            status === 'correct'
                              ? 'text-[#14532D] dark:text-[#6EE7B7]'
                              : status === 'partial'
                              ? 'text-[#92400E] dark:text-[#FCD34D]'
                              : 'text-[#991B1B] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {status === 'correct' && (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          {status === 'partial' && (
                            <AlertCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                          {status === 'wrong' && (
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>
                            {status === 'correct'
                              ? `Corect · ${formatPoints(points)} p`
                              : status === 'partial'
                              ? `Parțial · ${formatPoints(points)} p`
                              : `Greșit · 0 p`}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-medium leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                        {item.question}
                      </h4>

                      <div className="space-y-1.5">
                        {item.options.map((optText, idx) => {
                          const isCorrectOpt = item.correctIndices.includes(idx);
                          const isSelectedOpt = selected.includes(idx);

                          let rowStyle =
                            'bg-[#FBF9F5] dark:bg-[#25211D] border-[#EBE5DA] dark:border-[#332D27] text-[#44403C] dark:text-[#D6CFC4]';
                          if (isCorrectOpt) {
                            rowStyle =
                              'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#A7F3D0] dark:border-[#047857] text-[#14532D] dark:text-[#A7F3D0] font-medium';
                          } else if (isSelectedOpt && !isCorrectOpt) {
                            rowStyle =
                              'bg-[#FEF2F2] dark:bg-[#7F1D1D]/35 border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FECACA]';
                          }

                          return (
                            <div
                              key={idx}
                              className={`flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-md border ${rowStyle}`}
                            >
                              <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                                <span className="font-semibold shrink-0">
                                  {OPTION_LETTERS[idx]})
                                </span>
                                <span className="flex-1 min-w-0 break-words leading-relaxed text-justify">
                                  {optText}
                                </span>
                              </div>
                              <span className="shrink-0 pt-0.5 font-medium">
                                {isCorrectOpt && isSelectedOpt
                                  ? 'Corect · Ales'
                                  : isCorrectOpt
                                  ? 'Variantă corectă'
                                  : isSelectedOpt
                                  ? 'Ales greșit'
                                  : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-md p-4 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#57534E] dark:text-[#B8B0A4]">
                          <span>
                            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                              Răspuns:
                            </strong>{' '}
                            {correctLetters}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                              Selecția ta:
                            </strong>{' '}
                            {userLetters}
                          </span>
                        </div>
                        <p className="text-[#292524] dark:text-[#E7E2D8] leading-relaxed pt-1 text-justify">
                          {item.explanation}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Final Score & Explained Solutions */}
        {isFinished && (
          <div className="mt-6 space-y-8">
            {renderSummaryCard(quizStatus === 'expired' ? 'expired' : 'submitted')}

            {/* Solutions Heading & Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DED7CA] dark:border-[#332D27] pb-4">
              <div className="min-w-0">
                <h3 className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Răspunsuri explicate (itemi rezolvați: {answeredDetails.length} / {TOTAL_ITEMS})
                </h3>
                <p className="text-[#57534E] dark:text-[#B8B0A4] mt-1 text-justify">
                  Sunt afișate exclusiv explicațiile itemilor parcurși până la ultimul
                  pas. Răspunsurile celorlalți itemi nu sunt divulgate.
                </p>
              </div>

              {answeredDetails.length > 0 && (
                <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] dark:bg-[#1D1A17] rounded-md border border-[#DED7CA] dark:border-[#332D27] self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setResultFilter('all')}
                    className={`px-3 py-1.5 font-medium rounded text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      resultFilter === 'all'
                        ? 'bg-white dark:bg-[#2C2722] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                        : 'text-[#57534E] dark:text-[#B8B0A4] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                    }`}
                  >
                    Rezolvați ({answeredDetails.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResultFilter('mistakes')}
                    className={`px-3 py-1.5 font-medium rounded text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      resultFilter === 'mistakes'
                        ? 'bg-white dark:bg-[#2C2722] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                        : 'text-[#57534E] dark:text-[#B8B0A4] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                    }`}
                  >
                    Greșeli ({answeredMistakesCount})
                  </button>
                </div>
              )}
            </div>

            {/* Explained Items List */}
            {displayedDetails.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-[#57534E] dark:text-[#B8B0A4]">
                {answeredDetails.length === 0
                  ? 'Nu ați bifat niciun item în această sesiune. Răspunsurile și explicațiile celorlalți itemi nu sunt afișate.'
                  : 'Felicitări! Ați răspuns corect integral la toți itemii rezolvați.'}
              </div>
            ) : (
              <div className="space-y-6">
                {displayedDetails.map(({ item, selected, points, status }) => {
                  const itemNumber =
                    quizItems.findIndex((q) => q.id === item.id) + 1;
                  const correctLetters = item.correctIndices
                    .map((idx) => `${OPTION_LETTERS[idx]})`)
                    .join(' și ');
                  const userLetters =
                    selected.length > 0
                      ? selected.map((idx) => `${OPTION_LETTERS[idx]})`).join(', ')
                      : 'Niciuna';

                  return (
                    <article
                      key={item.id}
                      className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[#57534E] dark:text-[#B8B0A4]">
                          <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
                            Itemul {itemNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>

                        <div
                          className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${
                            status === 'correct'
                              ? 'text-[#14532D] dark:text-[#6EE7B7]'
                              : status === 'partial'
                              ? 'text-[#92400E] dark:text-[#FCD34D]'
                              : 'text-[#991B1B] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {status === 'correct' && (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          {status === 'partial' && (
                            <AlertCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                          {status === 'wrong' && (
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>
                            {status === 'correct'
                              ? `Corect · ${formatPoints(points)} p`
                              : status === 'partial'
                              ? `Parțial · ${formatPoints(points)} p`
                              : `Greșit · 0 p`}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-medium leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                        {item.question}
                      </h4>

                      <div className="space-y-1.5">
                        {item.options.map((optText, idx) => {
                          const isCorrectOpt = item.correctIndices.includes(idx);
                          const isSelectedOpt = selected.includes(idx);

                          let rowStyle =
                            'bg-[#FBF9F5] dark:bg-[#25211D] border-[#EBE5DA] dark:border-[#332D27] text-[#44403C] dark:text-[#D6CFC4]';
                          if (isCorrectOpt) {
                            rowStyle =
                              'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#A7F3D0] dark:border-[#047857] text-[#14532D] dark:text-[#A7F3D0] font-medium';
                          } else if (isSelectedOpt && !isCorrectOpt) {
                            rowStyle =
                              'bg-[#FEF2F2] dark:bg-[#7F1D1D]/35 border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FECACA]';
                          }

                          return (
                            <div
                              key={idx}
                              className={`flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-md border ${rowStyle}`}
                            >
                              <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                                <span className="font-semibold shrink-0">
                                  {OPTION_LETTERS[idx]})
                                </span>
                                <span className="flex-1 min-w-0 break-words leading-relaxed text-justify">
                                  {optText}
                                </span>
                              </div>
                              <span className="shrink-0 pt-0.5 font-medium">
                                {isCorrectOpt && isSelectedOpt
                                  ? 'Corect · Ales'
                                  : isCorrectOpt
                                  ? 'Variantă corectă'
                                  : isSelectedOpt
                                  ? 'Ales greșit'
                                  : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-md p-4 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#57534E] dark:text-[#B8B0A4]">
                          <span>
                            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                              Răspuns:
                            </strong>{' '}
                            {correctLetters}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                              Selecția ta:
                            </strong>{' '}
                            {userLetters}
                          </span>
                        </div>
                        <p className="text-[#292524] dark:text-[#E7E2D8] leading-relaxed pt-1 text-justify">
                          {item.explanation}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Active Quiz Questions (visible ONLY while running) */}
        {quizStatus === 'running' && (
          <div className="mt-6 space-y-6 pb-20">
            {quizItems.map((item, idx) => {
              const selected = answers[item.id] ?? [];

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 text-[#57534E] dark:text-[#B8B0A4]">
                    <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums">
                      Itemul {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums">
                      Selectate: {selected.length}
                    </span>
                  </div>

                  <h3 className="font-medium leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                    {item.question}
                  </h3>

                  <div
                    className="space-y-2"
                    role="group"
                    aria-label={`Variante item ${idx + 1}`}
                  >
                    {item.options.map((optText, optIdx) => {
                      const isSelected = selected.includes(optIdx);
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleToggleOption(item.id, optIdx)}
                          aria-pressed={isSelected}
                          className={`w-full flex items-start gap-3 px-4 py-3 rounded-md border transition-colors min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
                            isSelected
                              ? 'bg-[#7C1D26]/6 dark:bg-[#9E2A35]/20 border-[#7C1D26] dark:border-[#E06C78] text-[#1C1917] dark:text-[#F5F2EB]'
                              : 'bg-[#FBF9F5] dark:bg-[#25211D] border-[#DED7CA] dark:border-[#332D27] text-[#292524] dark:text-[#E7E2D8] hover:bg-[#F2EDE4]/70 dark:hover:bg-[#2F2A24]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#7C1D26] dark:bg-[#9E2A35] border-[#7C1D26] dark:border-[#E06C78] text-white'
                                : 'bg-white dark:bg-[#141210] border-[#A8A29E] dark:border-[#57534E]'
                            }`}
                            aria-hidden="true"
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78] shrink-0">
                            {OPTION_LETTERS[optIdx]})
                          </span>
                          <span className="flex-1 min-w-0 leading-relaxed break-words text-justify">
                            {optText}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {limitNoticeId === item.id && (
                    <p
                      className="text-[#92400E] dark:text-[#FCD34D] text-justify"
                      role="status"
                    >
                      Puteți selecta cel mult 2 variante la un item. Debifați o variantă
                      pentru a alege alta.
                    </p>
                  )}
                </article>
              );
            })}

            {/* Fixed bottom action button: "Punctaj explicat" */}
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-lg bg-[#FBF9F5]/95 dark:bg-[#1D1A17]/95 border border-[#DED7CA] dark:border-[#332D27] shadow-lg">
              <span className="text-[#57534E] dark:text-[#B8B0A4] tabular-nums whitespace-nowrap">
                {summary.answeredTotal} / {TOTAL_ITEMS}
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center justify-center text-center px-5 py-2 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors min-h-[40px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
              >
                Punctaj explicat
              </button>
            </div>
          </div>
        )}

        <ScrollNavControls
          showFloating={true}
          onGoToLessons={
            postFeedbackExitTarget === 'lessons'
              ? undefined
              : handleRequestExitToLessons
          }
        />
      </main>

      {/* Confirmation Warning Modal before abandoning ongoing or paused test */}
      {showExitWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-quiz-warning-title"
        >
          <div className="w-full max-w-md bg-[#FBF9F5] dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/40 flex items-center justify-center shrink-0">
                <AlertTriangle
                  className="w-5 h-5 text-[#B45309] dark:text-[#FCD34D]"
                  aria-hidden="true"
                />
              </div>
              <div className="space-y-1.5">
                <h2
                  id="exit-quiz-warning-title"
                  className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB]"
                >
                  Renunțare la sesiune
                </h2>
                <p className="leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
                  Atenție! Evaluarea nu s-a încheiat. Dacă renunțați acum, se va opri
                  sesiunea și vi se vor afișa punctajul acumulat și explicațiile itemilor
                  rezolvați până în acest moment. Doriți să continuați?
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowExitWarning(false);
                  setPendingDestination(null);
                }}
                className="px-4 py-2 font-semibold text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[40px]"
              >
                Rămân
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="px-4 py-2 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[40px]"
              >
                Renunț
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
