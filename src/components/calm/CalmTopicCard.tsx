import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import type { Lesson, Section } from "@/lib/content";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import { resolveSectionLessonThumb, sectionPreviewArt } from "@/components/calm/section-art";
import "@/components/wudu/wudu.css";

/**
 * Interactive preview image + lazy looping video on hover/focus/tap
 * so every section card feels alive without overwhelming sensory load.
 */
function CalmTopicCardMedia({ section }: { section: Section }) {
  const preview = sectionPreviewArt(section.id);
  const [active, setActive] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const showVideo = Boolean(active && preview.videoSrc && !videoFailed);

  function startPreview() {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setActive(true);
    const el = videoRef.current;
    if (el) void el.play().catch(() => {});
  }

  function stopPreview() {
    setActive(false);
    const el = videoRef.current;
    if (el) el.pause();
  }

  return (
    <div
      className="relative aspect-square w-full overflow-hidden bg-[var(--wudu-art-bg)]"
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      onFocus={startPreview}
      onBlur={stopPreview}
    >
      <img
        src={section.image}
        alt={section.title}
        loading="lazy"
        width={816}
        height={816}
        className={`size-full object-cover transition-opacity duration-300 ${showVideo ? "opacity-0" : "opacity-100"}`}
      />
      {preview.videoSrc && !videoFailed && (
        <video
          ref={videoRef}
          src={preview.videoSrc}
          poster={section.image}
          loop
          muted
          playsInline
          preload="none"
          aria-hidden
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${
            showVideo ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      )}
      {preview.videoSrc && !videoFailed && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (active) stopPreview();
            else {
              setActive(true);
              const el = videoRef.current;
              if (el) void el.play().catch(() => {});
            }
          }}
          aria-label={active ? `Pause ${section.title} preview` : `Play ${section.title} preview`}
          aria-pressed={active}
          className="wudu-focus absolute right-2 bottom-2 inline-flex size-9 items-center justify-center rounded-full border border-[var(--wudu-border)] bg-white/95 text-[var(--wudu-water)] shadow-xs transition-colors hover:bg-[var(--wudu-water-soft)] cursor-pointer"
        >
          {active ? <Pause className="size-4" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}
        </button>
      )}
    </div>
  );
}

/**
 * Calm interactive topic card for the landing page grid across all sections.
 * Preserves existing section artwork and verbatim title & blurb.
 */
export function CalmTopicCard({ section }: { section: Section }) {
  return (
    <div className="wudu-theme wudu-card calm-interactive-card overflow-hidden">
      <CalmTopicCardMedia section={section} />
      <div className="border-t border-[var(--wudu-border)] p-4">
        <p className="text-lg font-extrabold tracking-tight text-[var(--wudu-ink)]">{section.title}</p>
        <p className="mt-1 text-sm font-medium text-[var(--wudu-muted)]">{section.blurb}</p>
      </div>
    </div>
  );
}

/** Calm "First" card on Kid Home (/kid). */
export function CalmFirstCard({ lesson }: { lesson: Lesson }) {
  const thumb = resolveSectionLessonThumb(lesson);
  return (
    <Link
      to="/kid/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      className="wudu-theme wudu-card wudu-focus calm-interactive-card flex flex-col items-center p-5 text-center transition-colors hover:bg-[var(--wudu-water-soft)]/40"
    >
      <span className="text-sm font-bold uppercase text-[var(--wudu-muted)]">First</span>
      <div className="wudu-art-frame mt-2 size-24 overflow-hidden p-1">
        <WuduIllustration
          src={thumb.src}
          alt={thumb.alt}
          fallbackEmoji={lesson.emoji}
          eager
          className="size-full rounded-xl object-cover"
          emojiClassName="flex size-full items-center justify-center text-5xl"
        />
      </div>
      <span className="mt-2 text-lg font-bold text-[var(--wudu-ink)]">{lesson.title}</span>
    </Link>
  );
}

/** Calm lesson row for Kid Home ("After that", "My tasks", "From my teacher"). */
export function CalmKidLessonRow({ lesson, stepNumber }: { lesson: Lesson; stepNumber?: number }) {
  const thumb = resolveSectionLessonThumb(lesson);
  return (
    <Link
      to="/kid/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      className="wudu-theme wudu-card wudu-focus calm-interactive-card flex min-h-[72px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/40"
    >
      {stepNumber !== undefined && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--wudu-water-soft)] font-bold text-[var(--wudu-water)]">
          {stepNumber}
        </span>
      )}
      <div className="wudu-art-frame size-14 shrink-0 overflow-hidden p-1">
        <WuduIllustration
          src={thumb.src}
          alt={thumb.alt}
          fallbackEmoji={lesson.emoji}
          className="size-full rounded-xl object-cover"
          emojiClassName="flex size-full items-center justify-center text-3xl"
        />
      </div>
      <span className="text-lg font-bold text-[var(--wudu-ink)]">{lesson.title}</span>
    </Link>
  );
}
