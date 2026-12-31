import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Lightbulb,
  Play,
  RefreshCw,
  Scale,
  Scissors,
  Sparkles,
  Square,
  Trophy,
  X,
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
import { AppHeader } from './AppHeader';
import { AppTitleBanner } from './AppTitleBanner';
import surgeonImg from '../assets/images/game_chirurg_pleonasm_1797594546742.jpg';
import pearlsImg from '../assets/images/game_perle_comice_1797594544510.jpg';
import alchemistImg from '../assets/images/game_alchimist_cuvinte_1797594545825.jpg';
import cultismsImg from '../assets/images/game_vanator_cultisme_1797594544347.jpg';

export type GameId = 'surgeon' | 'pearls' | 'alchemist' | 'cultisms';

export interface GameLastPerformance {
  score: number;
  maxScore: number;
  correctCount: number;
  partialCount: number;
  totalRounds: number;
  hintsUsed: number;
}

/* ---------- PER-ROUND SAVED HISTORY TYPES (supports ArrowLeft review!) ---------- */
interface SurgeonRoundState {
  snipped: number[];
  checked: boolean;
  evalStatus: 'full' | 'partial' | 'wrong' | null;
  roundPoints: number;
  hintActive: boolean;
}

interface PearlsRoundState {
  phase: 'detect' | 'fix' | 'result';
  roundOutcome: 'full' | 'partial' | 'wrong' | null;
  pickedFix: number | null;
  roundPoints: number;
  hintActive: boolean;
}

interface AlchemistRoundState {
  picked: 0 | 1 | null;
  roundPoints: number;
  hintActive: boolean;
}

interface CultismRoundState {
  picked: number | null;
  eliminatedIndices: number[];
  attemptsUsed: number;
  roundOutcome: 'full' | 'partial' | 'wrong' | null;
  roundPoints: number;
  hintActive: boolean;
}

interface SavedSessionBase<R> {
  roundIds: string[];
  index: number;
  score: number;
  correctCount: number;
  partialCount: number;
  hintsUsed: number;
  streak: number;
  bestStreak: number;
  done: boolean;
  roundStates: Record<number, R>;
  orderSeed?: number;
}

type SavedSurgeonSession = SavedSessionBase<SurgeonRoundState>;
type SavedPearlsSession = SavedSessionBase<PearlsRoundState>;
type SavedAlchemistSession = SavedSessionBase<AlchemistRoundState>;
type SavedCultismSession = SavedSessionBase<CultismRoundState>;

type AnySavedSession =
  | SavedSurgeonSession
  | SavedPearlsSession
  | SavedAlchemistSession
  | SavedCultismSession;

const STORAGE_RECORDS_KEY = 'lrc-game-records';
const STORAGE_LAST_KEY = 'lrc-game-last-scores';
const STORAGE_SESSIONS_KEY = 'lrc-game-sessions-v2';

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / sandbox restrictions
  }
}

function loadSavedSession<T>(gameId: GameId): T | null {
  const all = readStorageJson<Partial<Record<GameId, AnySavedSession>>>(
    STORAGE_SESSIONS_KEY,
    {}
  );
  return (all[gameId] as T | undefined) ?? null;
}

function persistSavedSession(gameId: GameId, session: AnySavedSession | null) {
  const all = readStorageJson<Partial<Record<GameId, AnySavedSession>>>(
    STORAGE_SESSIONS_KEY,
    {}
  );
  if (session === null) {
    delete all[gameId];
  } else {
    all[gameId] = session;
  }
  writeStorageJson(STORAGE_SESSIONS_KEY, all);
}

function clearAllActiveSessions() {
  writeStorageJson(STORAGE_SESSIONS_KEY, {});
}

interface AbandonRoundExplanation {
  id: string;
  index: number;
  prompt: string;
  correctAnswer: string;
  explanation: string;
  status: 'full' | 'partial' | 'wrong' | 'unanswered';
  points: number;
}

interface AbandonFeedbackReport {
  gameId: GameId;
  gameTitle: string;
  score: number;
  maxScore: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
  hintsUsed: number;
  rounds: AbandonRoundExplanation[];
}

function buildAbandonFeedbackReport(
  gameId: GameId,
  session: AnySavedSession
): AbandonFeedbackReport {
  const meta = GAMES_CATALOG.find((g) => g.id === gameId) ?? GAMES_CATALOG[0];
  let wrongCount = 0;
  let unansweredCount = 0;
  const roundItems: AbandonRoundExplanation[] = [];

  if (gameId === 'surgeon') {
    const s = session as SavedSurgeonSession;
    const mapped = s.roundIds
      .map((id) => SURGEON_ROUNDS.find((r) => r.id === id))
      .filter((r): r is SurgeonRound => Boolean(r));
    const list = mapped.length > 0 ? mapped : SURGEON_ROUNDS;
    list.forEach((r, idx) => {
      const rs = s.roundStates?.[idx];
      let status: AbandonRoundExplanation['status'] = 'unanswered';
      let points = 0;
      if (rs?.checked && rs.evalStatus) {
        status = rs.evalStatus;
        points = rs.roundPoints;
        if (status === 'wrong') wrongCount += 1;
      } else {
        unansweredCount += 1;
      }
      roundItems.push({
        id: r.id,
        index: idx + 1,
        prompt: r.tokens.join(' '),
        correctAnswer: r.healthyResult,
        explanation: `${r.categoryLabel}: ${r.funnyDiagnosis}`,
        status,
        points,
      });
    });
  } else if (gameId === 'pearls') {
    const s = session as SavedPearlsSession;
    const mapped = s.roundIds
      .map((id) => COMIC_PEARL_ROUNDS.find((r) => r.id === id))
      .filter((r): r is ComicPearlRound => Boolean(r));
    const list = mapped.length === 20 ? mapped : COMIC_PEARL_ROUNDS.slice(0, 20);
    list.forEach((r, idx) => {
      const rs = s.roundStates?.[idx];
      let status: AbandonRoundExplanation['status'] = 'unanswered';
      let points = 0;
      if (rs?.phase === 'result' && rs.roundOutcome) {
        status = rs.roundOutcome;
        points = rs.roundPoints;
        if (status === 'wrong') wrongCount += 1;
      } else {
        unansweredCount += 1;
      }
      const correctAnswer =
        r.isComicPearl && r.choices && r.correctChoiceIdx !== undefined
          ? r.choices[r.correctChoiceIdx]
          : 'Exprimare firească (fără eroare)';
      roundItems.push({
        id: r.id,
        index: idx + 1,
        prompt: `„${r.headline}”`,
        correctAnswer,
        explanation: r.explanation,
        status,
        points,
      });
    });
  } else if (gameId === 'alchemist') {
    const s = session as SavedAlchemistSession;
    const mapped = s.roundIds
      .map((id) => ALCHEMIST_ROUNDS.find((r) => r.id === id))
      .filter((r): r is AlchemistRound => Boolean(r));
    const list = mapped.length === 20 ? mapped : ALCHEMIST_ROUNDS.slice(0, 20);
    list.forEach((r, idx) => {
      const rs = s.roundStates?.[idx];
      let status: AbandonRoundExplanation['status'] = 'unanswered';
      let points = 0;
      if (rs && rs.picked !== null) {
        const ok = rs.picked === r.correctIndex;
        status = ok ? (rs.hintActive ? 'partial' : 'full') : 'wrong';
        points = rs.roundPoints;
        if (status === 'wrong') wrongCount += 1;
      } else {
        unansweredCount += 1;
      }
      roundItems.push({
        id: r.id,
        index: idx + 1,
        prompt: `${r.sentenceBefore}...${r.sentenceAfter}`,
        correctAnswer: `${r.sentenceBefore}${r.options[r.correctIndex]}${r.sentenceAfter}`,
        explanation: r.correctNote,
        status,
        points,
      });
    });
  } else {
    const s = session as SavedCultismSession;
    const mapped = s.roundIds
      .map((id) => CULTISM_ROUNDS.find((r) => r.id === id))
      .filter((r): r is CultismRound => Boolean(r));
    const list = mapped.length === 20 ? mapped : CULTISM_ROUNDS.slice(0, 20);
    list.forEach((r, idx) => {
      const rs = s.roundStates?.[idx];
      let status: AbandonRoundExplanation['status'] = 'unanswered';
      let points = 0;
      if (rs && rs.roundOutcome) {
        status = rs.roundOutcome;
        points = rs.roundPoints;
        if (status === 'wrong') wrongCount += 1;
      } else {
        unansweredCount += 1;
      }
      roundItems.push({
        id: r.id,
        index: idx + 1,
        prompt: `„${r.pompousSentence}”`,
        correctAnswer: r.options[r.correctIndex],
        explanation: r.explanation,
        status,
        points,
      });
    });
  }

  return {
    gameId,
    gameTitle: meta.title,
    score: session.score,
    maxScore: roundItems.length * meta.pointsPerRound,
    correctCount: session.correctCount,
    partialCount: session.partialCount,
    wrongCount,
    unansweredCount,
    hintsUsed: session.hintsUsed,
    rounds: roundItems,
  };
}

interface GamesModuleProps {
  onBack: () => void;
  onExitToLessons: () => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  activeGame: GameId | null;
  onChangeActiveGame: (gameId: GameId | null) => void;
}

function jumpToElement(el: HTMLElement | null) {
  if (!el) return;
  const headerOffset = 64;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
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
  instructions: string;
  scoringSummary: string;
  roundsPerSession: number;
  pointsPerRound: number;
}

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'surgeon',
    title: 'Chirurgul de pleonasme',
    subtitle: 'Intervenții chirurgicale pe expresii',
    description:
      'Analizați fiecare expresie cu ochi de chirurg: tăiați cuvintele de prisos ori incompatibile sau confirmați cu „Totul OK” dacă enunțul este corect.',
    instructions:
      'Dacă este cazul, tăiați orice cuvânt de prisos și apăsați „Elimină”, ori apăsați „Totul OK” dacă expresia este corectă. Puteți cere un indiciu înainte de verificare și navigați între enunțuri cu săgețile laterale.',
    scoringSummary:
      '15 p integral (decizie exactă) · 7 p parțial (selecție parțial corectă ori cu cel mult un cuvânt în plus) · Indiciu: -5 p.',
    roundsPerSession: 30,
    pointsPerRound: 15,
  },
  {
    id: 'pearls',
    title: 'Detectorul de erori comice',
    subtitle: 'Structuri involuntar comice',
    description:
      'Recunoașteți enunțurile cu efect involuntar comic (de tipul „a recidivat cu note de 10” sau „riscă să câștige”) și alegeți formularea corectă.',
    instructions:
      'Pasul 1: decideți dacă enunțul este corect sau conține o eroare comică. Pasul 2 (pentru enunțuri greșite): alegeți formularea literară firească. Puteți reveni cu săgeata la stânga la enunțurile rezolvate anterior.',
    scoringSummary:
      '15 p integral (verdict și corectare exacte) · 5 p parțial (eroare detectată, dar înlocuire greșită) · Indiciu: -5 p.',
    roundsPerSession: 20,
    pointsPerRound: 15,
  },
  {
    id: 'alchemist',
    title: 'Balanța cuvintelor',
    subtitle: 'Paronime și etimologii populare',
    description:
      'Așezați pe talerul potrivit forma literară corectă, evitând confuziile paronimice și etimologiile populare.',
    instructions:
      'Citiți propoziția cu spațiul liber și alegeți dintre cele două cuvinte forma corectă conform DOOM 3. Puteți folosi un indiciu sau naviga între enunțuri cu săgețile laterale.',
    scoringSummary:
      '15 p integral (răspuns corect fără indiciu) · 10 p parțial (răspuns corect după indiciu) · Indiciu: -5 p.',
    roundsPerSession: 20,
    pointsPerRound: 15,
  },
  {
    id: 'cultisms',
    title: 'Traducătorul de cultisme',
    subtitle: 'De la exprimare prețioasă la exprimare firească',
    description:
      'Înlocuiți formulele pretențioase și calcurile (precum „în locație” sau „s-a focusat”) cu exprimarea firească în limba română.',
    instructions:
      'Analizați formula pretențioasă evidențiată și alegeți varianta firească și corectă. La o primă alegere greșită primiți a doua încercare cu punctaj parțial și navigați între replici cu săgețile laterale.',
    scoringSummary:
      '15 p integral (din prima încercare) · 7 p parțial (din a doua încercare) · Indiciu: -4 p.',
    roundsPerSession: 20,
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

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function playTone(enabled: boolean, kind: 'good' | 'partial' | 'bad' | 'win' | 'snip') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (
      freq: number,
      start: number,
      duration: number,
      type: OscillatorType = 'sine'
    ) => {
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
    } else if (kind === 'partial') {
      beep(440, 0, 0.11);
      beep(523.25, 0.09, 0.14);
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
  onExitToLessons,
  isDark,
  onSetDark,
  activeGame,
  onChangeActiveGame,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [previewGameId, setPreviewGameId] = useState<GameId | null>(null);
  const [restartTokens, setRestartTokens] = useState<Partial<Record<GameId, number>>>({});
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [abandonFeedback, setAbandonFeedback] = useState<AbandonFeedbackReport | null>(
    null
  );
  const [abandonSnapshot, setAbandonSnapshot] = useState<{
    gameId: GameId;
    session: AnySavedSession;
  } | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [bestScores, setBestScores] = useState<Record<string, number>>(() =>
    readStorageJson<Record<string, number>>(STORAGE_RECORDS_KEY, {})
  );
  const [lastScores, setLastScores] = useState<Partial<Record<GameId, GameLastPerformance>>>(
    () => readStorageJson<Partial<Record<GameId, GameLastPerformance>>>(STORAGE_LAST_KEY, {})
  );
  const [savedSessions, setSavedSessions] = useState<Partial<Record<GameId, AnySavedSession>>>(
    () => readStorageJson<Partial<Record<GameId, AnySavedSession>>>(STORAGE_SESSIONS_KEY, {})
  );

  const previewRef = useRef<HTMLDivElement | null>(null);
  const activeAreaRef = useRef<HTMLDivElement | null>(null);

  const refreshSavedSessions = () => {
    setSavedSessions(
      readStorageJson<Partial<Record<GameId, AnySavedSession>>>(STORAGE_SESSIONS_KEY, {})
    );
  };

  const recordPerformance = (gameId: GameId, perf: GameLastPerformance) => {
    setLastScores((prev) => {
      const updated = { ...prev, [gameId]: perf };
      writeStorageJson(STORAGE_LAST_KEY, updated);
      return updated;
    });

    setBestScores((prev) => {
      const current = prev[gameId] ?? 0;
      if (perf.score <= current) return prev;
      const updated = { ...prev, [gameId]: perf.score };
      writeStorageJson(STORAGE_RECORDS_KEY, updated);
      return updated;
    });
  };

  const handleClickGameBox = (gameId: GameId) => {
    refreshSavedSessions();
    setAbandonFeedback(null);
    setAbandonSnapshot(null);
    if (activeGame === gameId) {
      setPreviewGameId(gameId);
      window.setTimeout(() => jumpToElement(previewRef.current), 20);
      return;
    }
    if (activeGame !== null) {
      onChangeActiveGame(null);
    }
    setPreviewGameId(gameId);
    window.setTimeout(() => jumpToElement(previewRef.current), 30);
  };

  const handleStartOrRestart = (gameId: GameId) => {
    setAbandonFeedback(null);
    setAbandonSnapshot(null);
    if (activeGame === gameId) {
      // Restart current game fresh
      persistSavedSession(gameId, null);
      refreshSavedSessions();
      setPreviewGameId(gameId);
      setRestartTokens((prev) => ({
        ...prev,
        [gameId]: (prev[gameId] ?? 0) + 1,
      }));
      return;
    }

    const existing = loadSavedSession<AnySavedSession>(gameId);
    if (existing?.done) {
      persistSavedSession(gameId, null);
    }
    refreshSavedSessions();
    setPreviewGameId(gameId);
    onChangeActiveGame(gameId);
  };

  const handleSwitchToMenu = () => {
    if (activeGame) {
      const existing = loadSavedSession<AnySavedSession>(activeGame);
      if (existing?.done) {
        persistSavedSession(activeGame, null);
      }
    }
    refreshSavedSessions();
    setPreviewGameId(null);
    onChangeActiveGame(null);
    window.setTimeout(() => jumpToElement(previewRef.current), 20);
  };

  const hasStartedAnyGame = useMemo(() => {
    if (activeGame !== null) return true;
    return Object.values(savedSessions).some(
      (s) =>
        Boolean(s) &&
        !s?.done &&
        ((s?.index ?? 0) > 0 || (s?.score ?? 0) > 0 || (s?.hintsUsed ?? 0) > 0)
    );
  }, [activeGame, savedSessions]);

  const handleRequestExitToLessons = () => {
    if (hasStartedAnyGame) {
      setShowExitWarning(true);
    } else {
      onExitToLessons();
    }
  };

  const handleConfirmExitToLessons = () => {
    const freshSessions = readStorageJson<Partial<Record<GameId, AnySavedSession>>>(
      STORAGE_SESSIONS_KEY,
      {}
    );
    const targetGameId: GameId | null =
      activeGame && freshSessions[activeGame]
        ? activeGame
        : (['surgeon', 'pearls', 'alchemist', 'cultisms'] as GameId[]).find((id) => {
            const s = freshSessions[id];
            return (
              Boolean(s) &&
              !s?.done &&
              ((s?.index ?? 0) > 0 || (s?.score ?? 0) > 0 || (s?.hintsUsed ?? 0) > 0)
            );
          }) ?? null;

    const targetSession = targetGameId ? freshSessions[targetGameId] : null;
    const report =
      targetGameId && targetSession
        ? buildAbandonFeedbackReport(targetGameId, targetSession)
        : null;

    // Reset active game progress while displaying full partial/total score & explanations before leaving
    if (targetGameId) {
      setLastScores((prev) => {
        const updated = { ...prev };
        delete updated[targetGameId];
        writeStorageJson(STORAGE_LAST_KEY, updated);
        return updated;
      });
    }
    clearAllActiveSessions();
    setSavedSessions({});
    setPreviewGameId(null);
    setShowExitWarning(false);
    onChangeActiveGame(null);

    if (report && targetGameId && targetSession) {
      setAbandonSnapshot({ gameId: targetGameId, session: targetSession });
      setAbandonFeedback(report);
      window.setTimeout(() => jumpToElement(activeAreaRef.current), 30);
    } else {
      onExitToLessons();
    }
  };

  const handleResumeAfterAbandon = () => {
    if (!abandonSnapshot) return;
    persistSavedSession(abandonSnapshot.gameId, abandonSnapshot.session);
    refreshSavedSessions();
    const gId = abandonSnapshot.gameId;
    setAbandonFeedback(null);
    setAbandonSnapshot(null);
    setPreviewGameId(gId);
    onChangeActiveGame(gId);
    window.setTimeout(() => jumpToElement(activeAreaRef.current), 30);
  };

  const handleRegenerateAfterAbandon = () => {
    if (!abandonFeedback) return;
    const gId = abandonFeedback.gameId;
    persistSavedSession(gId, null);
    refreshSavedSessions();
    setAbandonFeedback(null);
    setAbandonSnapshot(null);
    setPreviewGameId(gId);
    setRestartTokens((prev) => ({
      ...prev,
      [gId]: (prev[gId] ?? 0) + 1,
    }));
    onChangeActiveGame(gId);
    window.setTimeout(() => jumpToElement(activeAreaRef.current), 30);
  };

  const displayedGameId = activeGame ?? previewGameId;
  const displayedMeta = displayedGameId
    ? GAMES_CATALOG.find((g) => g.id === displayedGameId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors flex flex-col">
      {/* Header in Jocuri: fără butoane principale, fără bara de căutare, fără DOOM3, fără întoarcere, cu enunț creativ/amuzant centrat */}
      <AppHeader
        onGoHome={onBack}
        isDark={isDark}
        onSetDark={onSetDark}
        hideSearchAndDoom={true}
        disableHomeLink={true}
        centerMotto="Laboratorul de vorbe cu haz: intră vorba încurcată, iese româna curată!"
        showSoundToggle={true}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
      />

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 flex-1 flex flex-col">
        <AppTitleBanner compact />

        {/* Casetele cu imaginea și numele fiecărui joc */}
        <section
          aria-label="Alege jocul"
          className="pb-5 mb-5 border-b border-[#DED7CA] dark:border-[#332D27]"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {GAMES_CATALOG.map((game) => {
              const isPlaying = activeGame === game.id;
              const isSelected = displayedGameId === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => handleClickGameBox(game.id)}
                  aria-pressed={isSelected}
                  className={`group w-full rounded-lg border overflow-hidden flex flex-col text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
                    isPlaying
                      ? 'bg-[#7C1D26] dark:bg-[#9E2A35] border-[#64151D] dark:border-[#B23B46] text-[#FBF9F5]'
                      : isSelected
                      ? 'bg-[#F2EDE4] dark:bg-[#28231F] border-[#7C1D26] dark:border-[#E06C78] text-[#7C1D26] dark:text-[#F09BA3]'
                      : 'bg-white dark:bg-[#1D1A17] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F]'
                  }`}
                >
                  <div className="w-full h-24 sm:h-28 bg-[#EBE5DA] dark:bg-[#25211D] overflow-hidden shrink-0">
                    {!imgErrors[game.id] ? (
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
                      <div className="w-full h-full flex items-center justify-center">
                        <Gamepad2
                          className="w-8 h-8 text-[#7C1D26] dark:text-[#E06C78]"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 px-2.5 py-2.5 flex items-center justify-center min-h-[48px]">
                    <span className="font-serif text-sm sm:text-base font-semibold leading-tight">
                      {game.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Instrucțiunile + butonul „(Re)Începe” apar după apăsarea casetei și rămân scrise până la ieșirea din acel joc */}
        <div ref={previewRef} className="scroll-mt-16">
          {displayedMeta && (
            <div className="mb-6 bg-white dark:bg-[#1D1A17] border border-[#7C1D26]/40 dark:border-[#E06C78]/40 rounded-lg p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
                    {displayedMeta.subtitle} · {displayedMeta.roundsPerSession} runde ·{' '}
                    {displayedMeta.roundsPerSession * displayedMeta.pointsPerRound} p max
                  </p>
                </div>
                {!activeGame && (
                  <button
                    type="button"
                    onClick={() => setPreviewGameId(null)}
                    aria-label="Închide instrucțiunile jocului"
                    className="p-1.5 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] rounded cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
                {displayedMeta.description}
              </p>

              <div className="rounded-md bg-[#FBF9F5] dark:bg-[#25211D] border border-[#EBE5DA] dark:border-[#332D27] p-3.5 space-y-2 text-xs sm:text-sm leading-relaxed">
                <p className="text-[#292524] dark:text-[#E7E2D8] text-justify">
                  <strong className="text-[#7C1D26] dark:text-[#E06C78]">
                    Instrucțiuni:
                  </strong>{' '}
                  {displayedMeta.instructions}
                </p>
                <p className="text-[#57534E] dark:text-[#B8B0A4] text-justify">
                  <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                    Punctaj și indiciu:
                  </strong>{' '}
                  {displayedMeta.scoringSummary}
                </p>
              </div>

              {/* Butonul „(Re)Începe” apare imediat DUPĂ instrucțiunile jocului și rămâne vizibil până la ieșirea din joc */}
              <div className="pt-3 border-t border-[#EBE5DA] dark:border-[#2C2722] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs text-[#57534E] dark:text-[#B8B0A4] tabular-nums">
                  <div>
                    <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                      Ultima performanță:
                    </strong>{' '}
                    {lastScores[displayedMeta.id]
                      ? `${lastScores[displayedMeta.id]?.score} / ${
                          lastScores[displayedMeta.id]?.maxScore
                        } p (${lastScores[displayedMeta.id]?.correctCount} int.${
                          (lastScores[displayedMeta.id]?.partialCount ?? 0) > 0
                            ? `, ${lastScores[displayedMeta.id]?.partialCount} parț.`
                            : ''
                        })`
                      : 'Niciuna încă'}
                  </div>
                  <div>
                    {(() => {
                      const prog = savedSessions[displayedMeta.id];
                      const activeProg =
                        Boolean(prog) &&
                        !prog?.done &&
                        ((prog?.index ?? 0) > 0 ||
                          (prog?.score ?? 0) > 0 ||
                          (prog?.hintsUsed ?? 0) > 0);
                      if (activeProg && prog) {
                        return (
                          <span className="text-[#7C1D26] dark:text-[#E06C78] font-medium">
                            În desfășurare: {prog.score} p (runda{' '}
                            {Math.min(prog.index + 1, displayedMeta.roundsPerSession)} /{' '}
                            {displayedMeta.roundsPerSession})
                          </span>
                        );
                      }
                      return (
                        <span>
                          Record: {bestScores[displayedMeta.id] ?? 0} /{' '}
                          {displayedMeta.roundsPerSession * displayedMeta.pointsPerRound} p
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {!activeGame && (
                  <button
                    type="button"
                    onClick={() => handleStartOrRestart(displayedMeta.id)}
                    className="inline-flex items-center justify-center gap-2 text-center px-6 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Începe</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Active Game Area, Abandon Feedback Report, or Prompt */}
        <div ref={activeAreaRef} className="scroll-mt-16 flex-1">
          {abandonFeedback && !activeGame ? (
            <div className="max-w-3xl mx-auto space-y-6">
              <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#EBE5DA] dark:border-[#2C2722]">
                  <div>
                    <p className="uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
                      Bilanț la oprire · {abandonFeedback.gameTitle}
                    </p>
                    <p className="font-serif font-semibold text-[#7C1D26] dark:text-[#E06C78] mt-1 tabular-nums">
                      {abandonFeedback.score} / {abandonFeedback.maxScore} puncte
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    {abandonSnapshot && !abandonSnapshot.session.done && (
                      <button
                        type="button"
                        onClick={handleResumeAfterAbandon}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
                      >
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>Continuă</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRegenerateAfterAbandon}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      <span>Regenerează</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAbandonFeedback(null);
                        setAbandonSnapshot(null);
                        onExitToLessons();
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
                    >
                      <span>Continuă spre lecții</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#44403C] dark:text-[#D6CFC4] tabular-nums">
                  <span>
                    Corecte integral:{' '}
                    <strong className="text-[#14532D] dark:text-[#6EE7B7]">
                      {abandonFeedback.correctCount}
                    </strong>
                  </span>
                  <span>
                    Parțiale:{' '}
                    <strong className="text-[#92400E] dark:text-[#FCD34D]">
                      {abandonFeedback.partialCount}
                    </strong>
                  </span>
                  <span>
                    Greșite:{' '}
                    <strong className="text-[#991B1B] dark:text-[#FCA5A5]">
                      {abandonFeedback.wrongCount}
                    </strong>
                  </span>
                  <span>
                    Neparcurse:{' '}
                    <strong className="text-[#57534E] dark:text-[#B8B0A4]">
                      {abandonFeedback.unansweredCount}
                    </strong>
                  </span>
                  <span>
                    Indicii folosite:{' '}
                    <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                      {abandonFeedback.hintsUsed}
                    </strong>
                  </span>
                </div>
              </section>

              {(() => {
                const answeredAbandonRounds = abandonFeedback.rounds.filter(
                  (r) => r.status !== 'unanswered'
                );
                return (
                  <div className="space-y-4">
                    <h3 className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB] border-b border-[#DED7CA] dark:border-[#332D27] pb-2">
                      Explicații (runde parcurse: {answeredAbandonRounds.length} /{' '}
                      {abandonFeedback.rounds.length})
                    </h3>
                    {answeredAbandonRounds.length === 0 ? (
                      <div className="p-6 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-[#57534E] dark:text-[#B8B0A4]">
                        Nu ați parcurs încă nicio rundă. Răspunsurile și explicațiile
                        celorlalte runde nu sunt afișate.
                      </div>
                    ) : (
                      answeredAbandonRounds.map((r) => (
                        <article
                          key={r.id}
                          className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
                              Runda {r.index}
                            </span>
                            <span
                              className={`font-semibold tabular-nums ${
                                r.status === 'full'
                                  ? 'text-[#14532D] dark:text-[#6EE7B7]'
                                  : r.status === 'partial'
                                  ? 'text-[#92400E] dark:text-[#FCD34D]'
                                  : 'text-[#991B1B] dark:text-[#FCA5A5]'
                              }`}
                            >
                              {r.status === 'full'
                                ? `Corect · +${r.points} p`
                                : r.status === 'partial'
                                ? `Parțial · +${r.points} p`
                                : 'Greșit · 0 p'}
                            </span>
                          </div>
                          <p className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                            {r.prompt}
                          </p>
                          <p className="text-[#14532D] dark:text-[#A7F3D0] text-justify">
                            <strong>Formă corectă:</strong> {r.correctAnswer}
                          </p>
                          <p className="text-[#44403C] dark:text-[#D6CFC4] leading-relaxed text-justify">
                            {r.explanation}
                          </p>
                        </article>
                      ))
                    )}
                  </div>
                );
              })()}
            </div>
          ) : !activeGame ? (
            !displayedMeta && (
              <div className="py-10 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg px-6">
                <Gamepad2
                  className="w-8 h-8 mx-auto text-[#7C1D26] dark:text-[#E06C78] mb-3"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Alegeți un joc din casetele de mai sus
                </p>
                <p className="text-sm text-[#57534E] dark:text-[#B8B0A4] mt-1.5 max-w-xl mx-auto text-justify sm:text-center">
                  Apăsați pe caseta oricărui joc pentru a citi instrucțiunile, regulile de
                  punctaj (integral și parțial) și pentru a apăsa „(Re)Începe”.
                </p>
              </div>
            )
          ) : (
            <div className="max-w-3xl mx-auto">
              {activeGame === 'surgeon' && (
                <SurgeonGame
                  key={`surgeon-${restartTokens.surgeon ?? 0}`}
                  soundEnabled={soundEnabled}
                  lastPerformance={lastScores.surgeon}
                  bestScore={bestScores.surgeon ?? 0}
                  onFinish={(perf) => recordPerformance('surgeon', perf)}
                  onSwitchMenu={handleSwitchToMenu}
                />
              )}
              {activeGame === 'pearls' && (
                <ComicPearlsGame
                  key={`pearls-${restartTokens.pearls ?? 0}`}
                  soundEnabled={soundEnabled}
                  lastPerformance={lastScores.pearls}
                  bestScore={bestScores.pearls ?? 0}
                  onFinish={(perf) => recordPerformance('pearls', perf)}
                  onSwitchMenu={handleSwitchToMenu}
                />
              )}
              {activeGame === 'alchemist' && (
                <AlchemistGame
                  key={`alchemist-${restartTokens.alchemist ?? 0}`}
                  soundEnabled={soundEnabled}
                  lastPerformance={lastScores.alchemist}
                  bestScore={bestScores.alchemist ?? 0}
                  onFinish={(perf) => recordPerformance('alchemist', perf)}
                  onSwitchMenu={handleSwitchToMenu}
                />
              )}
              {activeGame === 'cultisms' && (
                <CultismGame
                  key={`cultisms-${restartTokens.cultisms ?? 0}`}
                  soundEnabled={soundEnabled}
                  lastPerformance={lastScores.cultisms}
                  bestScore={bestScores.cultisms ?? 0}
                  onFinish={(perf) => recordPerformance('cultisms', perf)}
                  onSwitchMenu={handleSwitchToMenu}
                />
              )}
            </div>
          )}
        </div>

        <ScrollNavControls
          showFloating={true}
          onGoToLessons={
            abandonFeedback && !activeGame ? undefined : handleRequestExitToLessons
          }
        />
      </main>

      {/* Confirmation Warning Modal before returning to lessons */}
      {showExitWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-games-warning-title"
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
                  id="exit-games-warning-title"
                  className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB]"
                >
                  Părăsire rundă
                </h2>
                <p className="leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
                  Atenție! Dacă renunțați acum, runda curentă se va încheia și vi se vor
                  afișa punctajul acumulat și explicațiile rundelor parcurse până la
                  ultimul pas. Doriți să continuați?
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitWarning(false)}
                className="px-4 py-2 font-semibold text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[40px]"
              >
                Rămân
              </button>
              <button
                type="button"
                onClick={handleConfirmExitToLessons}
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

/* ---------- SHARED FLOATING SIDE ARROWS (reading area) ---------- */
const GameFloatingSideArrows: React.FC<{
  canPrev: boolean;
  canNext: boolean;
  highlightNext?: boolean;
  onPrev: () => void;
  onNext: () => void;
}> = ({ canPrev, canNext, highlightNext = false, onPrev, onNext }) => (
  <>
    {canPrev && (
      <button
        type="button"
        onClick={onPrev}
        aria-label="Enunțul anterior"
        title="Enunțul anterior"
        className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-white/95 dark:bg-[#1D1A17]/95 text-[#7C1D26] dark:text-[#F09BA3] border border-[#D6CEBE] dark:border-[#332D27] shadow-sm hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      </button>
    )}
    {canNext && (
      <button
        type="button"
        onClick={onNext}
        aria-label="Enunțul următor"
        title="Enunțul următor"
        className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
          highlightNext
            ? 'bg-[#7C1D26] dark:bg-[#9E2A35] text-white border-[#64151D] dark:border-[#B23B46] hover:bg-[#64151D] dark:hover:bg-[#85222C]'
            : 'bg-white/95 dark:bg-[#1D1A17]/95 text-[#7C1D26] dark:text-[#F09BA3] border-[#D6CEBE] dark:border-[#332D27] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24]'
        }`}
      >
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    )}
  </>
);

/* ---------- SHARED BOTTOM ICON-ONLY STOP & REGENERATE BOX ---------- */
const GameBottomControls: React.FC<{
  onStop: () => void;
  onRegenerate: () => void;
}> = ({ onStop, onRegenerate }) => (
  <div
    className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-lg bg-[#FBF9F5]/95 dark:bg-[#1D1A17]/95 border border-[#DED7CA] dark:border-[#332D27] shadow-lg"
    role="group"
    aria-label="Control joc"
  >
    <button
      type="button"
      onClick={onStop}
      aria-label="Oprește și vezi bilanțul"
      title="Oprește și vezi bilanțul"
      className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
    >
      <Square className="w-4 h-4 fill-current" aria-hidden="true" />
    </button>
    <button
      type="button"
      onClick={onRegenerate}
      aria-label="Regenerează de la capăt"
      title="Regenerează de la capăt"
      className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] text-[#7C1D26] dark:text-[#F09BA3] border border-[#D6CEBE] dark:border-[#332D27] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
    >
      <RefreshCw className="w-4 h-4" aria-hidden="true" />
    </button>
  </div>
);

/* ---------- SHARED PAUSED / PARTIAL SUMMARY CARD ---------- */
const GamePausedCard: React.FC<{
  report: AbandonFeedbackReport;
  onContinue: () => void;
  onRegenerate: () => void;
}> = ({ report, onContinue, onRegenerate }) => {
  const answeredRounds = report.rounds.filter((r) => r.status !== 'unanswered');
  return (
    <div className="space-y-6 pb-8">
      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#EBE5DA] dark:border-[#2C2722]">
          <div>
            <p className="uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E]">
              Bilanț parțial · {report.gameTitle}
            </p>
            <p className="font-serif font-semibold text-[#7C1D26] dark:text-[#E06C78] mt-1 tabular-nums">
              {report.score} / {report.maxScore} puncte
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onRegenerate}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Regenerează</span>
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Continuă</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#44403C] dark:text-[#D6CFC4] tabular-nums">
          <span>
            Corecte integral:{' '}
            <strong className="text-[#14532D] dark:text-[#6EE7B7]">
              {report.correctCount}
            </strong>
          </span>
          <span>
            Parțiale:{' '}
            <strong className="text-[#92400E] dark:text-[#FCD34D]">
              {report.partialCount}
            </strong>
          </span>
          <span>
            Greșite:{' '}
            <strong className="text-[#991B1B] dark:text-[#FCA5A5]">
              {report.wrongCount}
            </strong>
          </span>
          <span>
            Neparcurse:{' '}
            <strong className="text-[#57534E] dark:text-[#B8B0A4]">
              {report.unansweredCount}
            </strong>
          </span>
          <span>
            Indicii folosite:{' '}
            <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
              {report.hintsUsed}
            </strong>
          </span>
        </div>
      </section>

      <div className="space-y-4">
        <h3 className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB] border-b border-[#DED7CA] dark:border-[#332D27] pb-2">
          Explicații (runde parcurse: {answeredRounds.length} / {report.rounds.length})
        </h3>
        {answeredRounds.length === 0 ? (
          <div className="p-6 text-center bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-[#57534E] dark:text-[#B8B0A4]">
            Nu ați parcurs încă nicio rundă. Apăsați „Continuă” pentru a juca sau
            „Regenerează” pentru un set nou.
          </div>
        ) : (
          answeredRounds.map((r) => (
            <article
              key={r.id}
              className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
                  Runda {r.index}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    r.status === 'full'
                      ? 'text-[#14532D] dark:text-[#6EE7B7]'
                      : r.status === 'partial'
                      ? 'text-[#92400E] dark:text-[#FCD34D]'
                      : 'text-[#991B1B] dark:text-[#FCA5A5]'
                  }`}
                >
                  {r.status === 'full'
                    ? `Corect · +${r.points} p`
                    : r.status === 'partial'
                    ? `Parțial · +${r.points} p`
                    : 'Greșit · 0 p'}
                </span>
              </div>
              <p className="font-serif font-semibold text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                {r.prompt}
              </p>
              <p className="text-[#14532D] dark:text-[#A7F3D0] text-justify">
                <strong>Formă corectă:</strong> {r.correctAnswer}
              </p>
              <p className="text-[#44403C] dark:text-[#D6CFC4] leading-relaxed text-justify">
                {r.explanation}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
};

/* ---------- SHARED END SCREEN ---------- */
const GameSummaryCard: React.FC<{
  title: string;
  score: number;
  maxScore: number;
  correctCount: number;
  partialCount: number;
  totalRounds: number;
  hintsUsed: number;
  bestStreak: number;
  bestScore: number;
  onReviewLastRound: () => void;
  onReplay: () => void;
  onMenu: () => void;
}> = ({
  title,
  score,
  maxScore,
  correctCount,
  partialCount,
  totalRounds,
  hintsUsed,
  bestStreak,
  bestScore,
  onReviewLastRound,
  onReplay,
  onMenu,
}) => {
  const wrongCount = Math.max(0, totalRounds - correctCount - partialCount);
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
          Rezultat final
        </p>
        <p className="font-serif text-4xl sm:text-5xl font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums">
          {score}{' '}
          <span className="text-2xl font-normal text-[#57534E] dark:text-[#B8B0A4]">
            / {maxScore} puncte
          </span>
        </p>
        <p className="text-base text-[#1C1917] dark:text-[#F5F2EB] font-medium pt-1 text-justify sm:text-center">
          {verdict}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#57534E] dark:text-[#B8B0A4] tabular-nums pt-2">
        <span>
          Corecte integral:{' '}
          <strong className="text-[#14532D] dark:text-[#6EE7B7]">{correctCount}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Parțiale:{' '}
          <strong className="text-[#92400E] dark:text-[#FCD34D]">{partialCount}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Greșite: <strong className="text-[#991B1B] dark:text-[#FCA5A5]">{wrongCount}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Indicii folosite:{' '}
          <strong className="text-[#1C1917] dark:text-[#F5F2EB]">{hintsUsed}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Serie max: <strong className="text-[#1C1917] dark:text-[#F5F2EB]">{bestStreak}</strong>
        </span>
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReviewLastRound}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#7C1D26] dark:text-[#F09BA3] bg-[#FBF9F5] dark:bg-[#25211D] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Revizuiește explicațiile</span>
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Regenerează</span>
        </button>
      </div>
    </section>
  );
};

/* ---------- GAME 1: CHIRURGUL DE PLEONASME ---------- */
const EMPTY_SURGEON_ROUND: SurgeonRoundState = {
  snipped: [],
  checked: false,
  evalStatus: null,
  roundPoints: 0,
  hintActive: false,
};

function createSurgeonSession(): SavedSurgeonSession {
  const picked = shufflePick(SURGEON_ROUNDS, SURGEON_ROUNDS.length);

  return {
    roundIds: picked.map((r) => r.id),
    index: 0,
    score: 0,
    correctCount: 0,
    partialCount: 0,
    hintsUsed: 0,
    streak: 0,
    bestStreak: 0,
    done: false,
    roundStates: {},
  };
}

const SurgeonGame: React.FC<{
  soundEnabled: boolean;
  lastPerformance?: GameLastPerformance;
  bestScore: number;
  onFinish: (perf: GameLastPerformance) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, lastPerformance, bestScore, onFinish, onSwitchMenu }) => {
  const meta = GAMES_CATALOG[0];
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState<SavedSurgeonSession>(() => {
    const saved = loadSavedSession<SavedSurgeonSession>('surgeon');
    if (
      saved &&
      saved.roundIds?.length === SURGEON_ROUNDS.length &&
      saved.roundStates
    ) {
      return saved;
    }
    return createSurgeonSession();
  });

  useEffect(() => {
    persistSavedSession('surgeon', session);
  }, [session]);

  const rounds: SurgeonRound[] = useMemo(() => {
    const mapped = session.roundIds
      .map((id) => SURGEON_ROUNDS.find((r) => r.id === id))
      .filter((r): r is SurgeonRound => Boolean(r));
    return mapped.length === SURGEON_ROUNDS.length ? mapped : SURGEON_ROUNDS;
  }, [session.roundIds]);

  const current = rounds[session.index] ?? rounds[0];
  const rs = session.roundStates[session.index] ?? EMPTY_SURGEON_ROUND;

  const updateCurrentRound = (updater: (r: SurgeonRoundState) => SurgeonRoundState) => {
    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_SURGEON_ROUND;
      return {
        ...prev,
        roundStates: {
          ...prev.roundStates,
          [prev.index]: updater(prevRound),
        },
      };
    });
  };

  const handleToggleToken = (tokenIdx: number) => {
    if (rs.checked) return;
    playTone(soundEnabled, 'snip');
    updateCurrentRound((r) => ({
      ...r,
      snipped: r.snipped.includes(tokenIdx)
        ? r.snipped.filter((i) => i !== tokenIdx)
        : [...r.snipped, tokenIdx],
    }));
  };

  const handleUseHint = () => {
    if (rs.checked || rs.hintActive) return;
    playTone(soundEnabled, 'snip');
    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_SURGEON_ROUND;
      if (prevRound.checked || prevRound.hintActive) return prev;
      return {
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        roundStates: {
          ...prev.roundStates,
          [prev.index]: { ...prevRound, hintActive: true },
        },
      };
    });
  };

  const evaluateSurgeonDecision = (confirmClean: boolean) => {
    if (rs.checked) return;
    if (!confirmClean && rs.snipped.length === 0) return;

    const expected = [...current.redundantIndices].sort((a, b) => a - b);
    const actual = confirmClean ? [] : [...rs.snipped].sort((a, b) => a - b);

    const exact =
      expected.length === actual.length &&
      expected.every((val, i) => val === actual[i]);

    const correctHits = actual.filter((i) => expected.includes(i)).length;
    const falsePositives = actual.filter((i) => !expected.includes(i)).length;
    const isPartial =
      !exact &&
      expected.length > 0 &&
      ((correctHits > 0 && falsePositives === 0) ||
        (correctHits === expected.length && falsePositives === 1));

    const basePts = exact ? 15 : isPartial ? 7 : 0;
    const finalPts =
      basePts > 0 ? Math.max(0, basePts - (rs.hintActive ? 5 : 0)) : 0;
    const evalStatus: 'full' | 'partial' | 'wrong' = exact
      ? 'full'
      : isPartial
      ? 'partial'
      : 'wrong';

    if (evalStatus === 'full') {
      playTone(soundEnabled, 'good');
    } else if (evalStatus === 'partial') {
      playTone(soundEnabled, 'partial');
    } else {
      playTone(soundEnabled, 'bad');
    }

    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_SURGEON_ROUND;
      const nextStreak = evalStatus === 'wrong' ? 0 : prev.streak + 1;
      return {
        ...prev,
        score: prev.score + finalPts,
        correctCount: prev.correctCount + (evalStatus === 'full' ? 1 : 0),
        partialCount: prev.partialCount + (evalStatus === 'partial' ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        roundStates: {
          ...prev.roundStates,
          [prev.index]: {
            ...prevRound,
            snipped: confirmClean ? [] : prevRound.snipped,
            checked: true,
            evalStatus,
            roundPoints: finalPts,
          },
        },
      };
    });
  };

  const handlePrev = () => {
    if (session.index <= 0) return;
    setSession((prev) => ({
      ...prev,
      done: false,
      index: prev.index - 1,
    }));
  };

  const handleNext = () => {
    if (session.index + 1 >= rounds.length) {
      if (!session.done) {
        playTone(soundEnabled, 'win');
        onFinish({
          score: session.score,
          maxScore: rounds.length * 15,
          correctCount: session.correctCount,
          partialCount: session.partialCount,
          totalRounds: rounds.length,
          hintsUsed: session.hintsUsed,
        });
      }
      setSession((prev) => ({ ...prev, done: true }));
      return;
    }
    setSession((prev) => ({
      ...prev,
      index: prev.index + 1,
    }));
  };

  const handleReplay = () => {
    setPaused(false);
    setSession(createSurgeonSession());
  };

  if (paused) {
    return (
      <GamePausedCard
        report={buildAbandonFeedbackReport('surgeon', session)}
        onContinue={() => setPaused(false)}
        onRegenerate={handleReplay}
      />
    );
  }

  if (session.done) {
    return (
      <GameSummaryCard
        title={meta.title}
        score={session.score}
        maxScore={rounds.length * 15}
        correctCount={session.correctCount}
        partialCount={session.partialCount}
        totalRounds={rounds.length}
        hintsUsed={session.hintsUsed}
        bestStreak={session.bestStreak}
        bestScore={bestScore}
        onReviewLastRound={() =>
          setSession((prev) => ({ ...prev, done: false, index: rounds.length - 1 }))
        }
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-center justify-end gap-3 pb-3 border-b border-[#DED7CA] dark:border-[#332D27] text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
        <span>
          Cazul {session.index + 1} / {rounds.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
          {session.score} p
        </span>
        {session.streak >= 2 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[#14532D] dark:text-[#6EE7B7] font-medium">
              Serie {session.streak}x
            </span>
          </>
        )}
      </div>

      {/* Operating Table Card */}
      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-[#7C1D26] dark:text-[#F09BA3]">
            <Scissors className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-serif italic">Taie dacă ai curaj...</span>
          </div>

          <div className="flex items-center gap-3.5">
            {!rs.checked && (
              <button
                type="button"
                onClick={handleUseHint}
                disabled={rs.hintActive}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm sm:text-base font-bold rounded-md border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default bg-[#FEF3C7]/70 dark:bg-[#78350F]/30 border-[#F59E0B]/50 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/50"
              >
                <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{rs.hintActive ? 'Indiciu activ (-5 p)' : 'Indiciu (-5 p)'}</span>
              </button>
            )}
            <span className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB] tabular-nums">
              Tăiate: {rs.snipped.length}
            </span>
          </div>
        </div>

        {rs.hintActive && (
          <div className="p-3.5 rounded-md bg-[#FEF3C7]/60 dark:bg-[#78350F]/25 border border-[#F59E0B]/40 text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A] text-justify leading-relaxed">
            <strong>Sfat:</strong> {current.hint}
          </div>
        )}

        {/* Clickable word tokens with floating left/right side arrows */}
        <div
          className="relative py-6 px-12 sm:px-14 bg-[#FBF9F5] dark:bg-[#25211D] border border-dashed border-[#C7BEB0] dark:border-[#3F3831] rounded-lg flex flex-wrap items-center justify-center gap-3"
          role="group"
          aria-label="Cuvintele enunțului"
        >
          <GameFloatingSideArrows
            canPrev={session.index > 0}
            canNext={rs.checked && session.index + 1 < rounds.length}
            highlightNext={rs.checked}
            onPrev={handlePrev}
            onNext={handleNext}
          />
          {current.tokens.map((word, idx) => {
            const isSnipped = rs.snipped.includes(idx);
            const isTarget = current.redundantIndices.includes(idx);

            let btnStyle =
              'bg-white dark:bg-[#1D1A17] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:border-[#7C1D26] dark:hover:border-[#E06C78]';

            if (!rs.checked && isSnipped) {
              btnStyle =
                'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA] line-through decoration-2 scale-95';
            } else if (rs.checked) {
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
                disabled={rs.checked}
                aria-pressed={isSnipped}
                className={`px-4 py-2.5 text-base sm:text-lg font-serif font-semibold rounded-md border transition-all duration-150 cursor-pointer min-h-[44px] ${btnStyle}`}
              >
                {word}
              </button>
            );
          })}
        </div>

        {!rs.checked ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-medium text-[#57534E] dark:text-[#B8B0A4] text-justify">
              Dacă este cazul, tăiați orice cuvânt de prisos
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => evaluateSurgeonDecision(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#14532D] dark:text-[#A7F3D0] bg-[#ECFDF5] dark:bg-[#064E3B]/45 hover:bg-[#D1FAE5] dark:hover:bg-[#064E3B]/70 border border-[#A7F3D0] dark:border-[#047857] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Totul OK</span>
              </button>
              <button
                type="button"
                onClick={() => evaluateSurgeonDecision(false)}
                disabled={rs.snipped.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <Scissors className="w-4 h-4" />
                <span>Elimină</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              rs.evalStatus === 'full'
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : rs.evalStatus === 'partial'
                ? 'bg-[#FFFBEB] dark:bg-[#78350F]/30 border-[#FCD34D] dark:border-[#B45309]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-sm">
              {rs.evalStatus === 'full' && (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#6EE7B7] shrink-0" />
                  <span className="text-[#14532D] dark:text-[#A7F3D0] text-justify">
                    {current.redundantIndices.length === 0
                      ? `Structură corectă confirmată integral! +${rs.roundPoints} puncte`
                      : `Expresie corectată integral! +${rs.roundPoints} puncte`}
                    {rs.hintActive ? ' (cu indiciu -5 p)' : ''}
                  </span>
                </>
              )}
              {rs.evalStatus === 'partial' && (
                <>
                  <AlertCircle className="w-4 h-4 text-[#92400E] dark:text-[#FCD34D] shrink-0" />
                  <span className="text-[#92400E] dark:text-[#FDE68A] text-justify">
                    Punctaj parțial (+{rs.roundPoints} p
                    {rs.hintActive ? ' cu indiciu -5 p' : ''}): ați identificat corect o parte din
                    cuvintele de eliminat; selecția completă este marcată cu verde.
                  </span>
                </>
              )}
              {rs.evalStatus === 'wrong' && (
                <>
                  <XCircle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5] shrink-0" />
                  <span className="text-[#991B1B] dark:text-[#FECACA] text-justify">
                    {current.redundantIndices.length === 0
                      ? 'Atenție! Această structură este corectă (0 p) — nu trebuia tăiat niciun cuvânt.'
                      : rs.snipped.length === 0
                      ? 'Expresia conține totuși o abatere (0 p) — cuvintele care trebuiau eliminate sunt marcate cu verde.'
                      : 'Selecție inexactă (0 p) — cuvintele care trebuiau eliminate sunt evidențiate cu verde.'}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#7C1D26] dark:text-[#F09BA3] text-justify">
              Diagnostic: {current.categoryLabel}
            </p>
            <p className="text-sm text-[#1C1917] dark:text-[#F5F2EB] text-justify">
              <strong>Formă corectă:</strong> {current.healthyResult}
            </p>
            <p className="text-sm text-[#44403C] dark:text-[#D6CFC4] leading-relaxed text-justify">
              {current.funnyDiagnosis}
            </p>
            {session.index + 1 >= rounds.length && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>Vezi rezultatul</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <GameBottomControls
        onStop={() => setPaused(true)}
        onRegenerate={handleReplay}
      />
    </div>
  );
};

/* ---------- GAME 2: DETECTORUL DE ERORI COMICE ---------- */
const EMPTY_PEARLS_ROUND: PearlsRoundState = {
  phase: 'detect',
  roundOutcome: null,
  pickedFix: null,
  roundPoints: 0,
  hintActive: false,
};

function createPearlsSession(): SavedPearlsSession {
  return {
    roundIds: shufflePick(COMIC_PEARL_ROUNDS, 20).map((r) => r.id),
    index: 0,
    score: 0,
    correctCount: 0,
    partialCount: 0,
    hintsUsed: 0,
    streak: 0,
    bestStreak: 0,
    done: false,
    roundStates: {},
    orderSeed: Math.floor(Math.random() * 10000),
  };
}

const ComicPearlsGame: React.FC<{
  soundEnabled: boolean;
  lastPerformance?: GameLastPerformance;
  bestScore: number;
  onFinish: (perf: GameLastPerformance) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, lastPerformance, bestScore, onFinish, onSwitchMenu }) => {
  const meta = GAMES_CATALOG[1];
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState<SavedPearlsSession>(() => {
    const saved = loadSavedSession<SavedPearlsSession>('pearls');
    if (saved && saved.roundIds?.length === 20 && saved.roundStates) return saved;
    return createPearlsSession();
  });

  useEffect(() => {
    persistSavedSession('pearls', session);
  }, [session]);

  const rounds: ComicPearlRound[] = useMemo(() => {
    const mapped = session.roundIds
      .map((id) => COMIC_PEARL_ROUNDS.find((r) => r.id === id))
      .filter((r): r is ComicPearlRound => Boolean(r));
    return mapped.length === 20 ? mapped : COMIC_PEARL_ROUNDS.slice(0, 20);
  }, [session.roundIds]);

  const current = rounds[session.index] ?? rounds[0];
  const rs = session.roundStates[session.index] ?? EMPTY_PEARLS_ROUND;

  const shuffledChoices = useMemo(() => {
    if (!current.choices || current.correctChoiceIdx === undefined) return [];
    const mapped = current.choices.map((text, idx) => ({
      text,
      isCorrect: idx === current.correctChoiceIdx,
    }));
    return deterministicShuffle(
      mapped,
      (session.orderSeed ?? 1) + session.index * 31
    );
  }, [current, session.orderSeed, session.index]);

  const handleUseHint = () => {
    if (rs.phase === 'result' || rs.hintActive) return;
    playTone(soundEnabled, 'snip');
    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_PEARLS_ROUND;
      if (prevRound.phase === 'result' || prevRound.hintActive) return prev;
      return {
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        roundStates: {
          ...prev.roundStates,
          [prev.index]: { ...prevRound, hintActive: true },
        },
      };
    });
  };

  const handleVerdict = (claimsPearl: boolean) => {
    if (rs.phase !== 'detect') return;
    if (claimsPearl === current.isComicPearl) {
      if (current.isComicPearl) {
        playTone(soundEnabled, 'snip');
        setSession((prev) => {
          const prevRound = prev.roundStates[prev.index] ?? EMPTY_PEARLS_ROUND;
          return {
            ...prev,
            roundStates: {
              ...prev.roundStates,
              [prev.index]: { ...prevRound, phase: 'fix' },
            },
          };
        });
      } else {
        const pts = Math.max(0, 15 - (rs.hintActive ? 5 : 0));
        playTone(soundEnabled, 'good');
        setSession((prev) => {
          const prevRound = prev.roundStates[prev.index] ?? EMPTY_PEARLS_ROUND;
          const nextStreak = prev.streak + 1;
          return {
            ...prev,
            score: prev.score + pts,
            correctCount: prev.correctCount + 1,
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            roundStates: {
              ...prev.roundStates,
              [prev.index]: {
                ...prevRound,
                phase: 'result',
                roundOutcome: 'full',
                roundPoints: pts,
              },
            },
          };
        });
      }
    } else {
      playTone(soundEnabled, 'bad');
      setSession((prev) => {
        const prevRound = prev.roundStates[prev.index] ?? EMPTY_PEARLS_ROUND;
        return {
          ...prev,
          streak: 0,
          roundStates: {
            ...prev.roundStates,
            [prev.index]: {
              ...prevRound,
              phase: 'result',
              roundOutcome: 'wrong',
              roundPoints: 0,
            },
          },
        };
      });
    }
  };

  const handlePickFix = (choiceIdx: number) => {
    if (rs.phase !== 'fix') return;
    const ok = Boolean(shuffledChoices[choiceIdx]?.isCorrect);
    const basePts = ok ? 15 : 5;
    const pts = Math.max(0, basePts - (rs.hintActive ? 5 : 0));

    if (ok) {
      playTone(soundEnabled, 'good');
    } else {
      playTone(soundEnabled, 'partial');
    }

    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_PEARLS_ROUND;
      const nextStreak = ok ? prev.streak + 1 : 0;
      return {
        ...prev,
        score: prev.score + pts,
        correctCount: prev.correctCount + (ok ? 1 : 0),
        partialCount: prev.partialCount + (ok ? 0 : 1),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        roundStates: {
          ...prev.roundStates,
          [prev.index]: {
            ...prevRound,
            phase: 'result',
            pickedFix: choiceIdx,
            roundOutcome: ok ? 'full' : 'partial',
            roundPoints: pts,
          },
        },
      };
    });
  };

  const handlePrev = () => {
    if (session.index <= 0) return;
    setSession((prev) => ({ ...prev, done: false, index: prev.index - 1 }));
  };

  const handleNext = () => {
    if (session.index + 1 >= rounds.length) {
      if (!session.done) {
        playTone(soundEnabled, 'win');
        onFinish({
          score: session.score,
          maxScore: rounds.length * 15,
          correctCount: session.correctCount,
          partialCount: session.partialCount,
          totalRounds: rounds.length,
          hintsUsed: session.hintsUsed,
        });
      }
      setSession((prev) => ({ ...prev, done: true }));
      return;
    }
    setSession((prev) => ({ ...prev, index: prev.index + 1 }));
  };

  const handleReplay = () => {
    setPaused(false);
    setSession(createPearlsSession());
  };

  if (paused) {
    return (
      <GamePausedCard
        report={buildAbandonFeedbackReport('pearls', session)}
        onContinue={() => setPaused(false)}
        onRegenerate={handleReplay}
      />
    );
  }

  if (session.done) {
    return (
      <GameSummaryCard
        title={meta.title}
        score={session.score}
        maxScore={rounds.length * 15}
        correctCount={session.correctCount}
        partialCount={session.partialCount}
        totalRounds={rounds.length}
        hintsUsed={session.hintsUsed}
        bestStreak={session.bestStreak}
        bestScore={bestScore}
        onReviewLastRound={() =>
          setSession((prev) => ({ ...prev, done: false, index: rounds.length - 1 }))
        }
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  const needleAngle =
    rs.phase === 'detect' ? 0 : current.isComicPearl ? 48 : -48;

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-center justify-end gap-3 pb-3 border-b border-[#DED7CA] dark:border-[#332D27] text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
        <span>
          Enunțul {session.index + 1} / {rounds.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
          {session.score} p
        </span>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#78716C] dark:text-[#A39A8E]">
            {rs.phase === 'detect'
              ? 'Pasul 1: analizați enunțul'
              : rs.phase === 'fix'
              ? 'Pasul 2: alegeți corectarea'
              : 'Rezultat rundă'}
          </span>
          {rs.phase !== 'result' && (
            <button
              type="button"
              onClick={handleUseHint}
              disabled={rs.hintActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default bg-[#FEF3C7]/70 dark:bg-[#78350F]/30 border-[#F59E0B]/50 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/50"
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{rs.hintActive ? 'Indiciu activ (-5 p)' : 'Indiciu (-5 p)'}</span>
            </button>
          )}
        </div>

        {rs.hintActive && (
          <div className="p-3.5 rounded-md bg-[#FEF3C7]/60 dark:bg-[#78350F]/25 border border-[#F59E0B]/40 text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A] text-justify leading-relaxed">
            <strong>Sfat:</strong> {current.hint}
          </div>
        )}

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
            <text
              x="16"
              y="103"
              fontSize="9"
              fill="currentColor"
              className="text-[#14532D] dark:text-[#86EFAC] font-semibold"
            >
              CORECT
            </text>
            <text
              x="148"
              y="103"
              fontSize="9"
              fill="currentColor"
              className="text-[#7C1D26] dark:text-[#FCA5A5] font-semibold"
            >
              EROARE
            </text>
          </svg>
        </div>

        {/* Analyzed Headline with floating left/right side arrows */}
        <blockquote className="relative py-6 px-12 sm:px-14 bg-[#FBF9F5] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg text-center">
          <GameFloatingSideArrows
            canPrev={session.index > 0}
            canNext={rs.phase === 'result' && session.index + 1 < rounds.length}
            highlightNext={rs.phase === 'result'}
            onPrev={handlePrev}
            onNext={handleNext}
          />
          <p className="text-xs uppercase tracking-widest text-[#78716C] dark:text-[#A39A8E] mb-2">
            Enunț analizat
          </p>
          <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] leading-snug">
            „{current.headline}”
          </p>
        </blockquote>

        {rs.phase === 'detect' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleVerdict(true)}
                className="px-5 py-3.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors min-h-[48px] cursor-pointer text-center"
              >
                Eroare involuntar comică (greșit)
              </button>
              <button
                type="button"
                onClick={() => handleVerdict(false)}
                className="px-5 py-3.5 text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#25211D] hover:bg-[#E7DFD1] dark:hover:bg-[#2F2A24] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors min-h-[48px] cursor-pointer text-center"
              >
                Exprimare firească (Totul OK)
              </button>
            </div>
          </div>
        )}

        {rs.phase === 'fix' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] text-justify">
              Identificare corectă! Alegeți acum formularea firească pentru acest enunț (15 p
              integral / 5 p parțial dacă varianta aleasă rămâne eronată):
            </p>
            <div className="space-y-2.5">
              {shuffledChoices.map((ch, cIdx) => (
                <button
                  key={cIdx}
                  type="button"
                  onClick={() => handlePickFix(cIdx)}
                  className="w-full text-justify px-4 py-3 text-sm bg-[#FBF9F5] dark:bg-[#25211D] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24] border border-[#DED7CA] dark:border-[#332D27] rounded-md text-[#1C1917] dark:text-[#F5F2EB] transition-colors min-h-[44px] cursor-pointer leading-relaxed"
                >
                  {ch.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {rs.phase === 'result' && (
          <div
            className={`p-5 rounded-md border space-y-3 ${
              rs.roundOutcome === 'full'
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : rs.roundOutcome === 'partial'
                ? 'bg-[#FFFBEB] dark:bg-[#78350F]/30 border-[#FCD34D] dark:border-[#B45309]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold text-justify">
              {rs.roundOutcome === 'full'
                ? `Răspuns corect! +${rs.roundPoints} puncte${
                    rs.hintActive ? ' (cu indiciu -5 p)' : ''
                  }`
                : rs.roundOutcome === 'partial'
                ? `Punctaj parțial (+${rs.roundPoints} p${
                    rs.hintActive ? ' cu indiciu -5 p' : ''
                  }): ați identificat corect eroarea, însă varianta aleasă mai conține o abatere.`
                : 'Răspuns inexact (0 p). Consultați explicația de mai jos.'}
            </p>
            {rs.pickedFix !== null && shuffledChoices.find((c) => c.isCorrect) && (
              <p className="text-sm text-[#14532D] dark:text-[#A7F3D0] text-justify">
                <strong>Varianta corectă:</strong>{' '}
                {shuffledChoices.find((c) => c.isCorrect)?.text}
              </p>
            )}
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed text-justify">
              {current.explanation}
            </p>
            {session.index + 1 >= rounds.length && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>Vezi rezultatul</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <GameBottomControls
        onStop={() => setPaused(true)}
        onRegenerate={handleReplay}
      />
    </div>
  );
};

/* ---------- GAME 3: BALANȚA CUVINTELOR ---------- */
const EMPTY_ALCHEMIST_ROUND: AlchemistRoundState = {
  picked: null,
  roundPoints: 0,
  hintActive: false,
};

function createAlchemistSession(): SavedAlchemistSession {
  return {
    roundIds: shufflePick(ALCHEMIST_ROUNDS, 20).map((r) => r.id),
    index: 0,
    score: 0,
    correctCount: 0,
    partialCount: 0,
    hintsUsed: 0,
    streak: 0,
    bestStreak: 0,
    done: false,
    roundStates: {},
  };
}

const AlchemistGame: React.FC<{
  soundEnabled: boolean;
  lastPerformance?: GameLastPerformance;
  bestScore: number;
  onFinish: (perf: GameLastPerformance) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, lastPerformance, bestScore, onFinish, onSwitchMenu }) => {
  const meta = GAMES_CATALOG[2];
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState<SavedAlchemistSession>(() => {
    const saved = loadSavedSession<SavedAlchemistSession>('alchemist');
    if (saved && saved.roundIds?.length === 20 && saved.roundStates) return saved;
    return createAlchemistSession();
  });

  useEffect(() => {
    persistSavedSession('alchemist', session);
  }, [session]);

  const rounds: AlchemistRound[] = useMemo(() => {
    const mapped = session.roundIds
      .map((id) => ALCHEMIST_ROUNDS.find((r) => r.id === id))
      .filter((r): r is AlchemistRound => Boolean(r));
    return mapped.length === 20 ? mapped : ALCHEMIST_ROUNDS.slice(0, 20);
  }, [session.roundIds]);

  const current = rounds[session.index] ?? rounds[0];
  const rs = session.roundStates[session.index] ?? EMPTY_ALCHEMIST_ROUND;
  const isCorrect = rs.picked !== null && rs.picked === current.correctIndex;

  const handleUseHint = () => {
    if (rs.picked !== null || rs.hintActive) return;
    playTone(soundEnabled, 'snip');
    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_ALCHEMIST_ROUND;
      if (prevRound.picked !== null || prevRound.hintActive) return prev;
      return {
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        roundStates: {
          ...prev.roundStates,
          [prev.index]: { ...prevRound, hintActive: true },
        },
      };
    });
  };

  const handleChoose = (optIdx: 0 | 1) => {
    if (rs.picked !== null) return;
    const ok = optIdx === current.correctIndex;
    const pts = ok ? (rs.hintActive ? 10 : 15) : 0;
    const isPartial = ok && rs.hintActive;

    if (ok) {
      playTone(soundEnabled, isPartial ? 'partial' : 'good');
    } else {
      playTone(soundEnabled, 'bad');
    }

    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_ALCHEMIST_ROUND;
      const nextStreak = ok ? prev.streak + 1 : 0;
      return {
        ...prev,
        score: prev.score + pts,
        correctCount: prev.correctCount + (ok && !isPartial ? 1 : 0),
        partialCount: prev.partialCount + (isPartial ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        roundStates: {
          ...prev.roundStates,
          [prev.index]: {
            ...prevRound,
            picked: optIdx,
            roundPoints: pts,
          },
        },
      };
    });
  };

  const handlePrev = () => {
    if (session.index <= 0) return;
    setSession((prev) => ({ ...prev, done: false, index: prev.index - 1 }));
  };

  const handleNext = () => {
    if (session.index + 1 >= rounds.length) {
      if (!session.done) {
        playTone(soundEnabled, 'win');
        onFinish({
          score: session.score,
          maxScore: rounds.length * 15,
          correctCount: session.correctCount,
          partialCount: session.partialCount,
          totalRounds: rounds.length,
          hintsUsed: session.hintsUsed,
        });
      }
      setSession((prev) => ({ ...prev, done: true }));
      return;
    }
    setSession((prev) => ({ ...prev, index: prev.index + 1 }));
  };

  const handleReplay = () => {
    setPaused(false);
    setSession(createAlchemistSession());
  };

  if (paused) {
    return (
      <GamePausedCard
        report={buildAbandonFeedbackReport('alchemist', session)}
        onContinue={() => setPaused(false)}
        onRegenerate={handleReplay}
      />
    );
  }

  if (session.done) {
    return (
      <GameSummaryCard
        title={meta.title}
        score={session.score}
        maxScore={rounds.length * 15}
        correctCount={session.correctCount}
        partialCount={session.partialCount}
        totalRounds={rounds.length}
        hintsUsed={session.hintsUsed}
        bestStreak={session.bestStreak}
        bestScore={bestScore}
        onReviewLastRound={() =>
          setSession((prev) => ({ ...prev, done: false, index: rounds.length - 1 }))
        }
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  const tiltDeg = rs.picked === null ? 0 : rs.picked === 0 ? -9 : 9;

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-center justify-end gap-3 pb-3 border-b border-[#DED7CA] dark:border-[#332D27] text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
        <span>
          Runda {session.index + 1} / {rounds.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
          {session.score} p
        </span>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#78716C] dark:text-[#A39A8E]">
            Alegeți forma literară corectă
          </span>
          {rs.picked === null && (
            <button
              type="button"
              onClick={handleUseHint}
              disabled={rs.hintActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default bg-[#FEF3C7]/70 dark:bg-[#78350F]/30 border-[#F59E0B]/50 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/50"
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{rs.hintActive ? 'Indiciu activ (-5 p)' : 'Indiciu (-5 p)'}</span>
            </button>
          )}
        </div>

        {rs.hintActive && (
          <div className="p-3.5 rounded-md bg-[#FEF3C7]/60 dark:bg-[#78350F]/25 border border-[#F59E0B]/40 text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A] text-justify leading-relaxed">
            <strong>Sfat:</strong> {current.hint}
          </div>
        )}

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

        <div className="relative py-4 px-12 sm:px-14 bg-[#FBF9F5] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg">
          <GameFloatingSideArrows
            canPrev={session.index > 0}
            canNext={rs.picked !== null && session.index + 1 < rounds.length}
            highlightNext={rs.picked !== null}
            onPrev={handlePrev}
            onNext={handleNext}
          />
          <p className="font-serif text-xl sm:text-2xl text-center text-[#1C1917] dark:text-[#F5F2EB] leading-relaxed">
            {current.sentenceBefore}
            <span className="inline-block min-w-[110px] border-b-2 border-[#7C1D26] dark:border-[#E06C78] px-2 text-[#7C1D26] dark:text-[#E06C78] font-semibold">
              {rs.picked !== null ? current.options[rs.picked] : '...'}
            </span>
            {current.sentenceAfter}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {current.options.map((opt, optIdx) => {
            const idxCast = optIdx as 0 | 1;
            const isPickedThis = rs.picked === idxCast;
            const isRightOpt = idxCast === current.correctIndex;

            let cardStyle =
              'bg-[#FBF9F5] dark:bg-[#25211D] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:border-[#7C1D26] dark:hover:border-[#E06C78]';

            if (rs.picked !== null) {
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
                disabled={rs.picked !== null}
                onClick={() => handleChoose(idxCast)}
                className={`p-5 rounded-lg border text-center font-serif text-2xl font-semibold transition-all cursor-pointer min-h-[72px] flex items-center justify-center gap-2 ${cardStyle}`}
              >
                <Scale className="w-4 h-4 opacity-70" aria-hidden="true" />
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {rs.picked !== null && (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              isCorrect
                ? rs.hintActive
                  ? 'bg-[#FFFBEB] dark:bg-[#78350F]/30 border-[#FCD34D] dark:border-[#B45309]'
                  : 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold text-justify">
              {isCorrect
                ? rs.hintActive
                  ? `Răspuns corect cu indiciu (punctaj parțial): +${rs.roundPoints} puncte`
                  : `Alegere corectă integral! +${rs.roundPoints} puncte`
                : `${current.wrongTease} (0 p)`}
            </p>
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed text-justify">
              {current.correctNote}
            </p>
            {session.index + 1 >= rounds.length && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>Vezi rezultatul</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <GameBottomControls
        onStop={() => setPaused(true)}
        onRegenerate={handleReplay}
      />
    </div>
  );
};

/* ---------- GAME 4: TRADUCĂTORUL DE CULTISME ---------- */
const EMPTY_CULTISM_ROUND: CultismRoundState = {
  picked: null,
  eliminatedIndices: [],
  attemptsUsed: 0,
  roundOutcome: null,
  roundPoints: 0,
  hintActive: false,
};

function createCultismSession(): SavedCultismSession {
  return {
    roundIds: shufflePick(CULTISM_ROUNDS, 20).map((r) => r.id),
    index: 0,
    score: 0,
    correctCount: 0,
    partialCount: 0,
    hintsUsed: 0,
    streak: 0,
    bestStreak: 0,
    done: false,
    roundStates: {},
    orderSeed: Math.floor(Math.random() * 10000),
  };
}

const CultismGame: React.FC<{
  soundEnabled: boolean;
  lastPerformance?: GameLastPerformance;
  bestScore: number;
  onFinish: (perf: GameLastPerformance) => void;
  onSwitchMenu: () => void;
}> = ({ soundEnabled, lastPerformance, bestScore, onFinish, onSwitchMenu }) => {
  const meta = GAMES_CATALOG[3];
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState<SavedCultismSession>(() => {
    const saved = loadSavedSession<SavedCultismSession>('cultisms');
    if (saved && saved.roundIds?.length === 20 && saved.roundStates) return saved;
    return createCultismSession();
  });

  useEffect(() => {
    persistSavedSession('cultisms', session);
  }, [session]);

  const rounds: CultismRound[] = useMemo(() => {
    const mapped = session.roundIds
      .map((id) => CULTISM_ROUNDS.find((r) => r.id === id))
      .filter((r): r is CultismRound => Boolean(r));
    return mapped.length === 20 ? mapped : CULTISM_ROUNDS.slice(0, 20);
  }, [session.roundIds]);

  const current = rounds[session.index] ?? rounds[0];
  const rs = session.roundStates[session.index] ?? EMPTY_CULTISM_ROUND;

  const shuffledOptions = useMemo(() => {
    const mapped = current.options.map((text, idx) => ({
      text,
      isCorrect: idx === current.correctIndex,
    }));
    return deterministicShuffle(
      mapped,
      (session.orderSeed ?? 1) + session.index * 37
    );
  }, [current, session.orderSeed, session.index]);

  const handleUseHint = () => {
    if (rs.roundOutcome !== null || rs.hintActive) return;
    playTone(soundEnabled, 'snip');
    setSession((prev) => {
      const prevRound = prev.roundStates[prev.index] ?? EMPTY_CULTISM_ROUND;
      if (prevRound.roundOutcome !== null || prevRound.hintActive) return prev;
      return {
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        roundStates: {
          ...prev.roundStates,
          [prev.index]: { ...prevRound, hintActive: true },
        },
      };
    });
  };

  const handleChoose = (optIdx: number) => {
    if (rs.roundOutcome !== null || rs.eliminatedIndices.includes(optIdx)) {
      return;
    }

    const ok = Boolean(shuffledOptions[optIdx]?.isCorrect);

    if (ok) {
      const isSecondTry = rs.attemptsUsed > 0;
      const basePts = isSecondTry ? 7 : 15;
      const pts = Math.max(0, basePts - (rs.hintActive ? 4 : 0));
      const outcome: 'full' | 'partial' = isSecondTry ? 'partial' : 'full';

      playTone(soundEnabled, isSecondTry ? 'partial' : 'good');
      setSession((prev) => {
        const prevRound = prev.roundStates[prev.index] ?? EMPTY_CULTISM_ROUND;
        const nextStreak = prev.streak + 1;
        return {
          ...prev,
          score: prev.score + pts,
          correctCount: prev.correctCount + (outcome === 'full' ? 1 : 0),
          partialCount: prev.partialCount + (outcome === 'partial' ? 1 : 0),
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          roundStates: {
            ...prev.roundStates,
            [prev.index]: {
              ...prevRound,
              picked: optIdx,
              attemptsUsed: prevRound.attemptsUsed + 1,
              roundOutcome: outcome,
              roundPoints: pts,
            },
          },
        };
      });
      return;
    }

    if (rs.attemptsUsed === 0) {
      playTone(soundEnabled, 'bad');
      setSession((prev) => {
        const prevRound = prev.roundStates[prev.index] ?? EMPTY_CULTISM_ROUND;
        return {
          ...prev,
          roundStates: {
            ...prev.roundStates,
            [prev.index]: {
              ...prevRound,
              attemptsUsed: 1,
              eliminatedIndices: [...prevRound.eliminatedIndices, optIdx],
            },
          },
        };
      });
    } else {
      playTone(soundEnabled, 'bad');
      setSession((prev) => {
        const prevRound = prev.roundStates[prev.index] ?? EMPTY_CULTISM_ROUND;
        return {
          ...prev,
          streak: 0,
          roundStates: {
            ...prev.roundStates,
            [prev.index]: {
              ...prevRound,
              picked: optIdx,
              attemptsUsed: 2,
              eliminatedIndices: [...prevRound.eliminatedIndices, optIdx],
              roundOutcome: 'wrong',
              roundPoints: 0,
            },
          },
        };
      });
    }
  };

  const handlePrev = () => {
    if (session.index <= 0) return;
    setSession((prev) => ({ ...prev, done: false, index: prev.index - 1 }));
  };

  const handleNext = () => {
    if (session.index + 1 >= rounds.length) {
      if (!session.done) {
        playTone(soundEnabled, 'win');
        onFinish({
          score: session.score,
          maxScore: rounds.length * 15,
          correctCount: session.correctCount,
          partialCount: session.partialCount,
          totalRounds: rounds.length,
          hintsUsed: session.hintsUsed,
        });
      }
      setSession((prev) => ({ ...prev, done: true }));
      return;
    }
    setSession((prev) => ({ ...prev, index: prev.index + 1 }));
  };

  const handleReplay = () => {
    setPaused(false);
    setSession(createCultismSession());
  };

  if (paused) {
    return (
      <GamePausedCard
        report={buildAbandonFeedbackReport('cultisms', session)}
        onContinue={() => setPaused(false)}
        onRegenerate={handleReplay}
      />
    );
  }

  if (session.done) {
    return (
      <GameSummaryCard
        title={meta.title}
        score={session.score}
        maxScore={rounds.length * 15}
        correctCount={session.correctCount}
        partialCount={session.partialCount}
        totalRounds={rounds.length}
        hintsUsed={session.hintsUsed}
        bestStreak={session.bestStreak}
        bestScore={bestScore}
        onReviewLastRound={() =>
          setSession((prev) => ({ ...prev, done: false, index: rounds.length - 1 }))
        }
        onReplay={handleReplay}
        onMenu={onSwitchMenu}
      />
    );
  }

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-center justify-end gap-3 pb-3 border-b border-[#DED7CA] dark:border-[#332D27] text-sm tabular-nums text-[#57534E] dark:text-[#B8B0A4]">
        <span>
          Replica {session.index + 1} / {rounds.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-semibold text-[#7C1D26] dark:text-[#E06C78]">
          {session.score} p
        </span>
      </div>

      <section className="bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#78716C] dark:text-[#A39A8E]">
            {rs.attemptsUsed === 1 && rs.roundOutcome === null
              ? 'A doua încercare (7 p parțial disponibile)'
              : 'Încercarea 1 (15 p integral)'}
          </span>

          {rs.roundOutcome === null && (
            <button
              type="button"
              onClick={handleUseHint}
              disabled={rs.hintActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default bg-[#FEF3C7]/70 dark:bg-[#78350F]/30 border-[#F59E0B]/50 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/50"
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{rs.hintActive ? 'Indiciu activ (-4 p)' : 'Indiciu (-4 p)'}</span>
            </button>
          )}
        </div>

        {rs.hintActive && (
          <div className="p-3.5 rounded-md bg-[#FEF3C7]/60 dark:bg-[#78350F]/25 border border-[#F59E0B]/40 text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A] text-justify leading-relaxed">
            <strong>Sfat:</strong> {current.hint}
          </div>
        )}

        <div className="relative py-5 px-12 sm:px-14 bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg space-y-2">
          <GameFloatingSideArrows
            canPrev={session.index > 0}
            canNext={rs.roundOutcome !== null && session.index + 1 < rounds.length}
            highlightNext={rs.roundOutcome !== null}
            onPrev={handlePrev}
            onNext={handleNext}
          />
          <div className="flex items-center gap-2 text-xs text-[#7C1D26] dark:text-[#E06C78] font-semibold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exprimare pretențioasă ({current.highlightedSnobbery})</span>
          </div>
          <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB] text-justify">
            „{current.pompousSentence}”
          </p>
        </div>

        {rs.attemptsUsed === 1 && rs.roundOutcome === null && (
          <p className="text-xs sm:text-sm font-medium text-[#92400E] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#78350F]/25 border border-[#FCD34D]/60 rounded-md px-3.5 py-2.5 text-justify">
            Varianta aleasă anterior păstrează o formulare improprie. Mai aveți o încercare
            pentru punctaj parțial (+{rs.hintActive ? 3 : 7} p)!
          </p>
        )}

        <div className="space-y-3">
          {shuffledOptions.map((opt, idx) => {
            const isEliminated = rs.eliminatedIndices.includes(idx);
            const isResolved = rs.roundOutcome !== null;
            const isPickedThis = rs.picked === idx;

            let rowStyle =
              'bg-[#FBF9F5] dark:bg-[#25211D] border-[#DED7CA] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#2F2A24]';

            if (isResolved) {
              if (opt.isCorrect) {
                rowStyle =
                  'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#059669] dark:border-[#6EE7B7] text-[#14532D] dark:text-[#A7F3D0] font-medium';
              } else if (isPickedThis || isEliminated) {
                rowStyle =
                  'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#DC2626] dark:border-[#FCA5A5] text-[#991B1B] dark:text-[#FECACA]';
              }
            } else if (isEliminated) {
              rowStyle =
                'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FECACA] opacity-65 cursor-not-allowed line-through';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isResolved || isEliminated}
                onClick={() => handleChoose(idx)}
                className={`w-full text-justify px-4 py-3.5 rounded-md border text-sm sm:text-base transition-colors cursor-pointer min-h-[48px] leading-relaxed ${rowStyle}`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>

        {rs.roundOutcome !== null && (
          <div
            className={`p-5 rounded-md border space-y-2 ${
              rs.roundOutcome === 'full'
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#047857]'
                : rs.roundOutcome === 'partial'
                ? 'bg-[#FFFBEB] dark:bg-[#78350F]/30 border-[#FCD34D] dark:border-[#B45309]'
                : 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#991B1B]'
            }`}
          >
            <p className="text-sm font-semibold text-justify">
              {rs.roundOutcome === 'full'
                ? `Exprimare corectă și firească din prima încercare! +${rs.roundPoints} puncte${
                    rs.hintActive ? ' (cu indiciu -4 p)' : ''
                  }`
                : rs.roundOutcome === 'partial'
                ? `Punctaj parțial din a doua încercare (+${rs.roundPoints} p${
                    rs.hintActive ? ' cu indiciu -4 p' : ''
                  }): expresie corectă identificată!`
                : 'Răspuns inexact la ambele încercări (0 p).'}
            </p>
            <p className="text-sm text-[#292524] dark:text-[#E7E2D8] leading-relaxed text-justify">
              {current.explanation}
            </p>
            {session.index + 1 >= rounds.length && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>Vezi rezultatul</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <GameBottomControls
        onStop={() => setPaused(true)}
        onRegenerate={handleReplay}
      />
    </div>
  );
};
