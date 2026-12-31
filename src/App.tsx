import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileText } from 'lucide-react';
import { DocumentViewer } from './components/DocumentViewer';
import { QuizModule } from './components/QuizModule';
import { GAMES_CATALOG, GameId, GamesModule } from './components/GamesModule';
import { AppHeader } from './components/AppHeader';
import { AppTitleBanner } from './components/AppTitleBanner';
import { MainNavGrid, MainSection } from './components/MainNavGrid';
import {
  ACCESS_CODE_SHA256,
  ACCESS_SESSION_KEY,
  AccessGate,
} from './components/AccessGate';
import { ABATERI_SECTIONS } from './data/abateriLingvisticeData';
import { GRESELI_EXERCISES } from './data/greseliFrecventeData';
import doomHeroImg from './assets/images/doom_dictionary_hero_1797415516188.jpg';
import grammarAccentImg from './assets/images/grammar_manuscript_accent_1797415518947.jpg';

type ViewMode = 'home' | 'greseli' | 'abateri' | 'games' | 'quiz';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA';
}

interface CoverSearchMatch {
  key: string;
  kind: 'abatere' | 'greseala' | 'joc';
  sourceLabel: string;
  title: string;
  snippet: string;
  sectionId?: string;
  gameId?: GameId;
  queryToForward?: string;
}

export function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [lastLessonView, setLastLessonView] = useState<'abateri' | 'greseli'>('abateri');
  const [homeSearch, setHomeSearch] = useState('');
  const [viewerInitQuery, setViewerInitQuery] = useState('');
  const [viewerInitSectionId, setViewerInitSectionId] = useState<string | null>(null);
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);

  const [heroImgError, setHeroImgError] = useState(false);
  const [accentImgError, setAccentImgError] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ACCESS_SESSION_KEY) === ACCESS_CODE_SHA256;
    } catch {
      return false;
    }
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lrc-theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('lrc-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (!isEditableTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (!isEditableTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (!isEditableTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement || !isEditableTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 's' || key === 'p' || key === 'u') {
        e.preventDefault();
        return;
      }
      if ((key === 'c' || key === 'x') && !isEditableTarget(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const normalizedSearch = homeSearch.trim().toLowerCase();

  const coverSearchResults = useMemo<CoverSearchMatch[]>(() => {
    if (!normalizedSearch) return [];
    const results: CoverSearchMatch[] = [];

    // 1. Search Abateri lingvistice sections and their entries
    for (const sec of ABATERI_SECTIONS) {
      const titleMatch = sec.title.toLowerCase().includes(normalizedSearch);
      const allEntries: string[] = [
        ...(sec.intro ? [sec.intro] : []),
        ...(sec.items ?? []),
        ...(sec.notes ?? []),
        ...(sec.acceptedForms ?? []),
        ...(sec.frequentCultisms ?? []),
        ...(sec.cliches ?? []),
        ...(sec.comicErrors ?? []),
        ...(sec.pairs?.map((p) => `${p.wrong} -> ${p.correct}`) ?? []),
        ...(sec.bullets?.map((b) => `${b.wrongSentence} / ${b.correctSentence}`) ?? []),
        ...(sec.subsections?.flatMap((sub) => [
          sub.title,
          ...(sub.items ?? []),
          ...(sub.notes ?? []),
        ]) ?? []),
      ];

      const matchedEntry = allEntries.find((entry) =>
        entry.toLowerCase().includes(normalizedSearch)
      );

      if (titleMatch || matchedEntry) {
        results.push({
          key: `ab-${sec.id}`,
          kind: 'abatere',
          sourceLabel: 'Abateri lingvistice',
          title: `${sec.code}. ${sec.title}`,
          snippet: matchedEntry || sec.intro || 'Deschide categoria',
          sectionId: sec.id,
          queryToForward: titleMatch ? '' : homeSearch.trim(),
        });
      }
    }

    // 2. Search Greșeli frecvente exercises
    for (const ex of GRESELI_EXERCISES) {
      if (
        ex.text.toLowerCase().includes(normalizedSearch) ||
        String(ex.id) === normalizedSearch
      ) {
        results.push({
          key: `gr-${ex.id}`,
          kind: 'greseala',
          sourceLabel: 'Greșeli frecvente',
          title: `Enunțul ${ex.id}`,
          snippet: ex.text,
          queryToForward: homeSearch.trim(),
        });
        if (results.filter((r) => r.kind === 'greseala').length >= 6) break;
      }
    }

    // 3. Search Jocuri
    for (const g of GAMES_CATALOG) {
      if (
        g.title.toLowerCase().includes(normalizedSearch) ||
        g.subtitle.toLowerCase().includes(normalizedSearch) ||
        g.description.toLowerCase().includes(normalizedSearch)
      ) {
        results.push({
          key: `gm-${g.id}`,
          kind: 'joc',
          sourceLabel: 'Jocuri',
          title: g.title,
          snippet: g.description,
          gameId: g.id,
        });
      }
    }

    return results.slice(0, 12);
  }, [homeSearch, normalizedSearch]);

  const handleOpenSearchMatch = (match: CoverSearchMatch) => {
    if (match.kind === 'abatere') {
      setViewerInitSectionId(match.sectionId ?? null);
      setViewerInitQuery(match.queryToForward ?? '');
      setLastLessonView('abateri');
      setView('abateri');
      window.scrollTo({ top: 0 });
    } else if (match.kind === 'greseala') {
      setViewerInitSectionId(null);
      setViewerInitQuery(match.queryToForward ?? '');
      setLastLessonView('greseli');
      setView('greseli');
      window.scrollTo({ top: 0 });
    } else if (match.kind === 'joc') {
      setActiveGameId(match.gameId ?? null);
      setView('games');
      window.scrollTo({ top: 0 });
    }
  };

  const handleReturnHome = () => {
    setView('home');
    setViewerInitQuery('');
    setViewerInitSectionId(null);
    window.scrollTo({ top: 0 });
  };

  const handleNavigate = (dest: Exclude<MainSection, 'home'>) => {
    setViewerInitQuery('');
    setViewerInitSectionId(null);
    if (dest === 'abateri' || dest === 'greseli') {
      setLastLessonView(dest);
    }
    setView(dest);
  };

  const handleExitGamesToLessons = () => {
    setViewerInitQuery('');
    setViewerInitSectionId(null);
    setView(lastLessonView);
    window.scrollTo({ top: 0 });
  };

  let activeContent: React.ReactNode;

  if (!isAuthenticated) {
    activeContent = (
      <AccessGate
        isDark={isDark}
        onSetDark={setIsDark}
        onUnlock={() => setIsAuthenticated(true)}
      />
    );
  } else if (view === 'greseli' || view === 'abateri') {
    activeContent = (
      <DocumentViewer
        docType={view}
        onBack={handleReturnHome}
        onNavigate={handleNavigate}
        isDark={isDark}
        onSetDark={setIsDark}
        initialSearchQuery={viewerInitQuery}
        initialSectionId={viewerInitSectionId}
      />
    );
  } else if (view === 'games') {
    activeContent = (
      <GamesModule
        onBack={handleReturnHome}
        onExitToLessons={handleExitGamesToLessons}
        isDark={isDark}
        onSetDark={setIsDark}
        activeGame={activeGameId}
        onChangeActiveGame={setActiveGameId}
      />
    );
  } else if (view === 'quiz') {
    activeContent = (
      <QuizModule
        onBack={handleReturnHome}
        onNavigate={handleNavigate}
        onExitToLessons={handleExitGamesToLessons}
        isDark={isDark}
        onSetDark={setIsDark}
      />
    );
  } else {
    const searchDropdown =
      normalizedSearch.length > 0 ? (
        <div className="bg-white dark:bg-[#1D1A17] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg divide-y divide-[#EBE5DA] dark:divide-[#2C2722] overflow-hidden shadow-lg text-left max-h-[65vh] overflow-y-auto">
          {coverSearchResults.length === 0 ? (
            <p className="px-4 py-3 text-sm text-[#57534E] dark:text-[#B8B0A4] text-justify">
              Nu s-au găsit rezultate pentru „{homeSearch.trim()}”.
            </p>
          ) : (
            coverSearchResults.map((match) => (
              <button
                key={match.key}
                type="button"
                onClick={() => handleOpenSearchMatch(match)}
                className="w-full text-left px-4 py-2.5 hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7C1D26] dark:text-[#E06C78] font-medium">
                  <span>{match.sourceLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1C1917] dark:text-[#F5F2EB] font-semibold">
                    {match.title}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#44403C] dark:text-[#D6CFC4] line-clamp-2 mt-0.5 text-justify">
                  {match.snippet}
                </p>
              </button>
            ))
          )}
        </div>
      ) : null;

    activeContent = (
      <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] flex flex-col transition-colors">
        <AppHeader
          onGoHome={handleReturnHome}
          isDark={isDark}
          onSetDark={setIsDark}
          searchValue={homeSearch}
          onSearchChange={setHomeSearch}
          onSearchEnter={() => {
            if (coverSearchResults.length > 0) {
              handleOpenSearchMatch(coverSearchResults[0]);
            }
          }}
          searchResults={searchDropdown}
        />

        <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 flex-1 flex flex-col">
          <AppTitleBanner />

          {/* Compact Multi-Column Navigation Buttons */}
          <div className="pb-6 mb-6 border-b border-[#DED7CA] dark:border-[#332D27]">
            <MainNavGrid activeSection="home" onNavigate={handleNavigate} />
          </div>

          {/* Editorial Illustrations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch flex-1">
            <figure className="flex flex-col bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg overflow-hidden">
              <div className="relative flex-1 min-h-[240px] max-h-[380px] bg-[#EBE5DA] dark:bg-[#25211D]">
                {!heroImgError ? (
                  <img
                    src={doomHeroImg}
                    alt="Dicționarul ortografic, ortoepic și morfologic al limbii române deschis pe masa de studiu"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F2EDE4] to-[#E5DDD0] dark:from-[#1D1A17] dark:to-[#28231F]">
                    <BookOpen className="w-10 h-10 text-[#7C1D26] dark:text-[#E06C78] mb-3" />
                    <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                      Dicționarul ortografic, ortoepic și morfologic
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="px-4 py-3 text-xs font-serif italic text-[#57534E] dark:text-[#B8B0A4] border-t border-[#EBE5DA] dark:border-[#332D27] bg-white dark:bg-[#1D1A17] text-justify">
                Dicționarul ortografic, ortoepic și morfologic al limbii române
              </figcaption>
            </figure>

            <figure className="flex flex-col bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg overflow-hidden">
              <div className="relative flex-1 min-h-[240px] max-h-[380px] bg-[#EBE5DA] dark:bg-[#25211D]">
                {!accentImgError ? (
                  <img
                    src={grammarAccentImg}
                    alt="Volume de gramatică, dicționar explicativ și etimologii românești pe biroul de lectură"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => setAccentImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F2EDE4] to-[#E5DDD0] dark:from-[#1D1A17] dark:to-[#28231F]">
                    <FileText className="w-10 h-10 text-[#7C1D26] dark:text-[#E06C78] mb-3" />
                    <span className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                      Normă literară și exercițiu filologic
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="px-4 py-3 text-xs font-serif italic text-[#57534E] dark:text-[#B8B0A4] border-t border-[#EBE5DA] dark:border-[#332D27] bg-white dark:bg-[#1D1A17] text-justify">
                Gramatica limbii române și lucrări normative de referință
              </figcaption>
            </figure>
          </div>

          <footer className="mt-10 pt-5 border-t border-[#DED7CA] dark:border-[#332D27] text-center">
            <p className="text-xs text-[#78716C] dark:text-[#A39A8E]">
              Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
            </p>
          </footer>
        </main>
      </div>
    );
  }

  return (
    <>
      <div className="lrc-app-shell">{activeContent}</div>
      <div className="lrc-print-guard" aria-hidden="true">
        <div className="max-w-lg mx-auto space-y-3 border border-[#DED7CA] rounded-lg p-8 bg-white">
          <p className="font-serif text-2xl font-semibold text-[#7C1D26]">
            Tipărire dezactivată
          </p>
          <p className="text-sm text-[#44403C]">
            Acest material educațional este protejat și nu poate fi tipărit sau exportat în PDF.
          </p>
          <p className="text-xs text-[#78716C]">
            Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
          </p>
        </div>
      </div>
    </>
  );
}

export default App;
