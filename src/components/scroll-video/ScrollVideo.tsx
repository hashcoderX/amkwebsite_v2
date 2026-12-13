"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import styles from "./scroll-video.module.css";

export type ScrollVideoFit = "contain" | "cover";

/** Where one video sits on screen, for one orientation. */
export interface ScrollVideoPlacement {
  /** `contain` shows the whole frame (never crops the products); `cover` fills the area and crops. */
  fit?: ScrollVideoFit;
  /** Horizontal placement of the video frame inside its area: 0 = left, 0.5 = centre, 1 = right. */
  x?: number;
  /** Vertical placement of the video frame inside its area: 0 = top, 0.5 = centre, 1 = bottom. */
  y?: number;
  /** Size multiplier applied after fitting (1 = fitted size). */
  scale?: number;
  /**
   * Area of the screen the video is fitted into, as a CSS `inset` (top right bottom left),
   * e.g. "36% 0 0" keeps the top 36% free for copy. Default "0" = the whole screen.
   */
  inset?: string;
  /** Upper limit on the frame's width, as a CSS length; `cqw`/`cqh` refer to the area. */
  maxWidth?: string;
}

/** One video in the section. Every video follows the same scroll position. */
export interface ScrollVideoMedia {
  /** Main video. Encode it with short keyframe intervals for smooth reverse seeking. */
  src: string;
  /** Lighter video for low-resolution screens, data-saver mode and 2G/3G connections. */
  smallSrc?: string;
  /** Static image of the first frame: shown until the video is ready, and as the fallback. */
  poster: string;
  posterAlt: string;
  /** Video width / height. */
  aspectRatio: number;
  /** Source frame rate; the video only seeks when the frame actually changes. */
  frameRate?: number;
  /** Part of the timeline to map onto the scroll, in seconds. Defaults to the whole video. */
  startTime?: number;
  endTime?: number;
  /** Placement when the screen is wider than tall. */
  landscape?: ScrollVideoPlacement;
  /** Placement when the screen is taller than wide. */
  portrait?: ScrollVideoPlacement;
  /** Soft fade on this frame's edges, in % of its size; overrides the section's `feather`. */
  feather?: number;
  /**
   * Show the video as a card with rounded corners and a shadow instead of fading its edges
   * into the page. Use it when the video's own background does not match the page.
   */
  card?: boolean;
  /** Mouse parallax strength for this video (1 = as set in `pointer`, 0 = still). */
  depth?: number;
}

/**
 * Mouse parallax: the videos tilt and drift towards the cursor while the overlay copy moves
 * slightly the other way, for depth. Mouse and trackpad only; off on touch screens and for
 * reduced motion.
 */
export interface ScrollVideoPointer {
  /** Turn the effect off without removing the settings. Default true. */
  enabled?: boolean;
  /** How far the videos drift towards the cursor, in px at the screen edge. */
  shift?: number;
  /** Maximum 3D tilt of the videos, in degrees. */
  tilt?: number;
  /** How far the overlay copy drifts away from the cursor, in px. 0 keeps the copy still. */
  textShift?: number;
  /** Easing towards the cursor per 60 fps frame: lower = floatier, 1 = instant. */
  smoothing?: number;
}

export interface ScrollVideoProps {
  /** Section id, for in-page navigation (e.g. `#story`). */
  id?: string;
  /** Accessible name for the section. */
  label?: string;
  /**
   * The videos, painted in this order (later ones on top). Pass a stable array, such as a
   * module-level constant: a new array restarts loading.
   */
  videos: readonly ScrollVideoMedia[];
  /** Screens narrower than this in device pixels (CSS px × pixel ratio) load each `smallSrc`. */
  smallBreakpoint?: number;
  /**
   * Scroll distance, in viewport heights, that scrubs the whole timeline, per orientation.
   * Larger = slower animation. The section is this + 1 viewports tall.
   */
  scrollLength?: { landscape?: number; portrait?: number };
  /**
   * Easing towards the scroll position, per 60 fps frame: 1 = locked to the scrollbar,
   * lower = softer. The videos stop within a few frames of the scroll stopping.
   */
  smoothing?: number;
  /** CSS background behind the videos; match it to their backdrop so feathered edges vanish. */
  backdrop?: string;
  /** Default soft fade on the frames' edges, in % of their size (0 = hard edge). */
  feather?: number;
  /** Mouse parallax settings; `false` turns it off. */
  pointer?: ScrollVideoPointer | false;
  className?: string;
  /** Overlay content, usually `ScrollVideoBeat` elements, drawn above the videos. */
  children?: ReactNode;
}

const PLACEMENT_DEFAULTS: Required<Omit<ScrollVideoPlacement, "maxWidth">> = {
  fit: "contain",
  x: 0.5,
  y: 0.5,
  scale: 1,
  inset: "0",
};

const POINTER_DEFAULTS: Required<ScrollVideoPointer> = {
  enabled: true,
  shift: 14,
  tilt: 4,
  textShift: 6,
  smoothing: 0.08,
};

/** A mouse or trackpad that can hover: no parallax on touch-only screens. */
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

const getReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getReducedMotionOnServer = () => false;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

function prefersSmallSource(breakpoint: number) {
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  const slow = ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
  // Device pixels, not CSS pixels: a 390 px wide phone at 3× still needs the sharp file.
  const devicePixels = window.innerWidth * (window.devicePixelRatio || 1);
  return devicePixels < breakpoint || Boolean(connection?.saveData) || slow;
}

interface Track {
  ready: boolean;
  failed: boolean;
  /** Starts downloading the video (once). */
  load(): void;
  /** Moves the video towards `progress`; returns true once it shows the target frame. */
  step(progress: number, easing: number): boolean;
  destroy(): void;
}

/**
 * Scroll scrubbing for one <video>. `kick` asks the section's animation loop for a frame;
 * `onStatus` reports that the video became ready or failed.
 */
function createTrack(
  video: HTMLVideoElement,
  media: ScrollVideoMedia,
  smallBreakpoint: number,
  kick: () => void,
  onStatus: () => void,
): Track {
  const frameRate = media.frameRate ?? 24;
  const halfFrame = 0.5 / frameRate;
  let rangeStart = 0;
  let rangeEnd = 0;
  let current = Number.NaN;
  let lastSeek = Number.NaN;
  let loadStarted = false;
  let priming = false;
  let sourceUrl = media.src;
  let objectUrl: string | null = null;
  const abort = new AbortController();

  // Middle of the frame showing at time t: seeking there is unambiguous for every decoder,
  // and two times in the same frame give the same value, so the frame is never re-seeked.
  const frameTime = (t: number) =>
    Math.min(rangeEnd, (Math.floor(t * frameRate + 1e-6) + 0.5) / frameRate);

  const track: Track = {
    ready: false,
    failed: false,

    load() {
      if (loadStarted) return;
      loadStarted = true;
      const url =
        media.smallSrc && prefersSmallSource(smallBreakpoint) ? media.smallSrc : media.src;
      sourceUrl = url;
      void (async () => {
        try {
          // Holding the whole file in memory makes every seek local, with no range requests
          // mid-scroll. Browsers that refuse blob video (some WebKit builds) retry in onError.
          const response = await fetch(url, { signal: abort.signal });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          let blob = await response.blob();
          if (!blob.type) blob = new Blob([blob], { type: "video/mp4" });
          objectUrl = URL.createObjectURL(blob);
          video.src = objectUrl;
        } catch {
          if (abort.signal.aborted) return;
          video.src = url; // fall back to streaming the file
        }
        video.load();
      })();
    },

    step(progress, easing) {
      if (track.failed || rangeEnd <= rangeStart) return true; // nothing to show yet
      if (priming) return false; // wait for the iOS first-frame priming to finish
      // The timeline only ever moves by seeking; stop any playback the browser started.
      if (!video.paused) video.pause();
      const target = rangeStart + progress * (rangeEnd - rangeStart);
      if (Number.isNaN(current) || easing >= 1) {
        current = target;
      } else {
        current += (target - current) * easing;
        if (Math.abs(target - current) < halfFrame / 2) current = target;
      }

      // Seek only when the frame changes, and keep only one seek in flight: while the decoder
      // is busy the newest position replaces older ones instead of piling up, which is what
      // keeps reverse scrubbing smooth.
      const wanted = frameTime(current);
      if (!video.seeking && wanted !== lastSeek) {
        video.currentTime = wanted;
        lastSeek = wanted;
      }

      const settled =
        current === target && !video.seeking && video.paused && lastSeek === frameTime(target);
      if (settled && !track.ready && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        track.ready = true;
        onStatus();
      }
      return settled;
    },

    destroy() {
      abort.abort();
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("loadeddata", kick);
      video.removeEventListener("seeked", kick);
      video.removeEventListener("error", onError);
      video.removeAttribute("src");
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    },
  };

  function onLoadedMetadata() {
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    // Stop a hair before the end: some browsers show a blank frame at exactly `duration`.
    const lastFrame = Math.max(0, duration - 0.001);
    rangeStart = clamp(media.startTime ?? 0, 0, lastFrame);
    rangeEnd = clamp(media.endTime ?? lastFrame, rangeStart, lastFrame);
    current = Number.NaN;
    lastSeek = Number.NaN;
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      // iOS may not decode a frame before the first play(); prime it, then pause and seek back
      // to the scroll's frame, since the video may have moved on while it played.
      priming = true;
      const primed = () => {
        priming = false;
        video.pause();
        lastSeek = Number.NaN;
        kick();
      };
      video.play().then(primed, primed);
    }
    kick();
  }

  function onError() {
    if (abort.signal.aborted) return;
    if (objectUrl) {
      // The in-memory copy was refused: stream the same file from its URL instead.
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      video.src = sourceUrl;
      video.load();
      return;
    }
    track.failed = true; // the poster image stays as the fallback
    onStatus();
  }

  video.muted = true;
  video.defaultMuted = true;
  video.pause();
  video.addEventListener("loadedmetadata", onLoadedMetadata);
  video.addEventListener("loadeddata", kick);
  video.addEventListener("seeked", kick);
  video.addEventListener("error", onError);
  return track;
}

/** Inline CSS variables for one orientation's placement (suffix -l or -p). */
function placementVars(placement: ScrollVideoPlacement | undefined, suffix: "l" | "p") {
  const p = { ...PLACEMENT_DEFAULTS, ...placement };
  const vars: Record<string, string | number> = {
    [`--sv-x-${suffix}`]: p.x,
    [`--sv-y-${suffix}`]: p.y,
    [`--sv-scale-${suffix}`]: p.scale,
    [`--sv-inset-${suffix}`]: p.inset,
  };
  if (p.maxWidth) vars[`--sv-max-w-${suffix}`] = p.maxWidth;
  return { vars, fit: p.fit, scale: p.scale };
}

/**
 * Full-screen videos whose timelines follow the scroll position: scrolling down plays them
 * forward, scrolling up plays them backwards, and they hold still when the scrolling stops.
 * The section is `scrollLength + 1` viewports tall and its stage stays pinned while it scrolls.
 * Section attributes: `data-ready` once every video shows its frame, `data-failed` if any
 * video could not play (its poster image stays in place).
 */
export function ScrollVideo({
  id,
  label,
  videos,
  smallBreakpoint = 768,
  scrollLength,
  smoothing = 0.22,
  backdrop = "var(--background)",
  feather = 6,
  pointer,
  className,
  children,
}: ScrollVideoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const pointerOptions = { ...POINTER_DEFAULTS, ...(pointer || {}) };
  const pointerOn = pointer !== false && pointerOptions.enabled;
  const pointerSmoothing = pointerOptions.smoothing;
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionOnServer,
  );

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;

    const beats = Array.from(section.querySelectorAll<HTMLElement>("[data-sv-beat]")).map(
      (el) => ({
        el,
        from: Number(el.dataset.from),
        to: Number(el.dataset.to),
        active: null as boolean | null,
      }),
    );

    let distance = 1;
    let lastProgress = -1;
    let rafId = 0;
    let lastTimestamp = 0;
    let near = false;

    const measure = () => {
      distance = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    };

    const writeProgress = (progress: number) => {
      if (Math.abs(progress - lastProgress) < 1e-4) return;
      lastProgress = progress;
      section.style.setProperty("--sv-progress", progress.toFixed(4));
      for (const beat of beats) {
        const active = progress >= beat.from && progress <= beat.to;
        if (active !== beat.active) {
          beat.active = active;
          beat.el.inert = !active;
        }
      }
    };

    const kick = () => {
      if (near && !rafId) rafId = requestAnimationFrame(tick);
    };

    // Frames and videos in DOM order, which is the order of `videos`.
    const frames = Array.from(section.querySelectorAll<HTMLElement>("[data-sv-frame]"));
    const tracks: { track: Track; frame: HTMLElement }[] = [];
    const reportStatus = () => {
      for (const { track, frame } of tracks) {
        frame.toggleAttribute("data-ready", track.ready && !track.failed);
        frame.toggleAttribute("data-failed", track.failed);
      }
      section.toggleAttribute(
        "data-ready",
        tracks.length > 0 && tracks.every(({ track }) => track.ready && !track.failed),
      );
      section.toggleAttribute("data-failed", tracks.some(({ track }) => track.failed));
    };
    if (!reducedMotion) {
      frames.forEach((frame, index) => {
        const video = frame.querySelector("video");
        const media = videos[index];
        if (!video || !media) return;
        tracks.push({
          track: createTrack(video, media, smallBreakpoint, kick, reportStatus),
          frame,
        });
      });
    }

    function tick(timestamp: number) {
      rafId = 0;
      // Read layout first, then write, so each frame triggers at most one style pass.
      const progress = clamp(-section!.getBoundingClientRect().top / distance, 0, 1);
      writeProgress(progress);
      if (tracks.length === 0) return;

      const dt = lastTimestamp ? Math.min(timestamp - lastTimestamp, 100) : 16.667;
      lastTimestamp = timestamp;
      // Frame-rate independent easing towards the scroll position.
      const easing =
        smoothing >= 1 ? 1 : 1 - Math.pow(1 - clamp(smoothing, 0.01, 1), dt / 16.667);

      let settled = true;
      for (const { track } of tracks) {
        if (!track.step(progress, easing)) settled = false;
      }
      if (settled) {
        lastTimestamp = 0;
        return; // settled: stay idle until the next scroll, resize or decoded frame
      }
      rafId = requestAnimationFrame(tick);
    }

    const intersection = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) {
          for (const { track } of tracks) track.load();
          kick();
        }
      },
      { rootMargin: "100% 0px" },
    );
    intersection.observe(section);

    const resize = new ResizeObserver(() => {
      measure();
      kick();
    });
    resize.observe(section);
    resize.observe(sticky);

    measure();
    writeProgress(clamp(-section.getBoundingClientRect().top / distance, 0, 1));
    window.addEventListener("scroll", kick, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      intersection.disconnect();
      resize.disconnect();
      for (const { track, frame } of tracks) {
        track.destroy();
        frame.removeAttribute("data-ready");
        frame.removeAttribute("data-failed");
      }
      section.removeAttribute("data-ready");
      section.removeAttribute("data-failed");
    };
  }, [reducedMotion, videos, smallBreakpoint, smoothing]);

  // Mouse parallax. Writes --sv-mx / --sv-my (-1…1, eased) on the section; CSS turns them
  // into the tilt and drift, so moving the mouse causes no React re-renders.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !pointerOn || reducedMotion) return;
    const finePointer = window.matchMedia(FINE_POINTER_QUERY);

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let rafId = 0;
    let lastTimestamp = 0;
    let visible = false;

    const write = () => {
      section.style.setProperty("--sv-mx", x.toFixed(4));
      section.style.setProperty("--sv-my", y.toFixed(4));
    };

    const tick = (timestamp: number) => {
      rafId = 0;
      const dt = lastTimestamp ? Math.min(timestamp - lastTimestamp, 100) : 16.667;
      lastTimestamp = timestamp;
      const k = 1 - Math.pow(1 - clamp(pointerSmoothing, 0.01, 1), dt / 16.667);
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      if (Math.abs(targetX - x) < 5e-4 && Math.abs(targetY - y) < 5e-4) {
        x = targetX;
        y = targetY;
        write();
        lastTimestamp = 0;
        return; // settled: idle until the mouse moves again
      }
      write();
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !visible || !finePointer.matches) return;
      targetX = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      targetY = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
      kick();
    };

    // Ease back to the centre when the mouse leaves the window or the tab loses focus.
    const recentre = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };
    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) recentre();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) recentre();
    });
    intersection.observe(section);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("blur", recentre);

    return () => {
      cancelAnimationFrame(rafId);
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("blur", recentre);
      section.style.setProperty("--sv-mx", "0");
      section.style.setProperty("--sv-my", "0");
    };
  }, [pointerOn, pointerSmoothing, reducedMotion]);

  const cssVars = {
    "--sv-progress": 0,
    "--sv-mx": 0,
    "--sv-my": 0,
    "--sv-p-shift": `${pointerOn ? pointerOptions.shift : 0}px`,
    "--sv-p-tilt": `${pointerOn ? pointerOptions.tilt : 0}deg`,
    "--sv-p-text": `${pointerOn ? pointerOptions.textShift : 0}px`,
    "--sv-backdrop": backdrop,
    "--sv-length-l": scrollLength?.landscape ?? 3.5,
    "--sv-length-p": scrollLength?.portrait ?? 3,
  } as CSSProperties;

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-label={label}
      className={[styles.section, className].filter(Boolean).join(" ")}
      style={cssVars}
    >
      <div ref={stickyRef} className={styles.sticky}>
        {videos.map((media) => {
          const l = placementVars(media.landscape, "l");
          const p = placementVars(media.portrait, "p");
          // Hint for the poster's responsive size: a contained portrait frame is about as wide
          // as the viewport in portrait, and about aspectRatio × the viewport height in landscape.
          const landscapeVw = Math.round(media.aspectRatio * 100 * l.scale);
          const posterSizes =
            l.fit === "cover" || media.aspectRatio >= 1
              ? "100vw"
              : `(orientation: portrait) ${Math.round(100 * p.scale)}vw, ${landscapeVw}vh`;
          return (
            <div
              key={media.src}
              className={styles.stage}
              style={{ ...l.vars, ...p.vars } as CSSProperties}
              data-fit-landscape={l.fit}
              data-fit-portrait={p.fit}
              data-card={media.card ? "" : undefined}
            >
              <div
                data-sv-frame=""
                data-card={media.card ? "" : undefined}
                className={styles.frame}
                style={
                  {
                    "--sv-ar": media.aspectRatio,
                    "--sv-feather": `${media.feather ?? feather}%`,
                    "--sv-depth": media.depth ?? 1,
                  } as CSSProperties
                }
              >
                <Image
                  src={media.poster}
                  alt={media.posterAlt}
                  fill
                  sizes={posterSizes}
                  preload
                  fetchPriority="high"
                  className={styles.poster}
                />
                {!reducedMotion && (
                  <video
                    className={styles.video}
                    muted
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    disableRemotePlayback
                    controls={false}
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                )}
              </div>
            </div>
          );
        })}
        <div className={styles.overlay}>{children}</div>
      </div>
    </section>
  );
}
