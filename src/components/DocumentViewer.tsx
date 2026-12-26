import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronRight,
  ExternalLink,
  FileText,
  Gamepad2,
} from 'lucide-react';
import { GRESELI_DOC_INFO, GRESELI_EXERCISES } from '../data/greseliFrecventeData';
import { ABATERI_DOC_INFO, ABATERI_SECTIONS } from '../data/abateriLingvisticeData';
import { ScrollNavControls } from './ScrollNavControls';
import { ThemeSwitch } from './ThemeSwitch';
import { ProjectionButton } from './ProjectionButton';
import { CenteredSearchBar } from './CenteredSearchBar';

export type AppViewDestination = 'home' | 'greseli' | 'abateri' | 'games' | 'quiz';

interface DocumentViewerProps {
  docType: 'greseli' | 'abateri';
  onBack: () => void;
  onNavigate: (dest: AppViewDestination) => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  initialSearchQuery?: string;
  initialSectionId?: string | null;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  docType,
  onBack,
  onNavigate,
  isDark,
  onSetDark,
  initialSearchQuery = '',
  initialSectionId = null,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(initialSectionId);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setActiveSectionId(initialSectionId);
  }, [initialSectionId]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredExercises = useMemo(() => {
    if (!normalizedQuery) return GRESELI_EXERCISES;
    return GRESELI_EXERCISES.filter(
      (item) =>
        item.text.toLowerCase().includes(normalizedQuery) ||
        String(item.id) === normalizedQuery
    );
  }, [normalizedQuery]);

  const filteredSections = useMemo(() => {
    if (!activeSectionId && !normalizedQuery) return [];

    const baseSections = activeSectionId
      ? ABATERI_SECTIONS.filter((sec) => sec.id === activeSectionId)
      : ABATERI_SECTIONS;

    if (!normalizedQuery) return baseSections;

    return baseSections
      .map((sec) => {
        const matchHeader =
          sec.title.toLowerCase().includes(normalizedQuery) ||
          (sec.intro && sec.intro.toLowerCase().includes(normalizedQuery));

        const subsections = sec.subsections
          ?.map((sub) => ({
            ...sub,
            items: sub.items?.filter((i) => i.toLowerCase().includes(normalizedQuery)),
          }))
          .filter(
            (sub) =>
              sub.title.toLowerCase().includes(normalizedQuery) ||
              (sub.items && sub.items.length > 0)
          );

        const items = sec.items?.filter((i) => i.toLowerCase().includes(normalizedQuery));
        const pairs = sec.pairs?.filter(
          (p) =>
            p.wrong.toLowerCase().includes(normalizedQuery) ||
            p.correct.toLowerCase().includes(normalizedQuery)
        );
        const bullets = sec.bullets?.filter(
          (b) =>
            b.wrongSentence.toLowerCase().includes(normalizedQuery) ||
            b.correctSentence.toLowerCase().includes(normalizedQuery)
        );
        const frequentCultisms = sec.frequentCultisms?.filter((c) =>
          c.toLowerCase().includes(normalizedQuery)
        );
        const cliches = sec.cliches?.filter((c) =>
          c.toLowerCase().includes(normalizedQuery)
        );
        const comicErrors = sec.comicErrors?.filter((c) =>
          c.toLowerCase().includes(normalizedQuery)
        );

        const hasMatches =
          matchHeader ||
          (subsections && subsections.length > 0) ||
          (items && items.length > 0) ||
          (pairs && pairs.length > 0) ||
          (bullets && bullets.length > 0) ||
          (frequentCultisms && frequentCultisms.length > 0) ||
          (cliches && cliches.length > 0) ||
          (comicErrors && comicErrors.length > 0);

        if (!hasMatches) return null;

        return {
          ...sec,
          subsections: matchHeader ? sec.subsections : subsections,
          items: matchHeader ? sec.items : items,
          pairs: matchHeader ? sec.pairs : pairs,
          bullets: matchHeader ? sec.bullets : bullets,
          frequentCultisms: matchHeader ? sec.frequentCultisms : frequentCultisms,
          cliches: matchHeader ? sec.cliches : cliches,
          comicErrors: matchHeader ? sec.comicErrors : comicErrors,
        };
      })
      .filter(Boolean) as typeof ABATERI_SECTIONS;
  }, [activeSectionId, normalizedQuery]);

  const handleSelectAbatere = (sectionId: string) => {
    setSearchQuery('');
    setActiveSectionId((prev) => (prev === sectionId ? null : sectionId));
  };

  const docTitle =
    docType === 'greseli' ? GRESELI_DOC_INFO.title : ABATERI_DOC_INFO.title;

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-20 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-sm border-b border-[#DED7CA] dark:border-[#332D27]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <span className="font-serif text-base sm:text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate">
            Limba română corectă (LRC)
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {docType === 'greseli' && (
              <a
                href="https://doom.lingv.ro/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
              >
                <span>DOOM3</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}

            <ProjectionButton />

            <ThemeSwitch isDark={isDark} onSetDark={onSetDark} />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Top Centered Search Bar ("Caută" + magnifying glass) */}
        <div className="pb-6">
          <CenteredSearchBar
            id="doc-top-search"
            value={searchQuery}
            onChange={setSearchQuery}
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
              onClick={() => {
                if (docType === 'abateri') {
                  setActiveSectionId(null);
                  setSearchQuery('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  onNavigate('abateri');
                }
              }}
              className={`group w-full flex items-center justify-between gap-3 px-4 py-3.5 border rounded-lg text-left transition-colors min-h-[54px] cursor-pointer ${
                docType === 'abateri'
                  ? 'bg-[#F2EDE4] dark:bg-[#28231F] border-[#7C1D26]/45 dark:border-[#E06C78]/45'
                  : 'bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27]'
              }`}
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
              onClick={() => {
                if (docType === 'greseli') {
                  setSearchQuery('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  onNavigate('greseli');
                }
              }}
              className={`group w-full flex items-center justify-between gap-3 px-4 py-3.5 border rounded-lg text-left transition-colors min-h-[54px] cursor-pointer ${
                docType === 'greseli'
                  ? 'bg-[#F2EDE4] dark:bg-[#28231F] border-[#7C1D26]/45 dark:border-[#E06C78]/45'
                  : 'bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27]'
              }`}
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
              onClick={() => onNavigate('games')}
              className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg text-left transition-colors min-h-[54px] cursor-pointer"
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

        {/* Document Title & Instruction */}
        <div className="pb-8 border-b border-[#DED7CA] dark:border-[#332D27]">
          <p className="text-xs tracking-widest uppercase text-[#78716C] dark:text-[#A39A8E] mb-2">
            {docType === 'greseli'
              ? 'Exerciții de normă literară'
              : 'Normă literară și exprimare corectă'}
          </p>
          <h1 className="font-serif text-[clamp(1.65rem,3.6vw,2.25rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB] tracking-tight">
            {docTitle}
          </h1>

          {docType === 'greseli' ? (
            <div className="mt-4 space-y-2 max-w-3xl">
              <p className="text-sm font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                {GRESELI_DOC_INFO.subtitle}
              </p>
              <p className="text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4]">
                {GRESELI_DOC_INFO.instruction}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] max-w-3xl">
              {ABATERI_DOC_INFO.intro}
            </p>
          )}
        </div>

        {/* Dedicated Category Buttons for Abateri */}
        {docType === 'abateri' && (
          <div className="py-6 space-y-5 border-b border-[#DED7CA] dark:border-[#332D27]">
            <p className="text-sm font-medium text-[#44403C] dark:text-[#D6CFC4]">
              Selectați un tip de abatere lingvistică pentru a-l afișa:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 sm:grid-flow-col sm:grid-rows-5 gap-3">
              {ABATERI_SECTIONS.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectAbatere(sec.id)}
                    aria-pressed={isActive}
                    className={`w-full px-4 py-3 text-sm font-medium rounded-lg border text-left transition-colors min-h-[48px] flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
                      isActive
                        ? 'bg-[#7C1D26] dark:bg-[#9E2A35] border-[#64151D] dark:border-[#B23B46] text-white'
                        : 'bg-white dark:bg-[#1D1A17] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F]'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        isActive
                          ? 'text-white/85'
                          : 'text-[#7C1D26] dark:text-[#E06C78]'
                      }`}
                    >
                      {sec.code}.
                    </span>
                    <span className="leading-snug">{sec.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Document Content */}
        {docType === 'greseli' ? (
          <div className="py-6">
            <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#A39A8E] mb-4">
              <span>Enunțuri propuse spre analiză și corectare</span>
              <span className="tabular-nums">
                {filteredExercises.length} din {GRESELI_EXERCISES.length} enunțuri
              </span>
            </div>

            {filteredExercises.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#57534E] dark:text-[#B8B0A4] border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-[#F2EDE4]/40 dark:bg-[#1D1A17]">
                Nu s-a găsit niciun enunț care să corespundă căutării.
              </div>
            ) : (
              <div className="border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-white dark:bg-[#1D1A17] overflow-hidden divide-y divide-[#EBE5DA] dark:divide-[#2C2722]">
                {filteredExercises.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-baseline gap-4 px-4 sm:px-6 py-3.5 hover:bg-[#FBF9F5] dark:hover:bg-[#25211D] transition-colors"
                  >
                    <span className="w-8 shrink-0 text-xs font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums text-right">
                      {item.id}.
                    </span>
                    <p className="text-[15px] leading-relaxed text-[#1C1917] dark:text-[#F5F2EB]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : !activeSectionId && !normalizedQuery ? (
          <div className="py-10 text-center text-sm text-[#57534E] dark:text-[#B8B0A4]">
            Apăsați pe unul dintre butoanele de mai sus pentru a deschide categoria dorită.
          </div>
        ) : (
          <div className="py-8 space-y-12">
            {filteredSections.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#57534E] dark:text-[#B8B0A4] border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-[#F2EDE4]/40 dark:bg-[#1D1A17]">
                Nu s-au găsit rezultate pentru căutarea introdusă.
              </div>
            ) : (
              filteredSections.map((sec) => (
                <section key={sec.id} className="space-y-5">
                  <div className="border-b border-[#DED7CA] dark:border-[#332D27] pb-3">
                    <h2 className="font-serif text-[clamp(1.35rem,2.8vw,1.875rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                      {sec.code}. {sec.title}
                    </h2>
                    {sec.intro && (
                      <p className="mt-2 text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] max-w-3xl">
                        {sec.intro}
                      </p>
                    )}
                  </div>

                  {/* Subsections (2.1.1, 2.1.2) */}
                  {sec.subsections &&
                    sec.subsections.map((sub) => (
                      <div key={sub.id} className="space-y-4 pt-2">
                        <h3 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                          {sub.code}. {sub.title}
                        </h3>
                        {sub.items && sub.items.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                            {sub.items.map((entry, idx) => (
                              <div
                                key={idx}
                                className="text-sm leading-relaxed text-[#292524] dark:text-[#E7E2D8] py-0.5"
                              >
                                {entry}
                              </div>
                            ))}
                          </div>
                        )}
                        {sub.notes &&
                          sub.notes.map((note, idx) => (
                            <p
                              key={idx}
                              className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4"
                            >
                              {note}
                            </p>
                          ))}
                      </div>
                    ))}

                  {/* Plain item list (2.2, 2.3, 2.8, 2.5 hybrids) */}
                  {sec.items && sec.items.length > 0 && (
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                      {sec.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-[15px] leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                        >
                          <span
                            className="text-[#7C1D26] dark:text-[#E06C78] text-xs select-none"
                            aria-hidden="true"
                          >
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Wrong -> Correct Pairs (2.4, 2.5, 2.6, 2.7) */}
                  {sec.pairs && sec.pairs.length > 0 && (
                    <div className="border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-white dark:bg-[#1D1A17] overflow-hidden divide-y divide-[#EBE5DA] dark:divide-[#2C2722]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 bg-[#F2EDE4] dark:bg-[#25211D] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#B8B0A4]">
                        <span>Formă / construcție greșită</span>
                        <span>Formă corectă (în loc de)</span>
                      </div>
                      {sec.pairs.map((pair, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-6 px-5 py-3 text-sm"
                        >
                          <span className="text-[#991B1B] dark:text-[#FCA5A5] font-medium">
                            {pair.wrong}
                          </span>
                          <span className="text-[#14532D] dark:text-[#86EFAC] font-medium">
                            {pair.correct}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Accepted forms notes (2.6, 2.7) */}
                  {sec.acceptedForms &&
                    sec.acceptedForms.map((note, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4"
                      >
                        {note}
                      </p>
                    ))}

                  {/* Extra notes (2.3, 2.5) */}
                  {sec.notes &&
                    sec.notes.map((note, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4"
                      >
                        {note}
                      </p>
                    ))}

                  {/* 2.9 Bullets: wrong -> correct sentences */}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <div className="border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-white dark:bg-[#1D1A17] overflow-hidden divide-y divide-[#EBE5DA] dark:divide-[#2C2722]">
                      {sec.bullets.map((b, idx) => (
                        <div
                          key={idx}
                          className="px-5 py-3.5 grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-6 text-sm"
                        >
                          <p className="text-[#991B1B] dark:text-[#FCA5A5]">
                            <span className="font-semibold text-xs uppercase tracking-wide mr-2 text-[#78716C] dark:text-[#A39A8E]">
                              Greșit:
                            </span>
                            {b.wrongSentence}
                          </p>
                          <p className="text-[#14532D] dark:text-[#86EFAC]">
                            <span className="font-semibold text-xs uppercase tracking-wide mr-2 text-[#78716C] dark:text-[#A39A8E]">
                              Corect:
                            </span>
                            {b.correctSentence}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 2.9 Frequent cultisms */}
                  {sec.frequentCultisms && sec.frequentCultisms.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h3 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                        Cele mai frecvente cultisme identificate în vorbire sau în mass-media
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                        {sec.frequentCultisms.map((item, idx) => (
                          <div
                            key={idx}
                            className="text-sm text-[#292524] dark:text-[#E7E2D8] py-0.5"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2.9 Cliches */}
                  {sec.cliches && sec.cliches.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h3 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                        Clișee verbale în limba română actuală
                      </h3>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                        {sec.cliches.map((c, idx) => (
                          <li
                            key={idx}
                            className="text-sm text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                          >
                            <span
                              className="text-[#7C1D26] dark:text-[#E06C78]"
                              aria-hidden="true"
                            >
                              —
                            </span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 2.9 Comic errors */}
                  {sec.comicErrors && sec.comicErrors.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h3 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                        Structuri greșite, involuntar comice
                      </h3>
                      <ul className="space-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                        {sec.comicErrors.map((c, idx) => (
                          <li
                            key={idx}
                            className="text-sm text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                          >
                            <span
                              className="text-[#7C1D26] dark:text-[#E06C78]"
                              aria-hidden="true"
                            >
                              —
                            </span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Footnotes */}
                  {sec.footnotes && sec.footnotes.length > 0 && (
                    <div className="text-xs text-[#57534E] dark:text-[#B8B0A4] space-y-1 pt-2 border-t border-[#DED7CA] dark:border-[#332D27]">
                      {sec.footnotes.map((fn, idx) => (
                        <p key={idx}>{fn}</p>
                      ))}
                    </div>
                  )}
                </section>
              ))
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
