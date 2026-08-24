import { useEffect, useRef } from "react";
import { useTimelineStore } from "@/store/timelineStore";
import { useMediaStore } from "@/store/mediaStore";
import { useUiStore } from "@/store/uiStore";
import { activeClipAt, sourceTimeFor } from "@/engine/rendering/compositor";
import { PlaybackClock } from "@/engine/playback/PlaybackClock";
import type { TimelineClip } from "@/types/timeline";

/** Drift beyond which we force-correct video.currentTime rather than letting native playback continue. */
const SEEK_DRIFT_PLAYING = 0.15;
const SEEK_DRIFT_EXACT = 0.02;

export function PreviewCanvas({ width, height }: { width: number; height: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const imageElRef = useRef<HTMLImageElement | null>(null);
  const loadedVideoClipIdRef = useRef<string | null>(null);
  const loadedImageClipIdRef = useRef<string | null>(null);
  const errorClipIdRef = useRef<string | null>(null);
  const lastToastedClipIdRef = useRef<string | null>(null);
  const clockRef = useRef<PlaybackClock | null>(null);
  // Tracks the listener functions currently attached to the video/image
  // elements so a new load can remove exactly those before attaching fresh
  // ones — otherwise a clip switched mid-load leaves orphaned listeners.
  const videoListenersRef = useRef<{ loaded: () => void; seeked: () => void; error: () => void } | null>(null);
  const imageListenersRef = useRef<{ load: () => void; error: () => void } | null>(null);

  const clips = useTimelineStore((s) => s.clips);
  const tracks = useTimelineStore((s) => s.tracks);
  const playhead = useTimelineStore((s) => s.playhead);
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const setPlayhead = useTimelineStore((s) => s.setPlayhead);
  const setPlaying = useTimelineStore((s) => s.setPlaying);
  const getMedia = useMediaStore((s) => s.getMedia);
  const pushToast = useUiStore((s) => s.pushToast);

  const videoTrack = tracks.find((t) => t.type === "video");
  const videoTrackId = videoTrack?.id ?? null;

  // Lazily create single reusable <video>/<img> elements for whichever clip is active.
  if (!videoElRef.current) {
    const v = document.createElement("video");
    v.muted = false;
    v.style.display = "none";
    videoElRef.current = v;
  }
  if (!imageElRef.current) {
    const img = document.createElement("img");
    img.style.display = "none";
    imageElRef.current = img;
  }

  const clearVideoListeners = () => {
    const video = videoElRef.current;
    const l = videoListenersRef.current;
    if (video && l) {
      video.removeEventListener("loadedmetadata", l.loaded);
      video.removeEventListener("seeked", l.seeked);
      video.removeEventListener("error", l.error);
    }
    videoListenersRef.current = null;
  };

  const clearImageListeners = () => {
    const img = imageElRef.current;
    const l = imageListenersRef.current;
    if (img && l) {
      img.removeEventListener("load", l.load);
      img.removeEventListener("error", l.error);
    }
    imageListenersRef.current = null;
  };

  const drawMessage = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, message: string, color = "#5B5D6B") => {
    ctx.fillStyle = color;
    ctx.font = "13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  };

  /** Draws whatever should currently be visible, based on the clip/media that's actually loaded right now. */
  const drawFrame = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const t = useTimelineStore.getState().playhead;
    const clip = videoTrackId ? activeClipAt(useTimelineStore.getState().clips, videoTrackId, t) : null;

    // No active clip (before the first clip, or a gap between clips): plain
    // black background, never the previous clip's leftover frame.
    if (!clip) {
      drawMessage(ctx, canvas, "Nothing on the video track at this position");
      return;
    }
    if (errorClipIdRef.current === clip.id) {
      drawMessage(ctx, canvas, "This clip's media couldn't be loaded", "#E5717A");
      return;
    }
    if (clip.kind === "video" && loadedVideoClipIdRef.current === clip.id) {
      const video = videoElRef.current!;
      drawFit(ctx, video, video.videoWidth, video.videoHeight, canvas.width, canvas.height, clip);
    } else if (clip.kind === "image" && loadedImageClipIdRef.current === clip.id) {
      const img = imageElRef.current!;
      drawFit(ctx, img, img.naturalWidth, img.naturalHeight, canvas.width, canvas.height, clip);
    }
    // If the clip is still loading, we intentionally draw nothing new this
    // frame (keeps the black fill) rather than showing a stale frame.
  };

  const reportError = (clip: TimelineClip, message: string) => {
    errorClipIdRef.current = clip.id;
    if (lastToastedClipIdRef.current !== clip.id) {
      lastToastedClipIdRef.current = clip.id;
      pushToast(message);
    }
    drawFrame();
  };

  /** Applies mute/volume for `clip`, combining the clip's own settings with its track's mute. */
  const applyAudioState = (video: HTMLVideoElement, clip: TimelineClip) => {
    const track = useTimelineStore.getState().tracks.find((tr) => tr.id === clip.trackId);
    video.muted = clip.muted || !!track?.muted;
    video.volume = Math.min(1, Math.max(0, clip.volume));
  };

  /** Loads (if needed) the video element for `clip`, then applies the correct playback time. */
  const syncVideoClip = (clip: TimelineClip, media: { src: string; name: string }, targetTime: number, exact: boolean) => {
    const video = videoElRef.current!;
    applyAudioState(video, clip);

    const applyTime = () => {
      const drift = Math.abs(video.currentTime - targetTime);
      if (drift > (exact ? SEEK_DRIFT_EXACT : SEEK_DRIFT_PLAYING)) video.currentTime = targetTime;
      if (useTimelineStore.getState().isPlaying && video.paused) {
        video.play().catch(() => setPlaying(false));
      } else if (!useTimelineStore.getState().isPlaying && !video.paused) {
        video.pause();
      }
    };

    if (loadedVideoClipIdRef.current === clip.id && video.src === media.src) {
      applyTime();
      return;
    }

    clearVideoListeners();
    loadedVideoClipIdRef.current = null;
    errorClipIdRef.current = null;
    video.src = media.src;

    const onLoaded = () => {
      video.currentTime = targetTime;
    };
    const onSeeked = () => {
      loadedVideoClipIdRef.current = clip.id;
      clearVideoListeners();
      applyTime();
      drawFrame();
    };
    const onError = () => {
      clearVideoListeners();
      reportError(clip, `Couldn't play "${media.name}" — the format may be unsupported.`);
    };
    videoListenersRef.current = { loaded: onLoaded, seeked: onSeeked, error: onError };
    video.addEventListener("loadedmetadata", onLoaded, { once: true });
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError, { once: true });
  };

  /** Loads (if needed) the image element for `clip`. Images are static, so there's no time to apply. */
  const syncImageClip = (clip: TimelineClip, media: { src: string; name: string }) => {
    const img = imageElRef.current!;
    videoElRef.current?.pause();

    if (loadedImageClipIdRef.current === clip.id && img.src === media.src) return;

    clearImageListeners();
    loadedImageClipIdRef.current = null;
    errorClipIdRef.current = null;

    const onLoad = () => {
      loadedImageClipIdRef.current = clip.id;
      clearImageListeners();
      drawFrame();
    };
    const onError = () => {
      clearImageListeners();
      reportError(clip, `Couldn't load "${media.name}" — the file may be missing or unsupported.`);
    };
    imageListenersRef.current = { load: onLoad, error: onError };
    img.addEventListener("load", onLoad, { once: true });
    img.addEventListener("error", onError, { once: true });
    img.src = media.src;
  };

  /**
   * Single entry point for "make the preview correct for time t" — used both
   * by the scrub path (paused) and by the playback clock's tick (playing),
   * so there's exactly one place that decides what should be on screen.
   */
  const syncToTime = (t: number, exact: boolean) => {
    const clip = videoTrackId ? activeClipAt(useTimelineStore.getState().clips, videoTrackId, t) : null;

    if (!clip) {
      // In a gap or past the last clip: nothing to show, and the previous
      // clip's decoded frame must not linger — drop load state and pause.
      loadedVideoClipIdRef.current = null;
      loadedImageClipIdRef.current = null;
      errorClipIdRef.current = null;
      videoElRef.current?.pause();
      drawFrame();
      return;
    }

    if (clip.kind !== "video" && clip.kind !== "image") {
      // Audio/text clips don't render into the video preview canvas.
      videoElRef.current?.pause();
      drawFrame();
      return;
    }

    const media = getMedia(clip.mediaId ?? "");
    if (!media) {
      reportError(clip, "A clip on the timeline is missing its source media.");
      return;
    }
    if (clip.kind === "video" && (!Number.isFinite(media.duration) || media.duration <= 0)) {
      reportError(clip, `"${media.name}" has an invalid duration and can't be played.`);
      return;
    }

    if (clip.kind === "video") {
      // Timeline time is never assigned to video.currentTime directly — it
      // always goes through the shared, speed-aware source-time mapping.
      const targetTime = sourceTimeFor(clip, t);
      syncVideoClip(clip, media, targetTime, exact);
    } else {
      syncImageClip(clip, media);
    }
    drawFrame();
  };

  // Scrub path: whenever the playhead changes while paused (click/drag on
  // the ruler or playhead, seeking via the transport slider, or a timeline
  // edit that moves it), sync the preview to that exact frame. Playback
  // itself never starts from here — only the explicit isPlaying effect below
  // starts the clock, so scrubbing can never accidentally trigger playback.
  useEffect(() => {
    if (isPlaying) return; // the playback clock owns syncing while playing
    syncToTime(playhead, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playhead, clips, videoTrackId, isPlaying]);

  // Single playback clock instance for the component's lifetime — this is
  // the one authoritative source of "what time is it", so there is never
  // more than one animation loop advancing playback at once. Constructing it
  // lazily like this (rather than in an effect) guarantees only one
  // instance ever exists per mounted PreviewCanvas.
  if (!clockRef.current) {
    clockRef.current = new PlaybackClock(
      (t) => {
        setPlayhead(t);
        syncToTime(t, false);
        const clip = videoTrackId ? activeClipAt(useTimelineStore.getState().clips, videoTrackId, t) : null;
        if (clip && errorClipIdRef.current === clip.id) {
          setPlaying(false);
          return;
        }
        if (t >= useTimelineStore.getState().totalDuration()) {
          setPlaying(false);
        }
      },
      () => useTimelineStore.getState().totalDuration()
    );
  }

  // Starting/stopping playback goes through this single effect, keyed only
  // on isPlaying — calling setPlaying(true) multiple times in a row without
  // an intervening pause is a no-op re-run of this effect (React only fires
  // it on actual value changes), so PlaybackClock.play() is never called
  // twice without a pause() in between, and no second RAF loop can start.
  useEffect(() => {
    const clock = clockRef.current!;
    if (isPlaying) {
      clock.play(useTimelineStore.getState().playhead);
    } else {
      clock.pause();
      videoElRef.current?.pause();
    }
  }, [isPlaying]);

  // Stop the clock and detach all listeners on unmount so nothing keeps
  // referencing this component's callbacks after it's gone.
  useEffect(() => {
    return () => {
      clockRef.current?.pause();
      clearVideoListeners();
      clearImageListeners();
      videoElRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    drawFrame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  return <canvas ref={canvasRef} width={width} height={height} className="max-w-full max-h-full rounded" />;
}

function drawFit(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  naturalWidth: number,
  naturalHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  clip: TimelineClip
) {
  if (!naturalWidth || !naturalHeight) return;
  const containScale = Math.min(canvasWidth / naturalWidth, canvasHeight / naturalHeight);
  const { scale, rotation, opacity, x, y } = clip.transform;
  const drawWidth = naturalWidth * containScale * scale;
  const drawHeight = naturalHeight * containScale * scale;
  const centerX = canvasWidth / 2 + (x / 100) * (canvasWidth / 2);
  const centerY = canvasHeight / 2 + (y / 100) * (canvasHeight / 2);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(centerX, centerY);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(source, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
}
