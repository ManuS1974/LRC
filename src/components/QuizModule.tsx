import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { QUIZ_BANK, QuizQuestion } from '../data/quizBank';
import { ScrollNavControls } from './ScrollNavControls';
import { ThemeSwitch } from './ThemeSwitch';
import { ProjectionButton } from './ProjectionButton';

interface QuizModuleProps {
  onBack: () => void;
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

const OPTION_LETTERS = ['a', 'b', 'c', 'd', 'e'] as const;
const TOTAL_ITEMS = 18;
const SINGLE_CORRECT_COUNT = 13; // ~70% (72.2%)
const MULTI_CORRECT_COUNT = 5; // ~30% (27.8%)
const MAX_SCORE = TOTAL_ITEMS * 5; // 90 puncte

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

export const QuizModule: React.FC<QuizModuleProps> = ({
  onBack,
  isDark,
  onSetDark,
}) => {
  const recentlyUsedRef = useRef<Set<string>>(new Set());
  const topRef = useRef<HTMLDivElement | null>(null);

  const initialGeneration = useMemo(() => {
    const gen = generateQuizSet(recentlyUsedRef.current);
    gen.usedIds.forEach((id) => recentlyUsedRef.current.add(id));
    return gen.items;
  }, []);

  const [quizItems, setQuizItems] = useState<GeneratedQuizItem[]>(initialGeneration);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [limitNoticeId, setLimitNoticeId] = useState<string | null>(null);
  const [resultFilter, setResultFilter] = useState<'all' | 'mistakes'>('all');
  const [testNumber, setTestNumber] = useState(1);

  const answeredCount = useMemo(
    () => quizItems.filter((item) => (answers[item.id]?.length ?? 0) > 0).length,
    [answers, quizItems]
  );

  const results = useMemo(() => {
    if (!submitted) return null;

    let totalPoints = 0;
    let fullCount = 0;
    let partialCount = 0;
    let wrongCount = 0;

    const details = quizItems.map((item) => {
      const selected = answers[item.id] ?? [];
      const evalResult = scoreQuizItem(selected, item.correctIndices);
      totalPoints += evalResult.points;
      if (evalResult.status === 'correct') fullCount += 1;
      else if (evalResult.status === 'partial') partialCount += 1;
      else wrongCount += 1;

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
      details,
    };
  }, [answers, quizItems, submitted]);

  const handleToggleOption = (itemId: string, optionIdx: number) => {
    if (submitted) return;

    setAnswers((prev) => {
      const current = prev[itemId] ?? [];
      if (current.includes(optionIdx)) {
        setLimitNoticeId(null);
        return {
          ...prev,
          [itemId]: current.filter((idx) => idx !== optionIdx),
        };
      }

      if (current.length >= 2) {
        setLimitNoticeId(itemId);
        return prev;
      }

      setLimitNoticeId(null);
      return {
        ...prev,
        [itemId]: [...current, optionIdx].sort((a, b) => a - b),
      };
    });
  };

  const handleRegenerate = () => {
    if (recentlyUsedRef.current.size >= QUIZ_BANK.length - TOTAL_ITEMS) {
      recentlyUsedRef.current.clear();
    }
    const gen = generateQuizSet(recentlyUsedRef.current);
    gen.usedIds.forEach((id) => recentlyUsedRef.current.add(id));

    setQuizItems(gen.items);
    setAnswers({});
    setSubmitted(false);
    setLimitNoticeId(null);
    setResultFilter('all');
    setTestNumber((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setLimitNoticeId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedDetails = useMemo(() => {
    if (!results) return [];
    if (resultFilter === 'mistakes') {
      return results.details.filter((d) => d.status !== 'correct');
    }
    return results.details;
  }, [resultFilter, results]);

  return (
    <div
      ref={topRef}
      className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors"
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-20 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-sm border-b border-[#DED7CA] dark:border-[#332D27]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <span className="hidden sm:inline font-serif text-base sm:text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate">
            Limba română corectă (LRC)
          </span>

          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-[#57534E] dark:text-[#B8B0A4] tabular-nums">
            <span>Testul #{testNumber}</span>
            <span aria-hidden="true">·</span>
            <span>
              {submitted && results
                ? `Scor: ${formatPoints(results.totalPoints)} / ${MAX_SCORE} p`
                : `Răspunși: ${answeredCount} / ${TOTAL_ITEMS}`}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ProjectionButton />

            <ThemeSwitch isDark={isDark} onSetDark={onSetDark} />

            <button
              type="button"
              onClick={handleRegenerate}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Alt test</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-10">
        {/* Quiz Title & Rules */}
        <div className="pb-6 border-b border-[#DED7CA] dark:border-[#332D27]">
          <p className="text-xs tracking-widest uppercase text-[#78716C] dark:text-[#A39A8E] mb-2">
            Evaluare interactivă · Limba română corectă (LRC)
          </p>
          <h1 className="font-serif text-[clamp(1.65rem,3.6vw,2.25rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Test-grilă de normă literară
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4]">
            Bifați varianta sau variantele corecte (una sau cel mult două) pentru fiecare
            dintre cei 18 itemi. Fiecare item complet corect valorează 5 puncte (2,5
            puncte parțial dacă indicați o singură variantă corectă dintre două), iar
            alegerea unei variante greșite anulează punctajul itemului.
          </p>
        </div>

        {/* Final Score & Explained Solutions */}
        {submitted && results ? (
          <div className="mt-8 space-y-10">
            {/* Score Summary Card */}
            <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-[#EBE5DA] dark:border-[#2C2722]">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
                    Rezultat final
                  </p>
                  <p className="font-serif text-4xl sm:text-5xl font-semibold text-[#7C1D26] dark:text-[#E06C78] mt-1 tabular-nums">
                    {formatPoints(results.totalPoints)}{' '}
                    <span className="text-2xl font-normal text-[#57534E] dark:text-[#B8B0A4]">
                      / {MAX_SCORE} puncte
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Alt test</span>
                </button>
              </div>

              <div className="pt-5 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#44403C] dark:text-[#D6CFC4] tabular-nums">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#6EE7B7]" />
                  <span>Corecte integral (5 p): {results.fullCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#92400E] dark:text-[#FCD34D]" />
                  <span>Punctaj parțial (2,5 p): {results.partialCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5]" />
                  <span>Greșite / necompletate (0 p): {results.wrongCount}</span>
                </div>
              </div>
            </section>

            {/* Solutions Heading & Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DED7CA] dark:border-[#332D27] pb-4">
              <div>
                <h2 className="font-serif text-[clamp(1.35rem,2.8vw,1.875rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Răspunsurile corecte explicate
                </h2>
                <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1">
                  Explicații conforme cu norma literară actuală și DOOM 3.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] dark:bg-[#1D1A17] rounded-md border border-[#DED7CA] dark:border-[#332D27] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setResultFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    resultFilter === 'all'
                      ? 'bg-white dark:bg-[#2C2722] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                      : 'text-[#57534E] dark:text-[#B8B0A4] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                  }`}
                >
                  Toți itemii (18)
                </button>
                <button
                  type="button"
                  onClick={() => setResultFilter('mistakes')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    resultFilter === 'mistakes'
                      ? 'bg-white dark:bg-[#2C2722] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                      : 'text-[#57534E] dark:text-[#B8B0A4] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                  }`}
                >
                  Greșeli și parțiale ({results.partialCount + results.wrongCount})
                </button>
              </div>
            </div>

            {/* Explained Items List */}
            {displayedDetails.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-sm text-[#14532D] dark:text-[#86EFAC]">
                Felicitări! Ați răspuns corect integral la toți cei 18 itemi.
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
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                          {status === 'partial' && (
                            <AlertCircle className="w-4 h-4" />
                          )}
                          {status === 'wrong' && <XCircle className="w-4 h-4" />}
                          <span>
                            {status === 'correct'
                              ? `Corect · ${formatPoints(points)} p`
                              : status === 'partial'
                              ? `Punctaj parțial · ${formatPoints(points)} p`
                              : `Greșit · 0 p`}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-[15px] sm:text-base font-medium leading-relaxed text-[#1C1917] dark:text-[#F5F2EB]">
                        {item.question}
                      </h3>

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
                              className={`flex items-start justify-between gap-3 px-3.5 py-2.5 text-sm rounded-md border ${rowStyle}`}
                            >
                              <div className="flex items-baseline gap-2.5 min-w-0">
                                <span className="font-semibold shrink-0">
                                  {OPTION_LETTERS[idx]})
                                </span>
                                <span className="min-w-0 break-words">{optText}</span>
                              </div>
                              <span className="text-xs shrink-0 pt-0.5 font-medium">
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

                      <div className="bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-md p-4 space-y-1.5 text-sm">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E] dark:text-[#B8B0A4]">
                          <span>
                            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                              Răspuns corect:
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
                        <p className="text-[#292524] dark:text-[#E7E2D8] leading-relaxed pt-1">
                          {item.explanation}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Active Quiz Questions */
          <div className="mt-8 space-y-6">
            {quizItems.map((item, idx) => {
              const selected = answers[item.id] ?? [];

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] dark:text-[#B8B0A4]">
                    <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums">
                      Itemul {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums">
                      Selectate: {selected.length}
                    </span>
                  </div>

                  <h2 className="text-[15px] sm:text-base font-medium leading-relaxed text-[#1C1917] dark:text-[#F5F2EB]">
                    {item.question}
                  </h2>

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
                          className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-md border text-sm transition-colors min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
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
                          <span className="leading-relaxed min-w-0 break-words">
                            {optText}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {limitNoticeId === item.id && (
                    <p
                      className="text-xs text-[#92400E] dark:text-[#FCD34D]"
                      role="status"
                    >
                      Puteți selecta cel mult 2 variante la un item. Debifați o variantă
                      pentru a alege alta.
                    </p>
                  )}
                </article>
              );
            })}

            {/* Bottom Submit Bar */}
            <div className="pt-4 pb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DED7CA] dark:border-[#332D27]">
              <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] tabular-nums">
                Itemi completați: {answeredCount} din {TOTAL_ITEMS}
              </p>

              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center justify-center text-center px-6 py-3 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer"
              >
                Finalizează testul și afișează punctajul
              </button>
            </div>
          </div>
        )}

        <ScrollNavControls onBack={onBack} showFloating={true} floatingSusOnly={true} />
      </main>
    </div>
  );
};
