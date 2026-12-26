import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ExternalLink,
  FileText,
  Gamepad2,
  RefreshCw,
  Scale,
  Scissors,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  ALCHEMIST_ROUNDS,
  AlchemistRound,
  COMIC_PEARL_ROUNDS,
  ComicPearlRound,
  CULTISM_ROUNDS,
  CultismRound,
  SURGEON_ROUNDS,
  SurgeonRound,
} from '../data/gamesData';
import { ScrollNavControls } from './ScrollNavControls';
import { ThemeSwitch } from './ThemeSwitch';
import { ProjectionButton } from './ProjectionButton';
import { CenteredSearchBar } from './CenteredSearchBar';
import { AppViewDestination } from './DocumentViewer';
import surgeonImg from '../assets/images/game_chirurg_pleonasm_1797594546742.jpg';
import pearlsImg from '../assets/images/game_perle_comice_1797594544510.jpg';
import alchemistImg from '../assets/images/game_alchimist_cuvinte_1797594545825.jpg';
import cultismsImg from '../assets/images/game_vanator_cultisme_1797594544347.jpg';

export type GameId = 'surgeon' | 'pearls' | 'alchemist' | 'cultisms';

interface GamesModuleProps {
  onBack: () => void;
  onNavigate: (dest: AppViewDestination) => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  initialGameId?: GameId | null;
}

const GAME_IMAGES: Record<GameId, string> = {
  surgeon: surgeonImg,
  pearls: pearlsImg,
  alchemist: alchemistImg,
  cultisms: cultismsImg,
};

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  roundsPerSession: number;
  pointsPerRound: number;
}

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'surgeon',
    title: 'Chirurgul de pleonasme',
    subtitle: 'Eliminarea redundanței',
    description:
      'Identificați și eliminați din expresii cuvintele redundante sau contradictorii (precum „roșii pomodoro” ori „panaceu universal”).',
    roundsPerSession: 6,
    pointsPerRound: 15,
  },
  {
    id: 'pearls',
    title: 'Detectorul de erori comice',
    subtitle: 'Structuri involuntar comice',
    description:
      'Recunoașteți enunțurile cu efect involuntar comic (de tipul „a recidivat cu note de 10” sau „riscă să câștige”) și alegeți formularea corectă.',
    roundsPerSession: 7,
    pointsPerRound: 15,
  },
  {
    id: 'alchemist',
    title: 'Balanța cuvintelor',
    subtitle: 'Paronime și etimologii populare',
    description:
      'Așezați pe talerul potrivit forma literară corectă, evitând confuziile paronimice și etimologiile populare.',
    roundsPerSession: 7,
    pointsPerRound: 15,
  },
  {
    id: 'cultisms',
    title: 'Traducătorul de cultisme',
    subtitle: 'De la exprimare prețioasă la exprimare firească',
    description:
      'Înlocuiți formulele pretențioase și calcurile (precum „în locație” sau „s-a focusat”) cu exprimarea firească în limba română.',
    roundsPerSession: 6,
    pointsPerRound: 15,
  },
];

function shufflePick<T>(items: T[], count: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function playTone(enabled: boolean, kind: 'good' | 'bad' | 'win' | 'snip') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (freq: number, start: number, duration: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.06, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration + 0.02);
    };

    if (kind === 'snip') {
      beep(620, 0, 0.06, 'triangle');
    } else if (kind === 'good') {
      beep(523.25, 0, 0.12);
      beep(659.25, 0.09, 0.16);
    } else if (kind === 'bad') {
      beep(240, 0, 0.14, 'triangle');
      beep(195, 0.11, 0.18, 'triangle');
    } else if (kind === 'win') {
      beep(523.25, 0, 0.12);
      beep(659.25, 0.1, 0.12);
      beep(783.99, 0.2, 0.24);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // ignore audio errors
  }
}

export const GamesModule: React.FC<GamesModuleProps> = ({
  onBack,
  onNavigate,
  isDark,
  onSetDark,
  initialGameId = null,
}) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(initialGameId);
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('lrc-game-records');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (initialGameId) {
      setActiveGame(initialGameId);
    }
  }, [initialGameId]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGames = useMemo(() => {
    if (!normalizedQuery) return GAMES_CATALOG;
    return GAMES_CATALOG.filter((game) => {
      if (
        game.title.toLowerCase().includes(normalizedQuery) ||
        game.subtitle.toLowerCase().includes(normalizedQuery) ||
        game.description.toLowerCase().includes(normalizedQuery)
      ) {
        return true;
      }
      if (game.id === 'surgeon') {
        return SURGEON_ROUNDS.some(
          (r) =>
            r.tokens.join(' ').toLowerCase().includes(normalizedQuery) ||
            r.healthyResult.toLowerCase().includes(normalizedQuery)
        );
      }
      if (game.id === 'pearls') {
        return COMIC_PEARL_ROUNDS.some(
          (r) =>
            r.headline.toLowerCase().includes(normalizedQuery) ||
            r.explanation.toLowerCase().includes(normalizedQuery)
        );
      }
      if (game.id === 'alchemist') {
        return ALCHEMIST_ROUNDS.some(
          (r) =>
            r.options.some((opt) => opt.toLowerCase().includes(normalizedQuery)) ||
            r.sentenceBefore.toLowerCase().includes(normalizedQuery) ||
            r.sentenceAfter.toLowerCase().includes(normalizedQuery)
        );
      }
      return CULTISM_ROUNDS.some(
        (r) =>
          r.pompousSentence.toLowerCase().includes(normalizedQuery) ||
          r.highlightedSnobbery.toLowerCase().includes(normalizedQuery) ||
          r.options.some((opt) => opt.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [normalizedQuery]);

  const recordBestScore = (gameId: GameId, score: number) => {
    setBestScores((prev) => {
      const current = prev[gameId] ?? 0;
      if (score <= current) return prev;
      const updated = { ...prev, [gameId]: score };
      try {
        localStorage.setItem('lrc-game-records', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-sm border-b border-[#DED7CA] dark:border-[#332D27]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            {activeGame ? (
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#7C1D26] dark:text-[#F09BA3] hover:underline whitespace-nowrap shrink-0 min-h-[40px] px-2 -ml-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Toate jocurile</span>
              </button>
            ) : (
              <span className="font-serif text-base sm:text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate">
                Limba română corectă (LRC)
              </span>
            )}
          </div>

          {activeGame && (
            <span className="hidden md:block font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate">
              Limba română corectă (LRC)
            </span>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Oprește sunetul' : 'Pornește sunetul'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? 'Sunet' : 'Fără sunet'}
              </span>
            </button>

            <ProjectionButton />

            <ThemeSwitch isDark={isDark} onSetDark={onSetDark} />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Top Centered Search Bar ("Caută" + magnifying glass) */}
        <div className="pb-6">
          <CenteredSearchBar
            id="games-top-search"
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              if (activeGame && val.trim()) {
                setActiveGame(null);
              }
            }}
          />
        </div>

        {/* 2-Column Home Page Navigation Buttons at Top ONLY (no separate Pag pornire button) */}
        <nav
          aria-label="Navigare secțiuni"
          className="pb-8 mb-8 border-b border-[#DED7CA] dark:border-[#332D27]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('abateri')}
              className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg text-left transition-colors min-h-[54px] cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <BookOpen
                  className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
                  Abateri lingvistice
                </span>
              </span>
              <ChevronRight
                className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('greseli')}
              className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg text-left transition-colors min-h-[54px] cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <FileText
                  className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
                  Greșeli frecvente
                </span>
              </span>
              <ChevronRight
                className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </button>

            <a
              href="https://doom.lingv.ro/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg text-left transition-colors min-h-[54px]"
            >
              <span className="flex items-center gap-3 min-w-0">
                <BookOpen
                  className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
                  DOOM 3 — Dicționarul ortografic, ortoepic și morfologic
                </span>
              </span>
              <ExternalLink
                className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] shrink-0"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => {
                setActiveGame(null);
                setSearchQuery('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-[#F2EDE4] dark:bg-[#28231F] border border-[#7C1D26]/45 dark:border-[#E06C78]/45 rounded-lg text-left transition-colors min-h-[54px] cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Gamepad2
                  className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
                  Jocuri
                </span>
              </span>
              <ChevronRight
                className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="sm:col-span-2 group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] border border-[#64151D] dark:border-[#B23B46] rounded-lg text-left transition-colors min-h-[54px] cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <CheckSquare
                  className="w-4 h-4 text-[#FBF9F5] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-semibold text-[#FBF9F5] leading-snug">
                  Teste
                </span>
              </span>
              <ChevronRight
                className="w-4 h-4 text-[#FBF9F5]/85 group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </button>
          </div>
        </nav>

        {!activeGame ? (
          <div>
            <div className="pb-8 border-b border-[#DED7CA] dark:border-[#332D27]">
              <p className="text-xs tracking-widest uppercase text-[#78716C] dark:text-[#A39A8E] mb-2">
                Atelier ludic de exprimare corectă
              </p>
              <h1 className="font-serif text-[clamp(1.65rem,3.6vw,2.25rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB] tracking-tight">
                Jocuri lingvistice
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] max-w-3xl">
                Patru jocuri interactive ilustrate pentru exersarea normei literare:
                eliminarea pleonasmelor, recunoașterea structurilor involuntar comice,
                diferențierea paronimelor și evitarea cultismelor.
              </p>
            </div>

            {filteredGames.length === 0 ? (
              <div className="mt-8 py-12 text-center text-sm text-[#57534E] dark:text-[#B8B0A4] border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-[#F2EDE4]/40 dark:bg-[#1D1A17]">
                Nu s-a găsit niciun joc care să corespundă căutării.
              </div>
            ) : (
              <div className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {filteredGames.map((game) => {
                  const best = bestScores[game.id] ?? 0;
                  const maxPts = game.roundsPerSession * game.pointsPerRound;
                  const hasImgError = imgErrors[game.id];

                  return (
                    <article
                      key={game.id}
                      className="flex flex-col bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                        <div className="sm:col-span-5 bg-[#F2EDE4] dark:bg-[#25211D] min-h-[190px] sm:min-h-full relative overflow-hidden">
                          {!hasImgError ? (
                            <img
                              src={GAME_IMAGES[game.id]}
                              alt={`Ilustrație pentru jocul ${game.title}`}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              onError={() =>
                                setImgErrors((prev) => ({ ...prev, [game.id]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#F2EDE4] to-[#E5DDD0] dark:from-[#1D1A17] dark:to-[#28231F]">
                              <Gamepad2 className="w-10 h-10 text-[#7C1D26] dark:text-[#E06C78]" />
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] dark:text-[#A39A8E]">
                              <span>{game.subtitle}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{game.roundsPerSession} runde</span>
                            </div>
                            <h2 className="font-serif text-[clamp(1.35rem,2.6vw,1.65rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
                              {game.title}
                            </h2>
                            <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4]">
                              {game.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#EBE5DA] dark:border-[#2C2722] flex items-center justify-between gap-3">
                            <span className="text-xs text-[#57534E] dark:text-[#B8B0A4] tabular-nums">
                              {best > 0
                                ? `Record: ${best} / ${maxPts} p`
                                : `Maxim: ${maxPts} p`}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveGame(game.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
                            >
                              <span>Joacă</span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {activeGame === 'surgeon' && (
              <SurgeonGame
                soundEnabled={soundEnabled}
                onFinish={(score) => recordBestScore('surgeon', score)}
                onSwitchMenu={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'pearls' && (
              <ComicPearlsGame
                soundEnabled={soundEnabled}
                onFinish={(score) => recordBestScore('pearls', score)}
                onSwitchMenu={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'alchemist' && (
              <AlchemistGame
                soundEnabled={soundEnabled}
                onFinish={(score) => recordBestScore('alchemist', score)}
                onSwitchMenu={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'cultisms' && (
              <CultismGame
                soundEnabled={soundEnabled}
                onFinish={(score) => recordBestScore('cultisms', score)}
                onSwitchMenu={() => setActiveGame(null)}
              />
            )}
          </div>
        )}

        <ScrollNavControls
          onBack={onBack}
          showFloating={true}
          alwaysShowFloating={true}
          floatingSusOnly={false}
          floatingOnly={true}
        />
      </main>
    </div>
  );
};

/* ---------- SHARED END SCREEN ---------- */
const GameSummaryCard: React.FC<{
  title: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalRounds: number;
  bestStreak: number;
  onReplay: () => void;
  onMenu: () => void;
}> = ({
  title,
  score,
  maxScore,
  correctCount,
  totalRounds,
  bestStreak,
  onReplay,
  onMenu,
}) => {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  const verdict =
    ratio >= 0.85
      ? 'Rezultat excelent! Stăpâniți foarte bine norma limbii române literare.'
      : ratio >= 0.55
      ? 'Rezultat bun! Mai este nevoie doar de puțin exercițiu pentru a evita toate abaterile.'
      : 'Un început util! Reluați runda pentru a fixa normele de exprimare corectă.';

  return (
    <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-6 text-center">
      <div className="mx-auto w-14 h-14 rounded-full bg-[#F2EDE4] dark:bg-[#28231F] border border-[#DED7CA] dark:border-[#332D27] flex items-center justify-center">
        <Trophy className="w-7 h-7 text-[#7C1D26] dark:text-[#E5A93B]" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
          Final de rundă · {title}
        </p>
        <p className="font-serif text-4xl sm:text-5xl font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums">
          {score}{' '}
          <span className="text-2xl font-normal text-[#57534E] dark:text-[#B8B0A4]">
            / {maxScore} puncte
          </span>
        </p>
        <p className="text-base text-[#1C1917] dark:text-[#F5F2EB] font-medium pt-1">
          {verdict}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#57534E] dark:text-[#B8B0A4] tabular-nums pt-2">
        <span>
          Reușite: <strong className="text-[#1C1917] dark:text-[#F5F2EB]">{correctCount} / {totalRounds}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Cea mai lungă serie: <strong className="text-[#1C1917] dark:text-[#F5F2EB]">{bestStreak}</strong>
        </span>
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Joacă din nou</span>
        </button>
        <button
          type="button"
          onClick={onMenu}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          <span>Alege alt joc</span>
        </button>
      </div>
    </section>
  );
};

/* ---------- GAME 1: CHIRURGUL DE PLEONASME ---------- */
const SurgeonGame: React.FC<{
  soundEnabled: boolean;
  onFinish: (score: number) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, onFinish, onSwitchMenu }) => {
  const [sessionSeed, setSessionSeed] = useState(0);
  const rounds: SurgeonRound[] = useMemo(
    () => shufflePick(SURGEON_ROUNDS, 6),
    [sessionSeed]
  );
  const [index, setIndex] = useState(0);
  const [snipped, setSnipped] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isRight, setIsRight] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const reportedRef = useRef(false);

  const current = rounds[index];

  const handleToggleToken = (tokenIdx: number) => {
    if (checked) return;
    playTone(soundEnabled, 'snip');
    setSnipped((prev) =>
      prev.includes(tokenIdx) ? prev.filter((i) => i !== tokenIdx) : [...prev, tokenIdx]
    );
  };

  const handleVerify = () => {
    if (checked || snipped.length === 0) return;
    const expected = [...current.redundantIndices].sort((a, b) => a - b);
    const actual = [...snipped].sort((a, b) => a - b);
    const ok =
      expected.length === actual.length &&
      expected.every((val, i) => val === actual[i]);

    setChecked(true);
    setIsRight(ok);

    if (ok) {
      const nextStreak = streak + 1;
      setScore((s) => s + 15);
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      playTone(soundEnabled, 'good');
    } else {
      setStreak(0);
      playTone(soundEnabled, 'bad');
    }
  };

  const handleNext = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      if (!reportedRef.current) {
        reportedRef.current = true;
        onFinish(score);
        playTone(soundEnabled, 'win');
      }
      return;
    }
    setIndex((i) => i + 1);
    setSnipped([]);
    setChecked(false);
    setIsRight(false);
  };

  const handleReplay = () => {
    reportedRef.current = false;
    setSessionSeed((s) => s + 1);
    setIndex(0);
    setSnipped([]);
    setChecked(false);
    setIsRight(false);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
  };

  if (done) {
    return (
      <GameSummaryCard
        title="Chirurgul de pleonasme"
        score={score}
        maxScore={rounds.length * 15}
        correctCount={correctCount}
        totalRounds={rounds.length}
        bestStreak={bestStreak}
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DED7CA] dark:border-[#332D27]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Chirurgul de pleonasme
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1">
            Selectați cuvintele de prisos (care repetă sau contrazic ideea), apoi eliminați-le.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
          <span>
            Cazul {index + 1} / {rounds.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
            {score} p
          </span>
          {streak >= 2 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#14532D] dark:text-[#6EE7B7] font-medium">
                Serie {streak}x
              </span>
            </>
          )}
        </div>
      </div>

      {/* Operating Table Card */}
      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A39A8E]">
            <Scissors className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
            <span>{current.categoryLabel}</span>
          </div>
          <span className="text-xs text-[#78716C] dark:text-[#A39A8E] tabular-nums">
            Tăiate: {snipped.length}
          </span>
        </div>

        {/* Clickable word tokens */}
        <div
          className="p-6 bg-[#FBF9F5] dark:bg-[#25211D] border border-dashed border-[#C7BEB0] dark:border-[#3F3831] rounded-lg flex flex-wrap items-center justify-center gap-3"
          role="group"
          aria-label="Cuvintele enunțului"
        >
          {current.tokens.map((word, idx) => {
            const isSnipped = snipped.includes(idx);
            const isTarget = current.redundantIndices.includes(idx);

            let btnStyle =
              'bg-white dark:bg-[#1D1A17] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:border-[#7C1D26] dark:hover:border-[#E06C78]';

            if (!checked && isSnipped) {
              btnStyle =
                'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA] line-through decoration-2 scale-95';
            } else if (checked) {
              if (isTarget) {
                btnStyle =
                  'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#059669] dark:border-[#6EE7B7] text-[#14532D] dark:text-[#A7F3D0] line-through decoration-2';
              } else if (isSnipped && !isTarget) {
                btnStyle =
                  'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleToggleToken(idx)}
                disabled={checked}
                aria-pressed={isSnipped}
                className={`px-4 py-2.5 text-base sm:text-lg font-serif font-semibold rounded-md border transition-all duration-150 cursor-pointer min-h-[44px] ${btnStyle}`}
              >
                {word}
              </button>
            );
          })}
        </div>

        {!checked ? (
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-[#78716C] dark:text-[#A39A8E]">
              Selectați unul sau mai multe cuvinte redundante.
            </span>
            <button
              type="button"
              onClick={handleVerify}
              disabled={snipped.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] disabled:opacity-45 rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              <Scissors className="w-4 h-4" />
              <span>Elimină pleonasmul</span>
            </button>
          </div>
        ) : (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              isRight
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-sm">
              {isRight ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#6EE7B7]" />
                  <span className="text-[#14532D] dark:text-[#A7F3D0]">
                    Expresie corectată! +15 puncte
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5]" />
                  <span className="text-[#991B1B] dark:text-[#FECACA]">
                    Selecție incompletă sau inexactă — cuvintele care trebuiau eliminate sunt evidențiate cu verde.
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-[#1C1917] dark:text-[#F5F2EB]">
              <strong>Formă corectă:</strong> {current.healthyResult}
            </p>
            <p className="text-sm text-[#44403C] dark:text-[#D6CFC4] leading-relaxed">
              {current.funnyDiagnosis}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>{index + 1 >= rounds.length ? 'Vezi rezultatul' : 'Cazul următor'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

/* ---------- GAME 2: DETECTORUL DE PERLE COMICE ---------- */
const ComicPearlsGame: React.FC<{
  soundEnabled: boolean;
  onFinish: (score: number) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, onFinish, onSwitchMenu }) => {
  const [sessionSeed, setSessionSeed] = useState(0);
  const rounds: ComicPearlRound[] = useMemo(
    () => shufflePick(COMIC_PEARL_ROUNDS, 7),
    [sessionSeed]
  );

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'detect' | 'fix' | 'result'>('detect');
  const [roundOutcome, setRoundOutcome] = useState<'full' | 'partial' | 'wrong' | null>(null);
  const [pickedFix, setPickedFix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const reportedRef = useRef(false);

  const current = rounds[index];

  // Shuffle repair options deterministically per round index & seed
  const shuffledChoices = useMemo(() => {
    if (!current.choices || current.correctChoiceIdx === undefined) return [];
    const mapped = current.choices.map((text, idx) => ({
      text,
      isCorrect: idx === current.correctChoiceIdx,
    }));
    return shufflePick(mapped, mapped.length);
  }, [current, sessionSeed]);

  const handleVerdict = (claimsPearl: boolean) => {
    if (phase !== 'detect') return;
    if (claimsPearl === current.isComicPearl) {
      if (current.isComicPearl) {
        playTone(soundEnabled, 'snip');
        setPhase('fix');
      } else {
        const nextStreak = streak + 1;
        setScore((s) => s + 15);
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setRoundOutcome('full');
        setPhase('result');
        playTone(soundEnabled, 'good');
      }
    } else {
      setStreak(0);
      setRoundOutcome('wrong');
      setPhase('result');
      playTone(soundEnabled, 'bad');
    }
  };

  const handlePickFix = (choiceIdx: number) => {
    if (phase !== 'fix') return;
    setPickedFix(choiceIdx);
    const ok = shuffledChoices[choiceIdx]?.isCorrect;
    if (ok) {
      const nextStreak = streak + 1;
      setScore((s) => s + 15);
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setRoundOutcome('full');
      playTone(soundEnabled, 'good');
    } else {
      setScore((s) => s + 5);
      setStreak(0);
      setRoundOutcome('partial');
      playTone(soundEnabled, 'bad');
    }
    setPhase('result');
  };

  const handleNext = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      if (!reportedRef.current) {
        reportedRef.current = true;
        onFinish(score);
        playTone(soundEnabled, 'win');
      }
      return;
    }
    setIndex((i) => i + 1);
    setPhase('detect');
    setRoundOutcome(null);
    setPickedFix(null);
  };

  const handleReplay = () => {
    reportedRef.current = false;
    setSessionSeed((s) => s + 1);
    setIndex(0);
    setPhase('detect');
    setRoundOutcome(null);
    setPickedFix(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
  };

  if (done) {
    return (
      <GameSummaryCard
        title="Detectorul de erori comice"
        score={score}
        maxScore={rounds.length * 15}
        correctCount={correctCount}
        totalRounds={rounds.length}
        bestStreak={bestStreak}
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  // Visual gauge needle rotation (-45 deg = firesc, +45 deg = perla comica)
  const needleAngle =
    phase === 'detect'
      ? 0
      : current.isComicPearl
      ? 48
      : -48;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DED7CA] dark:border-[#332D27]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Detectorul de erori comice
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1">
            Stabiliți dacă enunțul conține o greșeală involuntar comică și alegeți formularea corectă.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
          <span>
            Enunțul {index + 1} / {rounds.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
            {score} p
          </span>
        </div>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-6">
        {/* Custom SVG Logic Gauge */}
        <div className="flex flex-col items-center justify-center gap-2">
          <svg
            viewBox="0 0 200 105"
            className="w-44 h-24 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 20 90 A 80 80 0 0 1 180 90"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-[#E7DFD1] dark:text-[#332D27]"
              strokeLinecap="round"
            />
            <path
              d="M 20 90 A 80 80 0 0 1 85 13"
              fill="none"
              stroke="#14532D"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M 115 13 A 80 80 0 0 1 180 90"
              fill="none"
              stroke="#7C1D26"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.8"
            />
            <g
              style={{
                transform: `rotate(${needleAngle}deg)`,
                transformOrigin: '100px 90px',
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <line
                x1="100"
                y1="90"
                x2="100"
                y2="24"
                stroke="#7C1D26"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="100" cy="90" r="7" fill="#1C1917" />
            </g>
            <text x="16" y="103" fontSize="9" fill="currentColor" className="text-[#14532D] dark:text-[#86EFAC] font-semibold">
              CORECT
            </text>
            <text x="148" y="103" fontSize="9" fill="currentColor" className="text-[#7C1D26] dark:text-[#FCA5A5] font-semibold">
              EROARE
            </text>
          </svg>
        </div>

        {/* Analyzed Headline */}
        <blockquote className="p-6 bg-[#FBF9F5] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-center">
          <p className="text-xs uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E] mb-2">
            Enunț analizat
          </p>
          <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
            „{current.headline}”
          </p>
        </blockquote>

        {phase === 'detect' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleVerdict(true)}
              className="px-5 py-3.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors min-h-[48px] cursor-pointer"
            >
              Eroare involuntar comică (greșit)
            </button>
            <button
              type="button"
              onClick={() => handleVerdict(false)}
              className="px-5 py-3.5 text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors min-h-[48px] cursor-pointer"
            >
              Exprimare firească (corect)
            </button>
          </div>
        )}

        {phase === 'fix' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#14532D] dark:text-[#86EFAC]">
              Identificare corectă! Alegeți acum formularea firească pentru acest enunț:
            </p>
            <div className="space-y-2.5">
              {shuffledChoices.map((ch, cIdx) => (
                <button
                  key={cIdx}
                  type="button"
                  onClick={() => handlePickFix(cIdx)}
                  className="w-full text-left px-4 py-3 text-sm bg-[#FBF9F5] dark:bg-[#25211D] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24] border border-[#DED7CA] dark:border-[#332D27] rounded-md text-[#1C1917] dark:text-[#F5F2EB] transition-colors min-h-[44px] cursor-pointer"
                >
                  {ch.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div
            className={`p-5 rounded-md border space-y-3 ${
              roundOutcome === 'full'
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold">
              {roundOutcome === 'full'
                ? 'Răspuns corect! +15 puncte'
                : roundOutcome === 'partial'
                ? 'Ați identificat eroarea, însă varianta aleasă mai conține o abatere (+5 p).'
                : 'Răspuns inexact. Consultați explicația de mai jos.'}
            </p>
            {pickedFix !== null && shuffledChoices.find((c) => c.isCorrect) && (
              <p className="text-sm text-[#14532D] dark:text-[#A7F3D0]">
                <strong>Varianta corectă:</strong>{' '}
                {shuffledChoices.find((c) => c.isCorrect)?.text}
              </p>
            )}
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed">
              {current.explanation}
            </p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>{index + 1 >= rounds.length ? 'Vezi rezultatul' : 'Enunțul următor'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

/* ---------- GAME 3: ALCHIMISTUL DE CUVINTE ---------- */
const AlchemistGame: React.FC<{
  soundEnabled: boolean;
  onFinish: (score: number) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, onFinish, onSwitchMenu }) => {
  const [sessionSeed, setSessionSeed] = useState(0);
  const rounds: AlchemistRound[] = useMemo(
    () => shufflePick(ALCHEMIST_ROUNDS, 7),
    [sessionSeed]
  );

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const reportedRef = useRef(false);

  const current = rounds[index];
  const isCorrect = picked !== null && picked === current.correctIndex;

  const handleChoose = (optIdx: 0 | 1) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.correctIndex) {
      const nextStreak = streak + 1;
      setScore((s) => s + 15);
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      playTone(soundEnabled, 'good');
    } else {
      setStreak(0);
      playTone(soundEnabled, 'bad');
    }
  };

  const handleNext = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      if (!reportedRef.current) {
        reportedRef.current = true;
        onFinish(score);
        playTone(soundEnabled, 'win');
      }
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  const handleReplay = () => {
    reportedRef.current = false;
    setSessionSeed((s) => s + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
  };

  if (done) {
    return (
      <GameSummaryCard
        title="Balanța cuvintelor"
        score={score}
        maxScore={rounds.length * 15}
        correctCount={correctCount}
        totalRounds={rounds.length}
        bestStreak={bestStreak}
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  const tiltDeg = picked === null ? 0 : picked === 0 ? -9 : 9;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DED7CA] dark:border-[#332D27]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Balanța cuvintelor
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1">
            Alegeți forma literară corectă, evitând confuziile paronimice și etimologiile populare.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
          <span>
            Runda {index + 1} / {rounds.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
            {score} p
          </span>
        </div>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-6">
        {/* Visual Balance Beam SVG */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 220 90"
            className="w-52 h-20 overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="110"
              y1="20"
              x2="110"
              y2="82"
              stroke="currentColor"
              strokeWidth="4"
              className="text-[#C7BEB0] dark:text-[#57534E]"
            />
            <rect
              x="76"
              y="80"
              width="68"
              height="6"
              rx="3"
              fill="currentColor"
              className="text-[#7C1D26] dark:text-[#E06C78]"
            />
            <g
              style={{
                transform: `rotate(${tiltDeg}deg)`,
                transformOrigin: '110px 24px',
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <line
                x1="34"
                y1="24"
                x2="186"
                y2="24"
                stroke="#7C1D26"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="110" cy="24" r="5" fill="#E5A93B" />
              <path d="M 34 24 L 22 52 L 46 52 Z" fill="none" stroke="#A8A29E" strokeWidth="1.5" />
              <ellipse cx="34" cy="54" rx="18" ry="5" fill="#7C1D26" opacity="0.8" />
              <path d="M 186 24 L 174 52 L 198 52 Z" fill="none" stroke="#A8A29E" strokeWidth="1.5" />
              <ellipse cx="186" cy="54" rx="18" ry="5" fill="#7C1D26" opacity="0.8" />
            </g>
          </svg>
        </div>

        <p className="font-serif text-xl sm:text-2xl text-center text-[#1C1917] dark:text-[#F5F2EB] leading-relaxed">
          {current.sentenceBefore}
          <span className="inline-block min-w-[110px] border-b-2 border-[#7C1D26] dark:border-[#E06C78] px-2 text-[#7C1D26] dark:text-[#E06C78] font-semibold">
            {picked !== null ? current.options[picked] : '...'}
          </span>
          {current.sentenceAfter}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {current.options.map((opt, optIdx) => {
            const idxCast = optIdx as 0 | 1;
            const isPickedThis = picked === idxCast;
            const isRightOpt = idxCast === current.correctIndex;

            let cardStyle =
              'bg-[#FBF9F5] dark:bg-[#25211D] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:border-[#7C1D26] dark:hover:border-[#E06C78]';

            if (picked !== null) {
              if (isRightOpt) {
                cardStyle =
                  'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#059669] dark:border-[#6EE7B7] text-[#14532D] dark:text-[#A7F3D0]';
              } else if (isPickedThis) {
                cardStyle =
                  'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA]';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => handleChoose(idxCast)}
                className={`p-5 rounded-lg border text-center font-serif text-2xl font-semibold transition-all cursor-pointer min-h-[72px] flex items-center justify-center gap-2 ${cardStyle}`}
              >
                <Scale className="w-4 h-4 opacity-70" aria-hidden="true" />
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              isCorrect
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold">
              {isCorrect ? 'Alegere corectă! +15 puncte' : current.wrongTease}
            </p>
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed">
              {current.correctNote}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>{index + 1 >= rounds.length ? 'Vezi rezultatul' : 'Cuvântul următor'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

/* ---------- GAME 4: TRADUCĂTORUL DE SNOBISME ---------- */
const CultismGame: React.FC<{
  soundEnabled: boolean;
  onFinish: (score: number) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, onFinish, onSwitchMenu }) => {
  const [sessionSeed, setSessionSeed] = useState(0);
  const rounds: CultismRound[] = useMemo(
    () => shufflePick(CULTISM_ROUNDS, 6),
    [sessionSeed]
  );

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const reportedRef = useRef(false);

  const current = rounds[index];
  const shuffledOptions = useMemo(() => {
    const mapped = current.options.map((text, idx) => ({
      text,
      isCorrect: idx === current.correctIndex,
    }));
    return shufflePick(mapped, mapped.length);
  }, [current, sessionSeed]);

  const handleChoose = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (shuffledOptions[optIdx]?.isCorrect) {
      const nextStreak = streak + 1;
      setScore((s) => s + 15);
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      playTone(soundEnabled, 'good');
    } else {
      setStreak(0);
      playTone(soundEnabled, 'bad');
    }
  };

  const handleNext = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      if (!reportedRef.current) {
        reportedRef.current = true;
        onFinish(score);
        playTone(soundEnabled, 'win');
      }
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  const handleReplay = () => {
    reportedRef.current = false;
    setSessionSeed((s) => s + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
  };

  if (done) {
    return (
      <GameSummaryCard
        title="Traducătorul de cultisme"
        score={score}
        maxScore={rounds.length * 15}
        correctCount={correctCount}
        totalRounds={rounds.length}
        bestStreak={bestStreak}
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  const wasCorrect = picked !== null && shuffledOptions[picked]?.isCorrect;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DED7CA] dark:border-[#332D27]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Traducătorul de cultisme
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1">
            Alegeți formularea firească și clară pentru enunțul încărcat cu cultisme.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
          <span>
            Replica {index + 1} / {rounds.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
            {score} p
          </span>
        </div>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-6">
        <div className="p-5 bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#7C1D26] dark:text-[#E06C78] font-semibold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exprimare pretențioasă ({current.highlightedSnobbery})</span>
          </div>
          <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            „{current.pompousSentence}”
          </p>
        </div>

        <div className="space-y-3">
          {shuffledOptions.map((opt, idx) => {
            const isPickedThis = picked === idx;
            let rowStyle =
              'bg-[#FBF9F5] dark:bg-[#25211D] border-[#DED7CA] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24]';

            if (picked !== null) {
              if (opt.isCorrect) {
                rowStyle =
                  'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#059669] dark:border-[#6EE7B7] text-[#14532D] dark:text-[#A7F3D0] font-medium';
              } else if (isPickedThis) {
                rowStyle =
                  'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={picked !== null}
                onClick={() => handleChoose(idx)}
                className={`w-full text-left px-4 py-3.5 rounded-md border text-sm sm:text-base transition-colors cursor-pointer min-h-[48px] ${rowStyle}`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              wasCorrect
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold">
              {wasCorrect
                ? 'Exprimare corectă și firească! +15 puncte'
                : 'Varianta aleasă păstrează o formulare improprie sau pretențioasă.'}
            </p>
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed">
              {current.explanation}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>{index + 1 >= rounds.length ? 'Vezi rezultatul' : 'Replica următoare'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
