import { useEffect, useRef, useState } from "react";
import type { DemoCopy } from "@/lib/i18n/demos";
import s from "./Demos.module.css";

const films = [
  { src: "/demos/studio-film.mp4", poster: "/demos/studio-film.jpg", marks: [1.2, 4, 6.9], cast: true, portrait: false },
  { src: "/demos/istep-film.mp4", poster: "/demos/istep-film.jpg", marks: [0.4, 2.2, 4.6], cast: false, portrait: true },
];

function Chapter({ src, time, portrait }: { src: string; time: number; portrait: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const show = () => {
      video.currentTime = time;
    };
    video.addEventListener("loadedmetadata", show);
    if (video.readyState >= 1) show();
    return () => video.removeEventListener("loadedmetadata", show);
  }, [src, time]);

  return <video ref={ref} className={portrait ? `${s.film} ${s.portrait}` : s.film} src={src} muted playsInline preload="metadata" />;
}

export function Studio({ t, preview }: { t: DemoCopy; preview?: boolean }) {
  const v = t.video;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [script, setScript] = useState(0);
  const [frame, setFrame] = useState(preview ? 2 : 0);
  const [playing, setPlaying] = useState(false);
  const story = v.scripts[script];
  const film = films[script] ?? films[0];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !preview) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    video.loop = true;
    void video.play().catch(() => undefined);
  }, [preview]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || preview) return;
    const mark = films[script]?.marks[0] ?? films[0].marks[0];
    const show = () => {
      video.pause();
      video.currentTime = mark;
    };
    video.addEventListener("loadeddata", show);
    if (video.readyState >= 2) show();
    return () => video.removeEventListener("loadeddata", show);
  }, [script, preview]);

  function seek(index: number) {
    const video = videoRef.current;
    setPlaying(false);
    setFrame(index);
    if (!video) return;
    video.pause();
    video.currentTime = film.marks[index];
  }

  function syncFrame() {
    const video = videoRef.current;
    if (!video) return;
    const next = film.marks.findLastIndex(mark => video.currentTime + 0.15 >= mark);
    setFrame(Math.max(0, next));
  }

  if (preview) {
    return (
      <video ref={videoRef} className={s.film} src={films[0].src} poster={films[0].poster} muted playsInline preload="metadata" aria-hidden="true" />
    );
  }

  return (
    <div className={s.stack}>
      <div className={s.row}>
        <label>{v.script}
          <select value={script} onChange={(event) => { setScript(Number(event.target.value)); setFrame(0); setPlaying(false); }}>
            {v.scripts.map(([title], i) => <option value={i} key={title}>{title}</option>)}
          </select>
        </label>
      </div>
      <div className={s.stage}>
        <video
          ref={videoRef}
          className={film.portrait ? `${s.film} ${s.portrait}` : s.film}
          src={film.src}
          poster={film.poster}
          playsInline
          preload="metadata"
          onTimeUpdate={syncFrame}
          onEnded={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <div className={s.line}>
          <p aria-live="polite">
            <strong>{frame === 2 ? v.final : `0${frame + 1} / 03`}</strong>{film.cast ? ` · ${v.heroes[0]}` : ""} · {story[frame + 1]}
          </p>
          <button type="button" className={s.primary} onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            if (playing) {
              video.pause();
              return;
            }
            if (video.ended || video.currentTime >= (video.duration || 0) - 0.15) video.currentTime = 0;
            void video.play();
          }}>
            {playing ? v.stop : v.play}
          </button>
        </div>
      </div>
      <h4>{v.storyboard}</h4>
      <div className={s.frames}>
        {story.slice(1).map((caption, index) => (
          <button type="button" key={caption} onClick={() => seek(index)} aria-pressed={index === frame}>
            <Chapter src={film.src} time={film.marks[index]} portrait={film.portrait} />
            <span>0{index + 1} · {caption}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
