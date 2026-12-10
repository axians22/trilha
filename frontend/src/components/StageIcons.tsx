import type { ReactNode } from 'react';

// Ícones das etapas da trilha, no mesmo traço dos ícones dos estudos (estudos/dsa/icons.jsx, vindos do roadpath):
// preenchimento colorido com contorno slate, viewBox 48×48.

const OUTLINE = 'stroke-slate-700';

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Início: a casa com a porta aberta para todos. */
function StartIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M8 22L24 8l16 14" className="stroke-indigo-600" strokeWidth="2.8" />
      <path d="M12 20v20h24V20" className={`fill-indigo-100 ${OUTLINE}`} />
      <rect x="20" y="28" width="8" height="12" rx="1.5" className="fill-amber-400 stroke-amber-700" />
    </Svg>
  );
}

/** Currículo e LinkedIn: a folha do currículo com a foto e as linhas. */
function ResumeIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M11 5h19l8 8v30H11z" className={`fill-white ${OUTLINE}`} />
      <path d="M30 5v8h8" className={`fill-slate-100 ${OUTLINE}`} />
      <circle cx="19" cy="17" r="4" className="fill-sky-400 stroke-sky-700" />
      <path d="M16 28h16M16 33h16M16 38h10" className="stroke-slate-400" strokeWidth="2.2" />
    </Svg>
  );
}

/** Entrevista de RH: duas falas, a do recrutador e a sua. */
function HrIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M5 9h24v15H15l-6 5v-5H5z" className={`fill-violet-200 ${OUTLINE}`} />
      <path d="M19 22h24v15h-4v5l-6-5H19z" className={`fill-emerald-200 ${OUTLINE}`} />
      <path d="M10 16h14M24 29h14" className="stroke-slate-500" strokeWidth="2.2" />
    </Svg>
  );
}

/** Diagnóstico: o medidor que mostra onde você está. */
function DiagnosisIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M6 34a18 18 0 0 1 36 0z" className={`fill-white ${OUTLINE}`} />
      <path d="M10 34a14 14 0 0 1 8-12.7" className="stroke-rose-400" strokeWidth="4" />
      <path d="M18 21.3a14 14 0 0 1 12 0" className="stroke-amber-400" strokeWidth="4" />
      <path d="M30 21.3A14 14 0 0 1 38 34" className="stroke-emerald-500" strokeWidth="4" />
      <path d="M24 34l7-10" className="stroke-slate-700" strokeWidth="2.8" />
      <circle cx="24" cy="34" r="3" className="fill-slate-700 stroke-slate-700" />
    </Svg>
  );
}

/** Código por padrões: a janela do editor com as chaves. */
function CodeIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <rect x="5" y="8" width="38" height="32" rx="5" className={`fill-slate-800 ${OUTLINE}`} />
      <path d="M5 15h38" className="stroke-slate-500" />
      <circle cx="10" cy="11.5" r="1.3" className="fill-rose-400 stroke-rose-400" />
      <circle cx="14.5" cy="11.5" r="1.3" className="fill-amber-400 stroke-amber-400" />
      <path d="M17 22l-5 6 5 6M31 22l5 6-5 6" className="stroke-sky-400" strokeWidth="2.6" />
      <path d="M26 20l-4 16" className="stroke-emerald-400" strokeWidth="2.6" />
    </Svg>
  );
}

/** Histórias e comportamental: o livro aberto das suas histórias. */
function StoriesIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2z" className={`fill-amber-100 ${OUTLINE}`} />
      <path d="M24 12c5-4 12-4 18-2v28c-6-2-13-2-18 2z" className={`fill-pink-100 ${OUTLINE}`} />
      <path d="M24 12v28" className={OUTLINE} />
      <path d="M11 18h8M11 23h8M29 18h8M29 23h8" className="stroke-slate-400" strokeWidth="2" />
      <path d="M33 28l1.5 3 3.5.5-2.5 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.5-2.5-2.5 3.5-.5z" className="fill-amber-400 stroke-amber-700" strokeWidth="1.2" />
    </Svg>
  );
}

/** System design: três caixas ligadas, como num diagrama de arquitetura. */
function DesignIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M24 15v8M13 31v-4h22v4" className="stroke-slate-500" strokeWidth="2.2" />
      <rect x="15" y="5" width="18" height="10" rx="2.5" className={`fill-sky-300 ${OUTLINE}`} />
      <rect x="5" y="31" width="16" height="11" rx="2.5" className={`fill-violet-300 ${OUTLINE}`} />
      <path d="M27 33c0-2 16-2 16 0v7c0 2-16 2-16 0z" className={`fill-emerald-300 ${OUTLINE}`} />
      <path d="M27 33c0 2 16 2 16 0" className={OUTLINE} />
    </Svg>
  );
}

/** Mock final com IA às claras: o microfone da entrevista com a faísca da IA. */
function MockIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <rect x="15" y="6" width="12" height="22" rx="6" className={`fill-rose-300 ${OUTLINE}`} />
      <path d="M10 22a11 11 0 0 0 22 0M21 33v7M14 41h14" className={OUTLINE} strokeWidth="2.2" />
      <path d="M38 8l1.8 4.2L44 14l-4.2 1.8L38 20l-1.8-4.2L32 14l4.2-1.8z" className="fill-amber-300 stroke-amber-600" strokeWidth="1.4" />
    </Svg>
  );
}

/** Candidatura e próximos 30 dias: o avião de papel da candidatura e o calendário. */
function ApplyIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <rect x="22" y="24" width="20" height="18" rx="3" className={`fill-white ${OUTLINE}`} />
      <path d="M22 30h20" className={OUTLINE} />
      <path d="M27 21v5M37 21v5" className={OUTLINE} strokeWidth="2.2" />
      <path d="M28 35h8" className="stroke-rose-500" strokeWidth="2.6" />
      <path d="M4 18L30 6l-8 22-5-8z" className={`fill-sky-300 ${OUTLINE}`} />
      <path d="M17 20l13-14" className={OUTLINE} />
    </Svg>
  );
}

/** The stop "Início" is -2 (it is not a stage); -1 is the résumé, 0 the HR interview, 1 to 6 the meetings. */
const ICONS: Record<number, (p: { className?: string }) => ReactNode> = {
  [-2]: StartIcon,
  [-1]: ResumeIcon,
  0: HrIcon,
  1: DiagnosisIcon,
  2: CodeIcon,
  3: StoriesIcon,
  4: DesignIcon,
  5: MockIcon,
  6: ApplyIcon,
};

/**
 * A stop of the trail in the round white frame of the roadpath study list: its icon, or ✓ in green once done. The
 * frame is indigo for the stop that is open on the screen.
 */
export function StageBadge({ number, done = false, here = false }: { number: number; done?: boolean; here?: boolean }) {
  const Icon = ICONS[number] ?? StartIcon;
  const ring = done ? 'border-emerald-500' : here ? 'border-indigo-500' : 'border-slate-300';
  return (
    <span aria-hidden="true" className={`z-[1] flex size-11 shrink-0 items-center justify-center rounded-full border-2 bg-white ${ring}`}>
      {done ? <span className="text-lg text-emerald-600">✓</span> : <Icon className="size-6" />}
    </span>
  );
}
