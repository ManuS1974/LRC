import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GRESELI_DOC_INFO, GRESELI_EXERCISES } from '../data/greseliFrecventeData';
import { ABATERI_DOC_INFO, ABATERI_SECTIONS } from '../data/abateriLingvisticeData';
import { ScrollNavControls } from './ScrollNavControls';
import { AppHeader } from './AppHeader';
import { AppTitleBanner } from './AppTitleBanner';
import { MainNavGrid, MainSection } from './MainNavGrid';

export type AppViewDestination = MainSection;

interface DocumentViewerProps {
  docType: 'greseli' | 'abateri';
  onBack: () => void;
  onNavigate: (dest: Exclude<AppViewDestination, 'home'>) => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  initialSearchQuery?: string;
  initialSectionId?: string | null;
}

function jumpToElement(el: HTMLElement | null) {
  if (!el) return;
  const headerOffset = 64;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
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
  const contentRef = useRef<HTMLDivElement | null>(null);
  const sectionContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setActiveSectionId(initialSectionId);
  }, [initialSectionId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (docType === 'abateri' && (initialSectionId || initialSearchQuery.trim())) {
        jumpToElement(sectionContentRef.current ?? contentRef.current);
      } else {
        jumpToElement(contentRef.current);
      }
    }, 30);
    return () => window.clearTimeout(id);
  }, [docType, initialSectionId, initialSearchQuery]);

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
    const willOpen = activeSectionId !== sectionId;
    setActiveSectionId(willOpen ? sectionId : null);
    if (willOpen) {
      window.setTimeout(() => {
        jumpToElement(sectionContentRef.current);
      }, 30);
    }
  };

  const handleNavClick = (dest: Exclude<AppViewDestination, 'home'>) => {
    if (dest === docType) {
      setSearchQuery('');
      if (docType === 'abateri') {
        setActiveSectionId(null);
      }
      window.setTimeout(() => jumpToElement(contentRef.current), 20);
      return;
    }
    onNavigate(dest);
  };

  const docTitle =
    docType === 'greseli' ? GRESELI_DOC_INFO.title : ABATERI_DOC_INFO.title;

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#F5F2EB] transition-colors">
      <AppHeader
        onGoHome={onBack}
        isDark={isDark}
        onSetDark={onSetDark}
        searchValue={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (val.trim()) {
            window.setTimeout(() => {
              jumpToElement(sectionContentRef.current ?? contentRef.current);
            }, 30);
          }
        }}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pb-8">
        <AppTitleBanner compact />

        <div className="pb-5 mb-5 border-b border-[#DED7CA] dark:border-[#332D27]">
          <MainNavGrid activeSection={docType} onNavigate={handleNavClick} />
        </div>

        {/* Document Title & Instruction */}
        <div
          ref={contentRef}
          className="scroll-mt-16 pb-6 border-b border-[#DED7CA] dark:border-[#332D27]"
        >
          <p className="text-xs tracking-widest uppercase text-[#78716C] dark:text-[#A39A8E] mb-1.5">
            {docType === 'greseli'
              ? 'Exerciții de normă literară'
              : 'Normă literară și exprimare corectă'}
          </p>
          <h2 className="font-serif text-[clamp(1.5rem,3.2vw,2.1rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB] tracking-tight">
            {docTitle}
          </h2>

          {docType === 'greseli' ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-semibold text-[#7C1D26] dark:text-[#E06C78] text-justify">
                {GRESELI_DOC_INFO.subtitle}
              </p>
              <p className="text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
                {GRESELI_DOC_INFO.instruction}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
              {ABATERI_DOC_INFO.intro}
            </p>
          )}
        </div>

        {/* Compact Multi-Column Category Sub-Buttons for Abateri */}
        {docType === 'abateri' && (
          <div className="py-5 space-y-3 border-b border-[#DED7CA] dark:border-[#332D27]">
            <p className="text-sm font-medium text-[#44403C] dark:text-[#D6CFC4] text-justify">
              Selectați un tip de abatere lingvistică pentru a-l afișa:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {ABATERI_SECTIONS.map((sec) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectAbatere(sec.id)}
                    aria-pressed={isActive}
                    className={`w-full px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md border text-center flex items-center justify-center transition-colors cursor-pointer leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
                      isActive
                        ? 'bg-[#7C1D26] dark:bg-[#9E2A35] border-[#64151D] dark:border-[#B23B46] text-white'
                        : 'bg-white dark:bg-[#1D1A17] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F]'
                    }`}
                  >
                    <span className="leading-snug">
                      <span
                        className={`font-semibold tabular-nums mr-1 ${
                          isActive
                            ? 'text-white/90'
                            : 'text-[#7C1D26] dark:text-[#E06C78]'
                        }`}
                      >
                        {sec.code}.
                      </span>
                      {sec.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Document Content */}
        {docType === 'greseli' ? (
          <div ref={sectionContentRef} className="scroll-mt-16 py-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A39A8E] mb-4">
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
                    className="flex items-baseline gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 hover:bg-[#FBF9F5] dark:hover:bg-[#25211D] transition-colors"
                  >
                    <span className="w-8 shrink-0 text-xs font-semibold text-[#7C1D26] dark:text-[#E06C78] tabular-nums text-right">
                      {item.id}.
                    </span>
                    <p className="flex-1 min-w-0 text-[15px] leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] text-justify">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div ref={sectionContentRef} className="scroll-mt-16">
            {!activeSectionId && !normalizedQuery ? (
              <div className="py-8 text-center text-sm text-[#57534E] dark:text-[#B8B0A4]">
                Apăsați pe unul dintre butoanele de mai sus pentru a deschide categoria dorită.
              </div>
            ) : (
              <div className="py-6 space-y-10">
                {filteredSections.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#57534E] dark:text-[#B8B0A4] border border-[#DED7CA] dark:border-[#332D27] rounded-lg bg-[#F2EDE4]/40 dark:bg-[#1D1A17]">
                    Nu s-au găsit rezultate pentru căutarea introdusă.
                  </div>
                ) : (
                  filteredSections.map((sec) => (
                    <section key={sec.id} className="space-y-5">
                      <div className="border-b border-[#DED7CA] dark:border-[#332D27] pb-3">
                        <h3 className="font-serif text-[clamp(1.3rem,2.6vw,1.8rem)] font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                          {sec.code}. {sec.title}
                        </h3>
                        {sec.intro && (
                          <p className="mt-2 text-[15px] leading-relaxed text-[#44403C] dark:text-[#D6CFC4] text-justify">
                            {sec.intro}
                          </p>
                        )}
                      </div>

                      {/* Subsections (2.1.1, 2.1.2) */}
                      {sec.subsections &&
                        sec.subsections.map((sub) => (
                          <div key={sub.id} className="space-y-4 pt-2">
                            <h4 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                              {sub.code}. {sub.title}
                            </h4>
                            {sub.items && sub.items.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                                {sub.items.map((entry, idx) => (
                                  <div
                                    key={idx}
                                    className="text-sm leading-relaxed text-[#292524] dark:text-[#E7E2D8] py-0.5 text-justify"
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
                                  className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4 text-justify"
                                >
                                  {note}
                                </p>
                              ))}
                          </div>
                        ))}

                      {/* Plain item list */}
                      {sec.items && sec.items.length > 0 && (
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                          {sec.items.map((item, idx) => (
                            <li
                              key={idx}
                              className="text-[15px] leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                            >
                              <span
                                className="text-[#7C1D26] dark:text-[#E06C78] text-xs select-none shrink-0"
                                aria-hidden="true"
                              >
                                —
                              </span>
                              <span className="flex-1 min-w-0 text-justify">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Wrong -> Correct Pairs */}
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
                              <span className="text-[#991B1B] dark:text-[#FCA5A5] font-medium text-justify">
                                {pair.wrong}
                              </span>
                              <span className="text-[#14532D] dark:text-[#86EFAC] font-medium text-justify">
                                {pair.correct}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Accepted forms notes */}
                      {sec.acceptedForms &&
                        sec.acceptedForms.map((note, idx) => (
                          <p
                            key={idx}
                            className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4 text-justify"
                          >
                            {note}
                          </p>
                        ))}

                      {/* Extra notes */}
                      {sec.notes &&
                        sec.notes.map((note, idx) => (
                          <p
                            key={idx}
                            className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6CFC4] bg-[#F2EDE4] dark:bg-[#25211D] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-4 text-justify"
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
                              <p className="text-[#991B1B] dark:text-[#FCA5A5] text-justify leading-relaxed">
                                <span className="font-semibold text-xs uppercase tracking-wide mr-2 text-[#78716C] dark:text-[#A39A8E]">
                                  Greșit:
                                </span>
                                {b.wrongSentence}
                              </p>
                              <p className="text-[#14532D] dark:text-[#86EFAC] text-justify leading-relaxed">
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
                          <h4 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                            Cele mai frecvente cultisme identificate în vorbire sau în mass-media
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                            {sec.frequentCultisms.map((item, idx) => (
                              <div
                                key={idx}
                                className="text-sm text-[#292524] dark:text-[#E7E2D8] py-0.5 text-justify"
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
                          <h4 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                            Clișee verbale în limba română actuală
                          </h4>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                            {sec.cliches.map((c, idx) => (
                              <li
                                key={idx}
                                className="text-sm text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                              >
                                <span
                                  className="text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                                  aria-hidden="true"
                                >
                                  —
                                </span>
                                <span className="flex-1 min-w-0 text-justify leading-relaxed">
                                  {c}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* 2.9 Comic errors */}
                      {sec.comicErrors && sec.comicErrors.length > 0 && (
                        <div className="space-y-3 pt-2">
                          <h4 className="text-base font-semibold text-[#7C1D26] dark:text-[#E06C78]">
                            Structuri greșite, involuntar comice
                          </h4>
                          <ul className="space-y-2 bg-white dark:bg-[#1D1A17] border border-[#DED7CA] dark:border-[#332D27] rounded-lg p-5">
                            {sec.comicErrors.map((c, idx) => (
                              <li
                                key={idx}
                                className="text-sm text-[#1C1917] dark:text-[#F5F2EB] flex items-baseline gap-2.5"
                              >
                                <span
                                  className="text-[#7C1D26] dark:text-[#E06C78] shrink-0"
                                  aria-hidden="true"
                                >
                                  —
                                </span>
                                <span className="flex-1 min-w-0 text-justify leading-relaxed">
                                  {c}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Footnotes */}
                      {sec.footnotes && sec.footnotes.length > 0 && (
                        <div className="text-xs text-[#57534E] dark:text-[#B8B0A4] space-y-1 pt-2 border-t border-[#DED7CA] dark:border-[#332D27]">
                          {sec.footnotes.map((fn, idx) => (
                            <p key={idx} className="text-justify leading-relaxed">
                              {fn}
                            </p>
                          ))}
                        </div>
                      )}
                    </section>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        <ScrollNavControls showFloating={true} />
      </main>
    </div>
  );
};
