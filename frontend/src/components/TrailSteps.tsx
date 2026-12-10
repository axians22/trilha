import { StageBadge } from './StageIcons.tsx';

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
 * The trail drawn as a line of stops, each with its icon (StageIcons.tsx). Every stop is open from
 * day one (the owner's decision); a stop is done with attendance and the homework handed in.
 * A plain ordered list for screen readers; the line and the dots are decoration.
 */
export function TrailSteps() {
  return (
    <ol
      aria-label="As etapas da Trilha"
      className="relative m-0 list-none p-0 before:absolute before:bottom-6 before:left-[20.5px] before:top-6 before:w-[3px] before:rounded-full before:bg-[var(--line)] before:content-['']"
    >
      {STOPS.map((s, i) => (
        <li key={s.title} className="relative grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3.5 py-1.5">
          <StageBadge number={i - 1} />
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-snug">{s.title}</span>
            <span className="block text-sm text-[var(--text-soft)]">{s.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
