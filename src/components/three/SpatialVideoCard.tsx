import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

export interface SpatialVideoCardProps {
  src: string;
  title: string;
  posture: string;
  focus: string;
  durationHint: string;
  isActive?: boolean;
  onFocus?: () => void;
  onVideoRef?: (el: HTMLVideoElement | null) => void;
}

export function SpatialVideoCard({
  src,
  title,
  posture,
  focus,
  durationHint,
  isActive = false,
  onFocus,
  onVideoRef,
}: SpatialVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onVideoRefLatest = useRef(onVideoRef);
  onVideoRefLatest.current = onVideoRef;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    onVideoRefLatest.current?.(videoRef.current);
    return () => {
      onVideoRefLatest.current?.(null);
    };
  }, []);

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    onFocus?.();
    if (!el.paused && isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    const nextMuted = !isMuted;
    if (el) el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div
      className={`group rounded-3xl bg-white/85 border p-3 shadow-soft flex flex-col transition-colors ${
        isActive ? 'border-terracotta ring-1 ring-terracotta/40' : 'border-sage-soft/40'
      }`}
    >
      <div className="relative aspect-[9/15] w-full overflow-hidden rounded-2xl bg-indigo-deep/90">
        <video
          ref={videoRef}
          src={src}
          muted={isMuted}
          loop
          playsInline
          preload="auto"
          aria-label={`${title} — ${posture}`}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-indigo-deep/85 via-indigo-deep/30 to-transparent" />

        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center rounded-full bg-ivory/90 px-2.5 py-1 text-[11px] font-medium text-indigo-deep backdrop-blur-sm">
            {durationHint}
          </span>
        </div>

        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-ivory shadow-md hover:bg-terracotta/90 transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Watch Flow'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? `Unmute ${title}` : `Mute ${title}`}
            className="inline-flex items-center justify-center rounded-full bg-ivory/90 p-2 text-indigo-deep hover:bg-ivory transition"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="px-2 pt-3 pb-1">
        <p className="text-[11px] uppercase tracking-[0.16em] text-terracotta font-semibold">
          {posture}
        </p>
        <h3 className="font-serif text-xl font-semibold text-indigo-deep mt-0.5">{title}</h3>
        <p className="text-xs text-ink/75 mt-1">{focus}</p>
      </div>
    </div>
  );
}
