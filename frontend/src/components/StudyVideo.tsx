import { useState } from 'react';
import type { Video } from '../estudos/catalogo.ts';
import { PlayIcon } from '../estudos/glyphs.jsx';

/** Vídeo recomendado do estudo. O player do YouTube (sem cookies) só é carregado depois do clique. */
export function StudyVideo({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const { id, title, channel, duration } = video;
  return (
    <section className="panel space-y-3" aria-label="Vídeo recomendado">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-500">Vídeo recomendado</h2>
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
          Abrir no YouTube
        </a>
      </div>
      <div className="mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-lg bg-slate-900">
        {playing ? (
          // O player do YouTube precisa de scripts e da própria origem; o embed é o sem cookies.
          // oxlint-disable-next-line react/iframe-missing-sandbox
          <iframe
            className="size-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
          />
        ) : (
          <button type="button" className="group relative size-full cursor-pointer" onClick={() => setPlaying(true)} aria-label={`Assistir: ${title}`}>
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="size-full object-cover opacity-90 group-hover:opacity-100"
            />
            <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-red-600 pl-1 text-white shadow-lg">
              <PlayIcon className="size-6" />
            </span>
          </button>
        )}
      </div>
      <p className="mx-auto max-w-2xl text-sm">
        <span className="font-semibold">{title}</span>
        <span className="text-slate-500">
          {' '}
          · {channel} · {duration}
        </span>
      </p>
    </section>
  );
}
