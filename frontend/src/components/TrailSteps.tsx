/** Stage numbers start at -1 (résumé and LinkedIn); 0 is the HR interview; 1 to 6 are the meetings. */
export const stop = (n: number) => STOPS[n + 1];
export const stopLabel = (n: number) => (n === -1 ? 'CV' : n === 0 ? 'RH' : String(n));

/** The stops of the trail, in order (the names of the approved mockup). */
export const STOPS: readonly { title: string; detail: string }[] = [
  { title: 'Currículo e LinkedIn', detail: 'No seu ritmo, antes de tudo' },
  { title: 'Entrevista de RH', detail: 'No seu ritmo, antes dos encontros' },
  { title: 'Diagnóstico', detail: 'Encontro 1, ao vivo, 1 hora' },
  { title: 'Código por padrões', detail: 'Encontro 2, ao vivo, 1 hora' },
  { title: 'Histórias e comportamental', detail: 'Encontro 3, ao vivo, 1 hora' },
  { title: 'System design', detail: 'Encontro 4, ao vivo, 1 hora' },
  { title: 'Mock final com IA às claras', detail: 'Encontro 5, ao vivo, 1 hora' },
  { title: 'Candidatura e próximos 30 dias', detail: 'Encontro 6, ao vivo, 1 hora' },
];

/**
 * The trail drawn as a line of stops: the two self-paced stops in teal, the meetings numbered after it. Every stop is open from
 * day one (the owner's decision); a stop is done with attendance and the homework handed in.
 * A plain ordered list for screen readers; the line and the dots are decoration.
 */
export function TrailSteps() {
  return (
    <ol
      aria-label="As etapas da Trilha"
      className="relative m-0 list-none p-0 before:absolute before:bottom-6 before:left-[18.5px] before:top-6 before:w-[3px] before:rounded-full before:bg-[var(--line)] before:content-['']"
    >
      {STOPS.map((stop, i) => (
        <li key={stop.title} className="relative grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5 py-1.5">
          <span
            aria-hidden="true"
            className={`z-[1] grid h-10 w-10 place-items-center rounded-full border-[3px] border-[var(--bg)] font-display text-base font-semibold ${
              i < 2 ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--stop)] text-[var(--text-soft)]'
            }`}
          >
            {stopLabel(i - 1)}
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-snug">{stop.title}</span>
            <span className="block text-sm text-[var(--text-soft)]">{stop.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
