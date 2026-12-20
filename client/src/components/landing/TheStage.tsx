import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AnchorScreenMap,
  CampusAnchorId,
  ROLE_CHAPTERS,
  RoleChapter
} from '../../scene/chapters';

const EASE = [0.22, 1, 0.36, 1] as const;
const HYSTERESIS = 0.02;

interface ProblemTagLayout {
  anchor: CampusAnchorId;
  label: string;
  tagXPercent: number;
  tagYPercent: number;
}

const PROBLEM_TAG_LAYOUT: ProblemTagLayout[] = [
  { anchor: 'adminWing', label: 'FEE REGISTERS', tagXPercent: 83, tagYPercent: 22 },
  { anchor: 'courtyard', label: 'WHATSAPP GROUPS', tagXPercent: 72, tagYPercent: 34 },
  { anchor: 'gate', label: 'ADMISSION FORMS', tagXPercent: 85, tagYPercent: 45 },
  { anchor: 'staffWing', label: 'LOG BOOKS', tagXPercent: 60, tagYPercent: 17 },
  { anchor: 'tower', label: 'FEE CARDS', tagXPercent: 55, tagYPercent: 34 },
  { anchor: 'classrooms', label: 'ATTENDANCE SHEETS', tagXPercent: 71, tagYPercent: 64 }
];

const CHAPTER_TAG_POSITIONS: Record<number, Array<{ xPct: number; yPct: number }>> = {
  1: [{ xPct: 60, yPct: 24 }], // CLASSROOMS · ROLL CALL
  2: [{ xPct: 67, yPct: 22 }], // ADMIN SECTION · ADMISSIONS
  3: [{ xPct: 69, yPct: 21 }], // ACCOUNTS SECTION · FEE LEDGER
  4: [{ xPct: 69, yPct: 22 }] // CLOCK TOWER / ALL WINGS
};

export interface StageSequenceState {
  chapter: RoleChapter;
  storyProgress: number;
  zonesLit: boolean;
  accountantBridge: boolean;
  principalExpanded: boolean;
}

interface TheStageProps {
  anchorScreenRef: React.MutableRefObject<AnchorScreenMap>;
  onStageChange: (state: StageSequenceState) => void;
  onProgressUpdate?: (storyProgress: number) => void;
  onActiveInStageChange: (inside: boolean) => void;
}

export const TheStage: React.FC<TheStageProps> = ({
  anchorScreenRef,
  onStageChange,
  onProgressUpdate,
  onActiveInStageChange
}) => {
  const reducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Chained sequence states (interruptible when chapter changes)
  const [struckCount, setStruckCount] = useState(0);
  const [dividerDrawn, setDividerDrawn] = useState(false);
  const [afterVisible, setAfterVisible] = useState(false);
  const [zonesLit, setZonesLit] = useState(false);
  const [accountantBridge, setAccountantBridge] = useState(false);
  const [principalExpanded, setPrincipalExpanded] = useState(false);
  const [ledgerPaid, setLedgerPaid] = useState(false);

  const [isDraggingScrubber, setIsDraggingScrubber] = useState(false);
  const [lineDrawKey, setLineDrawKey] = useState(0);

  const activeIdxRef = useRef(0);
  const lastInsideRef = useRef<boolean | null>(null);
  const sectionMetricsRef = useRef({ topDoc: 900, bottomDoc: 6300, scrollable: 4500, winH: 900 });
  const stageSizeRef = useRef({ w: 1440, h: 900 });
  const tagHalfWRef = useRef<number[]>([94, 94]);
  const zonesLitRef = useRef(false);
  const accountantBridgeRef = useRef(false);
  const principalExpandedRef = useRef(false);
  const desktopTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // SVG leader DOM refs
  const problemLineRefs = useRef<Array<SVGLineElement | null>>([]);
  const problemSquareRefs = useRef<Array<SVGRectElement | null>>([]);
  const problemTagRefs = useRef<Array<HTMLDivElement | null>>([]);

  const zoneLineRefs = useRef<Array<SVGLineElement | null>>([]);
  const zoneSquareRefs = useRef<Array<SVGRectElement | null>>([]);
  const zoneTagRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Interruptible chapter choreography:
  // chapter enter -> staggered strikes (<700ms desktop / <400ms mobile) -> divider -> WITH VIDYUT -> windows/bridges -> PAID (<1.6s total)
  useEffect(() => {
    const chapter = ROLE_CHAPTERS[activeChapterIdx];
    const timers: number[] = [];

    zonesLitRef.current = false;
    accountantBridgeRef.current = false;
    principalExpandedRef.current = false;
    setZonesLit(false);
    setAccountantBridge(false);
    setPrincipalExpanded(false);
    setLedgerPaid(false);
    setLineDrawKey((k) => k + 1);

    if (chapter.beforeSteps.length === 0) {
      setStruckCount(0);
      setDividerDrawn(false);
      setAfterVisible(false);
      if (chapter.id === 'close') {
        zonesLitRef.current = true;
        setZonesLit(true);
      }
      return;
    }

    if (reducedMotion) {
      setStruckCount(chapter.beforeSteps.length);
      setDividerDrawn(true);
      setAfterVisible(true);
      zonesLitRef.current = true;
      setZonesLit(true);
      if (chapter.id === 'accountant') {
        accountantBridgeRef.current = true;
        setAccountantBridge(true);
        setLedgerPaid(true);
      }
      if (chapter.id === 'principal') {
        principalExpandedRef.current = true;
        setPrincipalExpanded(true);
      }
      return;
    }

    // Reset before animating strikes in
    setStruckCount(0);
    setDividerDrawn(false);
    setAfterVisible(false);

    const isMobileNow = typeof window !== 'undefined' && window.innerWidth < 768;
    const strikeStart = isMobileNow ? 40 : 80;
    const staggerMs = isMobileNow ? 75 : 120;
    const lastStrikeEnd =
      strikeStart + (chapter.beforeSteps.length - 1) * staggerMs + (isMobileNow ? 110 : 180);

    chapter.beforeSteps.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setStruckCount(idx + 1);
        }, strikeStart + idx * staggerMs)
      );
    });

    const dividerAt = lastStrikeEnd + 40;
    const afterAt = dividerAt + 140;
    const zonesAt = afterAt + 220;

    timers.push(window.setTimeout(() => setDividerDrawn(true), dividerAt));
    timers.push(window.setTimeout(() => setAfterVisible(true), afterAt));

    timers.push(
      window.setTimeout(() => {
        zonesLitRef.current = true;
        setZonesLit(true);
      }, zonesAt)
    );

    if (chapter.id === 'accountant') {
      // adminWing glows -> amber bridge draws from adminWing to tower -> PAID resolves (<1.6s total)
      timers.push(
        window.setTimeout(() => {
          accountantBridgeRef.current = true;
          setAccountantBridge(true);
        }, zonesAt + 110)
      );
      timers.push(window.setTimeout(() => setLedgerPaid(true), Math.min(1520, zonesAt + 280)));
    }

    if (chapter.id === 'principal') {
      // tower lights first -> camera pulls up + all wings + roof bridge lines fade in (<1.6s total)
      timers.push(
        window.setTimeout(() => {
          principalExpandedRef.current = true;
          setPrincipalExpanded(true);
          setLineDrawKey((k) => k + 1);
        }, Math.min(1480, zonesAt + 240))
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [activeChapterIdx, reducedMotion]);

  // Keep parent canvas props synced ONLY when chapter or choreography flags change
  useEffect(() => {
    const ch = ROLE_CHAPTERS[activeChapterIdx];
    const m = sectionMetricsRef.current;
    const p = Math.max(0, Math.min(1, (window.scrollY - m.topDoc) / m.scrollable));
    onStageChange({
      chapter: ch,
      storyProgress: p,
      zonesLit,
      accountantBridge,
      principalExpanded
    });
  }, [activeChapterIdx, zonesLit, accountantBridge, principalExpanded, onStageChange]);

  // Cache section bounds and run zero-reflow RAF scroll mapping
  useEffect(() => {
    let raf = 0;

    const recalcSection = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const topDoc = rect.top + window.scrollY;
      const winH = window.innerHeight;
      const scrollable = Math.max(1, el.offsetHeight - winH);
      sectionMetricsRef.current = {
        topDoc,
        bottomDoc: topDoc + el.offsetHeight,
        scrollable,
        winH
      };
    };

    const measure = () => {
      raf = 0;
      const { topDoc, bottomDoc, scrollable, winH } = sectionMetricsRef.current;
      const sy = window.scrollY;
      const rectTop = topDoc - sy;
      const rectBottom = bottomDoc - sy;
      const p = Math.max(0, Math.min(1, (sy - topDoc) / scrollable));

      const inside = rectTop <= 40 && rectBottom >= winH * 0.4;
      if (lastInsideRef.current !== inside) {
        lastInsideRef.current = inside;
        onActiveInStageChange(inside);
      }

      const n = ROLE_CHAPTERS.length;
      const cur = activeIdxRef.current;
      const lowerEdge = cur / n - HYSTERESIS;
      const upperEdge = (cur + 1) / n + HYSTERESIS;

      let next = cur;
      if (p > upperEdge && cur < n - 1) {
        next = Math.min(n - 1, Math.floor(p * n));
      } else if (p < lowerEdge && cur > 0) {
        next = Math.max(0, Math.floor(p * n));
      }

      if (next !== cur) {
        activeIdxRef.current = next;
        setActiveChapterIdx(next);
      }

      if (inside) {
        onProgressUpdate?.(p);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    const onResize = () => {
      recalcSection();
      measure();
    };

    recalcSection();
    measure();

    const ro =
      typeof ResizeObserver !== 'undefined' && sectionRef.current
        ? new ResizeObserver(onResize)
        : null;
    if (ro && sectionRef.current) ro.observe(sectionRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [onActiveInStageChange, onProgressUpdate]);

  // Cache stage & tag sizes out of the RAF loop so leader updates trigger zero reflows
  useEffect(() => {
    const syncCachedSizes = () => {
      const stageEl = stageRef.current;
      if (stageEl) {
        stageSizeRef.current = { w: stageEl.clientWidth, h: stageEl.clientHeight };
      }
      tagHalfWRef.current = [0, 1].map(
        (i) => (zoneTagRefs.current[i]?.offsetWidth || 160) * 0.5 + 14
      );
    };
    syncCachedSizes();
    const ro =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(syncCachedSizes)
        : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', syncCachedSizes, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncCachedSizes);
    };
  }, [activeChapterIdx, principalExpanded]);

  // Leader line & tag screen tracking (dirty-checked to avoid redundant SVG DOM writes)
  useEffect(() => {
    let rafId = 0;
    const prevProblemCoords = new Array(6).fill('');
    const prevZoneCoords = ['', ''];

    const updateLeaders = () => {
      const chIdx = activeIdxRef.current;
      const anchors = anchorScreenRef.current;
      const { w, h } = stageSizeRef.current;

      if (w > 0 && h > 0 && anchors) {
        const isMobileView = w < 768;

        if (chIdx === 0 && !isMobileView) {
          PROBLEM_TAG_LAYOUT.forEach((tag, idx) => {
            const pt = anchors[tag.anchor];
            const lineEl = problemLineRefs.current[idx];
            const sqEl = problemSquareRefs.current[idx];
            const tagEl = problemTagRefs.current[idx];
            if (!pt || !lineEl || !sqEl || !tagEl) return;

            const tx = Math.round((tag.tagXPercent / 100) * w);
            const ty = Math.round((tag.tagYPercent / 100) * h);
            const ax = Math.round(Math.max(24, Math.min(w - 24, pt.x)));
            const ay = Math.round(Math.max(88, Math.min(h - 140, pt.y)));
            const key = `${tx},${ty},${ax},${ay}`;
            if (prevProblemCoords[idx] === key) return;
            prevProblemCoords[idx] = key;

            tagEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -100%)`;
            lineEl.setAttribute('x1', String(tx));
            lineEl.setAttribute('y1', String(ty));
            lineEl.setAttribute('x2', String(ax));
            lineEl.setAttribute('y2', String(ay));
            sqEl.setAttribute('x', String(ax - 2.5));
            sqEl.setAttribute('y', String(ay - 2.5));
          });
        } else if (chIdx >= 1 && chIdx <= 4) {
          const chapter = ROLE_CHAPTERS[chIdx];
          const tags =
            chIdx === 4 && principalExpandedRef.current && chapter.pullbackAnchorZones
              ? chapter.pullbackAnchorZones
              : chapter.anchorZones;
          const coords = CHAPTER_TAG_POSITIONS[chIdx] || [{ xPct: 68, yPct: 22 }];
          const visibleCount = isMobileView ? 1 : tags.length;

          for (let i = 0; i < 2; i++) {
            const tagSpec = tags[i];
            const lineEl = zoneLineRefs.current[i];
            const sqEl = zoneSquareRefs.current[i];
            const tagEl = zoneTagRefs.current[i];
            if (!lineEl || !sqEl || !tagEl) continue;

            if (i >= visibleCount || !tagSpec) {
              if (prevZoneCoords[i] !== 'hidden') {
                prevZoneCoords[i] = 'hidden';
                tagEl.style.opacity = '0';
                lineEl.style.opacity = '0';
                sqEl.style.opacity = '0';
              }
              continue;
            }

            const pt = anchors[tagSpec.anchor];
            if (!pt) continue;

            const cfg = coords[i] || coords[0];
            const rawTagX = isMobileView ? w * 0.67 : (cfg.xPct / 100) * w;
            const tagHalfW = tagHalfWRef.current[i] || 94;
            const tx = Math.round(Math.max(tagHalfW, Math.min(w - tagHalfW, rawTagX)));
            const ty = Math.round(isMobileView ? Math.max(222, h * 0.275) : (cfg.yPct / 100) * h);
            const ax = Math.round(Math.max(20, Math.min(w - 20, pt.x)));
            const ay = Math.round(
              Math.max(88, Math.min(h - (isMobileView ? h * 0.44 : 180), pt.y))
            );

            const key = `${tx},${ty},${ax},${ay}`;
            if (prevZoneCoords[i] === key) continue;
            prevZoneCoords[i] = key;

            tagEl.style.opacity = '1';
            lineEl.style.opacity = '1';
            sqEl.style.opacity = '1';
            tagEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -100%)`;

            lineEl.setAttribute('x1', String(tx));
            lineEl.setAttribute('y1', String(ty));
            lineEl.setAttribute('x2', String(ax));
            lineEl.setAttribute('y2', String(ay));
            sqEl.setAttribute('x', String(ax - 3));
            sqEl.setAttribute('y', String(ay - 3));
          }
        }
      }

      rafId = requestAnimationFrame(updateLeaders);
    };

    rafId = requestAnimationFrame(updateLeaders);
    return () => cancelAnimationFrame(rafId);
  }, [anchorScreenRef, activeChapterIdx]);

  const jumpToChapter = (targetIdx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(ROLE_CHAPTERS.length - 1, targetIdx));
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFraction =
      clamped === 0
        ? 0.03
        : clamped === ROLE_CHAPTERS.length - 1
          ? 0.96
          : (clamped + 0.45) / ROLE_CHAPTERS.length;
    window.scrollTo({
      top: sectionTop + targetFraction * totalScrollable,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  };

  const handleScrubberPointer = (clientX: number) => {
    const bar = scrubberRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    jumpToChapter(Math.floor(ratio * ROLE_CHAPTERS.length));
  };

  const handleScrubberKeyDown = (e: React.KeyboardEvent) => {
    const targetRefs = window.innerWidth >= 768 ? desktopTabRefs : mobileTabRefs;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(ROLE_CHAPTERS.length - 1, activeChapterIdx + 1);
      jumpToChapter(next);
      targetRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = Math.max(0, activeChapterIdx - 1);
      jumpToChapter(prev);
      targetRefs.current[prev]?.focus();
    }
  };

  const chapter = ROLE_CHAPTERS[activeChapterIdx];
  const isProblem = chapter.id === 'problem';
  const isClose = chapter.id === 'close';
  const hasBeforeAfter = chapter.index >= 1 && chapter.index <= 4;
  const strikeDurationMs = isMobileViewport ? 110 : 180;

  const activeZones =
    chapter.index === 4 && principalExpanded && chapter.pullbackAnchorZones
      ? chapter.pullbackAnchorZones
      : chapter.anchorZones;

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Who VIDYUT is for"
      className="relative h-[600vh] pointer-events-auto"
    >
      {/* STICKY 100svh STAGE */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden pointer-events-none will-change-transform"
      >
        {/* SVG LEADER LINE LAYER */}
        <svg
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          {isProblem &&
            PROBLEM_TAG_LAYOUT.map((tag, idx) => (
              <g key={tag.label} className="hidden md:block">
                <line
                  ref={(el) => {
                    problemLineRefs.current[idx] = el;
                  }}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="0"
                  stroke="#A6A7A3"
                  strokeOpacity="0.48"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <rect
                  ref={(el) => {
                    problemSquareRefs.current[idx] = el;
                  }}
                  x="-10"
                  y="-10"
                  width="5"
                  height="5"
                  fill="#A6A7A3"
                />
              </g>
            ))}

          {hasBeforeAfter &&
            [0, 1].map((slotIdx) => (
              <g
                key={`${lineDrawKey}-${slotIdx}`}
                className={slotIdx === 1 ? 'hidden md:block' : ''}
              >
                <line
                  ref={(el) => {
                    zoneLineRefs.current[slotIdx] = el;
                  }}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="0"
                  stroke="#F4F0E7"
                  strokeOpacity="0.88"
                  strokeWidth="1.25"
                  className={reducedMotion ? '' : 'stage-leader-draw'}
                />
                <rect
                  ref={(el) => {
                    zoneSquareRefs.current[slotIdx] = el;
                  }}
                  x="-10"
                  y="-10"
                  width="6"
                  height="6"
                  fill="#F0A928"
                />
              </g>
            ))}
        </svg>

        {/* FLOATING ZONE CALLOUT TAGS */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          {isProblem &&
            PROBLEM_TAG_LAYOUT.map((tag, idx) => (
              <div
                key={tag.label}
                ref={(el) => {
                  problemTagRefs.current[idx] = el;
                }}
                style={{ transform: 'translate3d(-999px, -999px, 0) translate(-50%, -100%)' }}
                className="hidden md:inline-block absolute top-0 left-0 border border-[#34383A] bg-[#191C1F]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A6A7A3] whitespace-nowrap"
              >
                {tag.label}
              </div>
            ))}

          {hasBeforeAfter &&
            [0, 1].map((slotIdx) => (
              <div
                key={`zone-tag-${slotIdx}`}
                ref={(el) => {
                  zoneTagRefs.current[slotIdx] = el;
                }}
                style={{
                  transform: 'translate3d(-999px, -999px, 0) translate(-50%, -100%)',
                  opacity: 0
                }}
                className={`${
                  slotIdx === 1 ? 'hidden md:inline-block' : 'inline-block'
                } absolute top-0 left-0 border border-[#34383A] bg-[#111315]/92 px-3 py-1 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.12em] text-[#F4F0E7] whitespace-nowrap`}
              >
                {activeZones[slotIdx]?.label || ''}
              </div>
            ))}
        </div>

        {/* STAGE FOREGROUND GRID */}
        <div className="relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 sm:px-6 md:px-12 pt-20 md:pt-24 pb-4 md:pb-6">
          {/* TOP-LEFT ROLE HEADER */}
          <div className="grid grid-cols-12">
            <div className="col-span-12">
              <div className="inline-block border border-[#34383A]/70 bg-[#111315]/80 px-2 py-0.5">
                <span className="font-mono text-[11px] md:text-[12px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                  01 / WORKFLOWS · {chapter.counter}
                </span>
              </div>

              <div className="mt-2 overflow-hidden">
                <motion.div
                  key={chapter.id}
                  initial={reducedMotion ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, ease: EASE }}
                  className="inline-flex flex-col"
                >
                  <h2
                    className="w-min font-sora font-semibold uppercase tracking-[-0.04em] leading-[0.88] text-[#F4F0E7] text-[clamp(2rem,12vw,3.35rem)] md:text-[clamp(3rem,8vw,8rem)]"
                    style={{ textShadow: '0 2px 16px rgba(17, 19, 21, 0.85)' }}
                  >
                    {chapter.roleLabel}
                  </h2>
                  {isClose && (
                    <div
                      className="mt-2.5 flex w-fit items-baseline gap-2.5 md:gap-4 whitespace-nowrap font-sora font-semibold uppercase tracking-[-0.03em] leading-none text-[#F4F0E7]/90 text-[3.75vw] md:text-[clamp(1.05rem,2.55vw,2.3rem)]"
                      style={{ textShadow: '0 2px 16px rgba(17, 19, 21, 0.85)' }}
                    >
                      <span>ONE RECORD</span>
                      <span className="text-[#F0A928]" aria-hidden="true">
                        ·
                      </span>
                      <span>ONE VIEW</span>
                    </div>
                  )}
                </motion.div>
              </div>
              {isClose && chapter.subline && (
                <p className="hidden md:block mt-4 max-w-[38ch] bg-[#111315]/78 px-2.5 py-1 font-mono text-[12px] leading-[1.45] text-[#A6A7A3]">
                  {chapter.subline}
                </p>
              )}
            </div>
          </div>

          {/* DESKTOP BOTTOM ROW */}
          <div className="hidden md:block pointer-events-auto">
            {/* CHAPTER 1 (PROBLEM): Statement only left (chapters 1 & 6 do not use the BEFORE/AFTER panel) */}
            {isProblem && (
              <div className="pb-5">
                <div className="max-w-[540px] border border-[#34383A] bg-[#111315]/88 p-6">
                  <h3 className="font-sora font-semibold tracking-[-0.03em] leading-[1.06] text-[#F4F0E7] text-[clamp(1.65rem,2.6vw,2.75rem)]">
                    {chapter.statement}
                  </h3>
                </div>
              </div>
            )}

            {/* CHAPTERS 2–5: STATEMENT ONLY + ~380px BEFORE -> WITH VIDYUT PANEL (mirrored on Ch 3 & 5) */}
            {hasBeforeAfter && (
              <div className="flex items-end justify-between gap-6 pb-5">
                {/* CAPTION BLOCK: statement only, no paragraph */}
                <div
                  className={`border border-[#34383A] bg-[#111315]/88 p-6 max-w-[460px] lg:max-w-[540px] ${
                    chapter.mirrored ? 'order-2' : 'order-1'
                  }`}
                >
                  <div className="overflow-hidden">
                    <motion.h3
                      key={`stmt-${chapter.id}`}
                      initial={reducedMotion ? false : { y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: reducedMotion ? 0 : 0.4, ease: EASE }}
                      className="font-sora font-semibold tracking-[-0.03em] leading-[1.06] text-[#F4F0E7] text-[clamp(1.65rem,2.6vw,2.75rem)]"
                    >
                      {chapter.statement}
                    </motion.h3>
                  </div>
                </div>

                {/* BEFORE -> WITH VIDYUT PANEL (~380px on desktop, 320px at 768px) */}
                <aside
                  aria-live="polite"
                  aria-label="Before and with VIDYUT comparison"
                  className={`w-[320px] lg:w-[380px] shrink-0 border border-[#34383A] bg-[#191C1F]/92 p-5 ${
                    chapter.mirrored ? 'order-1' : 'order-2'
                  }`}
                >
                  {/* BEFORE Header */}
                  <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-[#A6A7A3]">
                    <span className="h-2 w-2 bg-[#A6A7A3] shrink-0" aria-hidden="true" />
                    <span>BEFORE</span>
                  </div>

                  {/* Numbered Before Rows with sequential 1px strike-through */}
                  <ul className="mt-3 space-y-2">
                    {chapter.beforeSteps.map((step, idx) => {
                      const struck = struckCount > idx;
                      return (
                        <li
                          key={`${chapter.id}-b-${idx}`}
                          aria-label={`before: ${step}`}
                          className="flex items-start gap-2.5 text-[14px] leading-[1.35] text-[#A6A7A3]"
                        >
                          <span className="font-mono text-[11px] text-[#A6A7A3] mt-0.5 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="relative inline-block">
                            <s className="no-underline">{step}</s>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 right-0 top-1/2 h-px origin-left bg-[#A6A7A3]"
                              style={{
                                transform: struck ? 'scaleX(1)' : 'scaleX(0)',
                                transition: reducedMotion
                                  ? 'none'
                                  : `transform ${strikeDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
                              }}
                            />
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Hairline Divider */}
                  <div className="my-4 h-px w-full overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="h-px w-full origin-left bg-[#34383A]"
                      style={{
                        transform: dividerDrawn ? 'scaleX(1)' : 'scaleX(0)',
                        transition: reducedMotion ? 'none' : 'transform 200ms ease-out'
                      }}
                    />
                  </div>

                  {/* WITH VIDYUT Header (amber used ONLY for header, square, and tick marks) */}
                  <div
                    className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-[#F0A928]"
                    style={{
                      opacity: afterVisible ? 1 : 0,
                      transform: afterVisible ? 'translateY(0)' : 'translateY(8px)',
                      transition: reducedMotion ? 'none' : 'opacity 300ms ease, transform 300ms ease'
                    }}
                  >
                    <span className="h-2 w-2 bg-[#F0A928] shrink-0" aria-hidden="true" />
                    <span>WITH VIDYUT</span>
                  </div>

                  {/* With VIDYUT Steps */}
                  <ul
                    className="mt-2.5 space-y-2"
                    style={{
                      opacity: afterVisible ? 1 : 0,
                      transform: afterVisible ? 'translateY(0)' : 'translateY(8px)',
                      transition: reducedMotion ? 'none' : 'opacity 300ms ease, transform 300ms ease'
                    }}
                  >
                    {chapter.afterSteps.map((step, idx) => (
                      <li
                        key={`${chapter.id}-a-${idx}`}
                        aria-label={`with VIDYUT: ${step}`}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.38] text-[#F4F0E7]"
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#F0A928]"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 6.2L4.8 9L10 3"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="square"
                          />
                        </svg>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Chapter 4 ONLY: FEE · TERM 2 · PENDING -> PAID */}
                  {chapter.id === 'accountant' && (
                    <div className="mt-3.5 border-t border-[#34383A] pt-3">
                      <svg
                        viewBox="0 0 320 34"
                        className="w-full h-auto"
                        role="img"
                        aria-label="Fee Term 2 ledger status resolving from Pending to Paid"
                      >
                        <rect
                          x="0.5"
                          y="0.5"
                          width="319"
                          height="33"
                          fill="#111315"
                          stroke={ledgerPaid ? '#F0A928' : '#34383A'}
                          style={{ transition: 'stroke 400ms ease' }}
                        />
                        <text
                          x="14"
                          y="21"
                          fill="#F4F0E7"
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                          letterSpacing="1.2"
                        >
                          FEE · TERM 2
                        </text>
                        <rect
                          x="226"
                          y="7"
                          width="80"
                          height="20"
                          fill={ledgerPaid ? '#F0A928' : '#34383A'}
                          style={{ transition: 'fill 400ms ease' }}
                        />
                        <text
                          x="266"
                          y="20.5"
                          textAnchor="middle"
                          fill={ledgerPaid ? '#111315' : '#A6A7A3'}
                          fontSize="10.5"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                          letterSpacing="1.2"
                          style={{ transition: 'fill 400ms ease' }}
                        >
                          {ledgerPaid ? 'PAID' : 'PENDING'}
                        </text>
                      </svg>
                    </div>
                  )}
                </aside>
              </div>
            )}

            {/* DESKTOP ROLE SCRUBBER */}
            <div
              ref={scrubberRef}
              role="tablist"
              aria-label="Who VIDYUT is for"
              tabIndex={0}
              onKeyDown={handleScrubberKeyDown}
              onPointerDown={(e) => {
                setIsDraggingScrubber(true);
                handleScrubberPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (isDraggingScrubber) handleScrubberPointer(e.clientX);
              }}
              onPointerUp={() => setIsDraggingScrubber(false)}
              onPointerLeave={() => setIsDraggingScrubber(false)}
              className="grid grid-cols-6 border-t border-[#34383A] bg-[#111315]/88 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              {ROLE_CHAPTERS.map((ch) => {
                const isActive = ch.index === activeChapterIdx;
                return (
                  <button
                    key={ch.id}
                    ref={(el) => {
                      desktopTabRefs.current[ch.index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => jumpToChapter(ch.index)}
                    className="relative flex flex-col items-start pt-3 pb-1.5 px-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    <span
                      className={`absolute top-0 left-2 w-[2px] transition-colors ${
                        isActive ? 'h-3 bg-[#F0A928]' : 'h-1.5 bg-[#34383A]'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-mono text-[12px] uppercase tracking-[0.1em] transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-[#F0A928] font-semibold'
                          : 'text-[#A6A7A3] hover:text-[#F4F0E7]'
                      }`}
                    >
                      {ch.tabLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MOBILE (<768px) COMPACT 44px TAB ROW + MAX 42svh SCROLLABLE BOTTOM SHEET */}
          <div className="md:hidden mt-auto pointer-events-auto space-y-1">
            <div
              role="tablist"
              aria-label="Who VIDYUT is for"
              onKeyDown={handleScrubberKeyDown}
              className="grid grid-cols-6 border border-[#34383A] bg-[#111315]/92"
            >
              {ROLE_CHAPTERS.map((ch) => {
                const isActive = ch.index === activeChapterIdx;
                return (
                  <button
                    key={ch.id}
                    ref={(el) => {
                      mobileTabRefs.current[ch.index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-label={`${ch.shortMobileLabel} ${ch.roleLabel}`}
                    aria-selected={isActive}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => jumpToChapter(ch.index)}
                    className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    <span
                      className={`h-1.5 w-1.5 transition-colors ${
                        isActive ? 'bg-[#F0A928]' : 'bg-[#34383A]'
                      }`}
                    />
                    <span
                      className={`font-mono text-[10px] tracking-[0.06em] ${
                        isActive ? 'text-[#F0A928] font-semibold' : 'text-[#A6A7A3]'
                      }`}
                    >
                      {ch.shortMobileLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="max-h-[42svh] overflow-y-auto overscroll-contain border border-[#34383A] bg-[#191C1F]/[0.94] p-3.5"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F0A928]">
                  {chapter.roleLabel}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#A6A7A3]">
                  {chapter.counter}
                </span>
              </div>

              {isClose ? (
                <h3 className="mt-1.5 font-mono text-[12px] leading-[1.48] text-[#F4F0E7]">
                  {chapter.subline}
                </h3>
              ) : (
                <h3 className="mt-1 font-sora text-[1.15rem] font-semibold tracking-[-0.03em] leading-[1.12] text-[#F4F0E7]">
                  {chapter.statement}
                </h3>
              )}

              {isProblem && (
                <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-[#34383A] pt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A6A7A3]">
                  {PROBLEM_TAG_LAYOUT.map((pt) => (
                    <li key={pt.label}>{pt.label}</li>
                  ))}
                </ul>
              )}

              {hasBeforeAfter && (
                <div className="mt-2.5 border-t border-[#34383A] pt-2">
                  {/* BEFORE */}
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6A7A3]">
                    <span className="h-1.5 w-1.5 bg-[#A6A7A3]" aria-hidden="true" />
                    <span>BEFORE</span>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {chapter.beforeSteps.map((step, idx) => {
                      const struck = struckCount > idx;
                      return (
                        <li
                          key={`${chapter.id}-mb-${idx}`}
                          aria-label={`before: ${step}`}
                          className="flex items-start gap-2 text-[14px] leading-[1.28] text-[#A6A7A3]"
                        >
                          <span className="font-mono text-[10px] text-[#A6A7A3] mt-0.5 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="relative inline-block">
                            <s className="no-underline">{step}</s>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 right-0 top-1/2 h-px origin-left bg-[#A6A7A3]"
                              style={{
                                transform: struck ? 'scaleX(1)' : 'scaleX(0)',
                                transition: reducedMotion
                                  ? 'none'
                                  : `transform ${strikeDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
                              }}
                            />
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Divider */}
                  <div className="my-2 h-px w-full overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="h-px w-full origin-left bg-[#34383A]"
                      style={{
                        transform: dividerDrawn ? 'scaleX(1)' : 'scaleX(0)',
                        transition: reducedMotion ? 'none' : 'transform 160ms ease-out'
                      }}
                    />
                  </div>

                  {/* WITH VIDYUT */}
                  <div
                    className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F0A928]"
                    style={{
                      opacity: afterVisible ? 1 : 0,
                      transform: afterVisible ? 'translateY(0)' : 'translateY(6px)',
                      transition: reducedMotion ? 'none' : 'opacity 240ms ease, transform 240ms ease'
                    }}
                  >
                    <span className="h-1.5 w-1.5 bg-[#F0A928]" aria-hidden="true" />
                    <span>WITH VIDYUT</span>
                  </div>
                  <ul
                    className="mt-1 space-y-1"
                    style={{
                      opacity: afterVisible ? 1 : 0,
                      transform: afterVisible ? 'translateY(0)' : 'translateY(6px)',
                      transition: reducedMotion ? 'none' : 'opacity 240ms ease, transform 240ms ease'
                    }}
                  >
                    {chapter.afterSteps.map((step, idx) => (
                      <li
                        key={`${chapter.id}-ma-${idx}`}
                        aria-label={`with VIDYUT: ${step}`}
                        className="flex items-start gap-2 text-[13.5px] leading-[1.3] text-[#F4F0E7]"
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#F0A928]"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 6.2L4.8 9L10 3"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="square"
                          />
                        </svg>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  {chapter.id === 'accountant' && (
                    <div className="mt-2 border-t border-[#34383A] pt-1.5 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#F4F0E7]">FEE · TERM 2</span>
                      <span
                        className={`px-2 py-0.5 font-semibold transition-colors duration-[400ms] ${
                          ledgerPaid ? 'bg-[#F0A928] text-[#111315]' : 'bg-[#34383A] text-[#A6A7A3]'
                        }`}
                      >
                        {ledgerPaid ? 'PAID' : 'PENDING'}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
