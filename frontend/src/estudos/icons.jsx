// Ícones dos dispositivos que aparecem nas figuras dos resumos, desenhados à mão
// em SVG para acompanhar o modo escuro.

const OUTLINE = 'stroke-slate-700'

function Svg({ className, children, viewBox = '0 0 48 48' }) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function Pc({ className }) {
  return (
    <Svg className={className}>
      <rect x="6" y="8" width="36" height="24" rx="2" className={`fill-sky-400 ${OUTLINE}`} />
      <rect x="10" y="12" width="28" height="16" className="fill-sky-200" />
      <path d="M20 32v6M28 32v6M14 40h20" className={OUTLINE} />
    </Svg>
  )
}

export function Laptop({ className }) {
  return (
    <Svg className={className}>
      <rect x="10" y="10" width="28" height="20" rx="2" className={`fill-sky-400 ${OUTLINE}`} />
      <rect x="13" y="13" width="22" height="14" className="fill-sky-200" />
      <path d="M4 34h40l-3 5H7z" className={`fill-slate-300 ${OUTLINE}`} />
    </Svg>
  )
}

export function Phone({ className }) {
  return (
    <Svg className={className}>
      <rect x="15" y="6" width="18" height="36" rx="3" className={`fill-slate-700 ${OUTLINE}`} />
      <rect x="18" y="10" width="12" height="25" className="fill-sky-300" />
      <circle cx="24" cy="38.5" r="1.3" className="fill-slate-300" />
    </Svg>
  )
}

export function Server({ className }) {
  return (
    <Svg className={className}>
      {[6, 19, 32].map((y) => (
        <g key={y}>
          <rect x="10" y={y} width="28" height="11" rx="1.5" className={`fill-slate-600 ${OUTLINE}`} />
          <circle cx="28" cy={y + 5.5} r="1.6" className="fill-emerald-400" />
          <circle cx="33" cy={y + 5.5} r="1.6" className="fill-emerald-400" />
        </g>
      ))}
    </Svg>
  )
}

// Roteador no estilo dos diagramas de rede: um disco com quatro setas.
export function Router({ className }) {
  return (
    <Svg className={className}>
      <path d="M6 22v6c0 4 8 8 18 8s18-4 18-8v-6" className={`fill-sky-600 ${OUTLINE}`} />
      <ellipse cx="24" cy="22" rx="18" ry="8" className={`fill-sky-400 ${OUTLINE}`} />
      <path
        d="M17 19l5 2M17 19l1.5 2.5M31 25l-5-2M31 25l-1.5-2.5M31 19l-5 2M31 19l-3 .2M17 25l5-2M17 25l3-.2"
        className="stroke-white"
      />
    </Svg>
  )
}

// Roteador doméstico, com antenas e luzes.
export function HomeRouter({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 26V8M36 26V8" className={OUTLINE} />
      <rect x="6" y="26" width="36" height="12" rx="2" className={`fill-slate-500 ${OUTLINE}`} />
      {[12, 17, 22, 27].map((x) => (
        <circle key={x} cx={x} cy="32" r="1.4" className="fill-emerald-300" />
      ))}
    </Svg>
  )
}

export function Switch({ className }) {
  return (
    <Svg className={className} viewBox="0 0 64 32">
      <path d="M6 10l6-5h46l-6 5z" className={`fill-slate-400 ${OUTLINE}`} />
      <rect x="6" y="10" width="46" height="14" rx="1" className={`fill-slate-600 ${OUTLINE}`} />
      <path d="M52 10l6-5v14l-6 5z" className={`fill-slate-700 ${OUTLINE}`} />
      {[10, 18, 26, 34, 42].map((x) => (
        <rect
          key={x}
          x={x}
          y="14"
          width="5"
          height="5"
          rx="0.5"
          className="fill-slate-900 stroke-sky-300"
          strokeWidth="1"
        />
      ))}
    </Svg>
  )
}

export function Firewall({ className, flame = false }) {
  return (
    <Svg className={className}>
      <rect x="6" y="10" width="36" height="30" className="fill-red-500 stroke-red-900" />
      <path
        d="M6 17.5h36M6 25h36M6 32.5h36M15 10v7.5M27 10v7.5M39 10v7.5M9 17.5V25M21 17.5V25M33 17.5V25M15 25v7.5M27 25v7.5M39 25v7.5M9 32.5V40M21 32.5V40M33 32.5V40"
        className="stroke-red-200"
        strokeWidth="1.2"
      />
      {flame && (
        <path
          d="M34 42c-6 0-8-5-6-9 1 2 3 2 3 0 0-3 3-5 3-8 3 3 6 7 6 11 0 4-3 6-6 6z"
          className="fill-amber-400 stroke-orange-600"
        />
      )}
    </Svg>
  )
}

export function Cloud({ className, label }) {
  return (
    <Svg className={className} viewBox="0 0 64 40">
      <path
        d="M16 34c-6 0-10-4-10-9s4-8 9-8c1-6 6-10 12-10 5 0 9 3 11 7 1-1 3-1 4-1 5 0 9 4 9 9 4 1 7 4 7 7 0 3-3 5-6 5z"
        className="fill-sky-50 stroke-sky-500"
      />
      {label && (
        <text x="33" y="27" textAnchor="middle" className="fill-slate-700 text-[8px] font-medium">
          {label}
        </text>
      )}
    </Svg>
  )
}

export function Modem({ className }) {
  return (
    <Svg className={className} viewBox="0 0 48 32">
      <path d="M6 14l4-4h32l-4 4z" className={`fill-slate-500 ${OUTLINE}`} />
      <rect x="6" y="14" width="32" height="10" rx="1" className={`fill-slate-700 ${OUTLINE}`} />
      <path d="M38 14l4-4v10l-4 4z" className={`fill-slate-800 ${OUTLINE}`} />
      {[11, 15, 19, 23].map((x) => (
        <circle key={x} cx={x} cy="19" r="1.3" className="fill-emerald-400" />
      ))}
    </Svg>
  )
}

export function Wifi({ className }) {
  return (
    <Svg className={className} viewBox="0 0 24 18">
      <path
        d="M3 7a13 13 0 0 1 18 0M6.5 10.5a8 8 0 0 1 11 0M10 14a3 3 0 0 1 4 0"
        className="stroke-sky-500"
        strokeWidth="2"
      />
      <circle cx="12" cy="16" r="1" className="fill-sky-500" />
    </Svg>
  )
}

export function Nic({ className }) {
  return (
    <Svg className={className} viewBox="0 0 80 48">
      <path d="M8 4v40M8 4h6v40" className={`fill-slate-300 ${OUTLINE}`} />
      <rect x="14" y="8" width="58" height="28" rx="2" className="fill-emerald-600 stroke-emerald-900" />
      <rect x="16" y="14" width="10" height="10" className="fill-slate-300 stroke-slate-600" />
      <rect x="40" y="12" width="12" height="12" className="fill-slate-800" />
      <rect x="56" y="14" width="8" height="6" className="fill-slate-800" />
      <path d="M28 36v6h40v-6" className="fill-amber-400 stroke-amber-700" />
      <path
        d="M32 36v6M36 36v6M40 36v6M44 36v6M48 36v6M52 36v6M56 36v6M60 36v6M64 36v6"
        className="stroke-amber-700"
        strokeWidth="0.8"
      />
    </Svg>
  )
}

export function Globe({ className }) {
  return (
    <Svg className={className}>
      <circle cx="24" cy="24" r="18" className="fill-sky-400 stroke-sky-800" />
      <path
        d="M14 13c4 1 6 4 5 7s-5 3-5 7 4 4 3 8M30 9c-2 3 0 5 3 6s5 4 3 7-5 1-6 5 2 7 0 9"
        className="fill-emerald-400 stroke-emerald-700"
      />
    </Svg>
  )
}

export function Building({ className }) {
  return (
    <Svg className={className}>
      <rect x="8" y="18" width="10" height="24" className={`fill-slate-500 ${OUTLINE}`} />
      <rect x="18" y="8" width="22" height="34" className={`fill-sky-700 ${OUTLINE}`} />
      {[13, 20, 27, 34].map((y) => (
        <g key={y} className="fill-sky-200">
          <rect x="22" y={y} width="4" height="4" />
          <rect x="32" y={y} width="4" height="4" />
        </g>
      ))}
    </Svg>
  )
}

export function Lock({ className }) {
  return (
    <Svg className={className}>
      <path d="M16 22v-6a8 8 0 0 1 16 0v6" className={OUTLINE} strokeWidth="3" />
      <rect
        x="11"
        y="22"
        width="26"
        height="20"
        rx="3"
        className="fill-slate-700 stroke-slate-900"
      />
      <circle cx="24" cy="31" r="2.5" className="fill-sky-400" />
    </Svg>
  )
}

export function Clock({ className }) {
  return (
    <Svg className={className}>
      <circle
        cx="24"
        cy="24"
        r="16"
        className="fill-white stroke-sky-700"
        strokeWidth="3"
      />
      <path d="M24 14v10l7 4" className="stroke-sky-700" strokeWidth="3" />
    </Svg>
  )
}

export function Document({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 6h18l8 8v28H12z" className={`fill-white ${OUTLINE}`} />
      <path d="M17 18h14M17 24h14M17 30h8" className={OUTLINE} />
      <circle cx="34" cy="36" r="7" className="fill-sky-500" />
      <path d="M31 36l2 2 4-4" className="stroke-white" strokeWidth="2" />
    </Svg>
  )
}

export function Database({ className }) {
  return (
    <Svg className={className}>
      <path d="M10 12v24c0 3 6 6 14 6s14-3 14-6V12" className={`fill-violet-400 ${OUTLINE}`} />
      <path d="M10 20c0 3 6 6 14 6s14-3 14-6M10 28c0 3 6 6 14 6s14-3 14-6" className={OUTLINE} />
      <ellipse cx="24" cy="12" rx="14" ry="6" className={`fill-violet-200 ${OUTLINE}`} />
    </Svg>
  )
}

// Balde de armazenamento de objetos (S3, Blob Storage…).
export function Bucket({ className }) {
  return (
    <Svg className={className}>
      <path d="M8 12l5 28c0 2 5 4 11 4s11-2 11-4l5-28" className={`fill-orange-400 ${OUTLINE}`} />
      <ellipse cx="24" cy="12" rx="16" ry="5" className={`fill-orange-200 ${OUTLINE}`} />
    </Svg>
  )
}

export function FunctionIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="6" y="6" width="36" height="36" rx="8" className={`fill-amber-400 ${OUTLINE}`} />
      <path d="M17 13h4l10 22M24 22l-7 13" className="stroke-slate-900" strokeWidth="3" />
    </Svg>
  )
}

export function User({ className }) {
  return (
    <Svg className={className}>
      <circle cx="24" cy="15" r="8" className={`fill-sky-300 ${OUTLINE}`} />
      <path d="M8 42c0-9 7-15 16-15s16 6 16 15z" className={`fill-sky-500 ${OUTLINE}`} />
    </Svg>
  )
}

export function Shield({ className }) {
  return (
    <Svg className={className}>
      <path d="M24 5l16 6v12c0 10-7 17-16 20C15 40 8 33 8 23V11z" className="fill-emerald-500 stroke-emerald-800" />
      <path d="M17 24l5 5 9-10" className="stroke-white" strokeWidth="3" />
    </Svg>
  )
}

export function Key({ className }) {
  return (
    <Svg className={className}>
      <circle cx="16" cy="24" r="9" className="fill-amber-400 stroke-amber-700" />
      <circle cx="14" cy="24" r="3" className="fill-white" />
      <path d="M25 24h17M36 24v6M41 24v5" className="stroke-amber-700" strokeWidth="3" />
    </Svg>
  )
}

// O pinguim do Linux.
export function Tux({ className }) {
  return (
    <Svg className={className}>
      <ellipse cx="24" cy="27" rx="13" ry="16" className="fill-slate-900 stroke-slate-900" />
      <ellipse cx="24" cy="31" rx="8.5" ry="11" className="fill-white" />
      <circle cx="20" cy="15" r="2.6" className="fill-white" />
      <circle cx="28" cy="15" r="2.6" className="fill-white" />
      <circle cx="20.5" cy="15.5" r="1.2" className="fill-slate-900" />
      <circle cx="27.5" cy="15.5" r="1.2" className="fill-slate-900" />
      <path d="M19.5 20.5h9L24 24.5z" className="fill-amber-400 stroke-amber-600" strokeWidth="1" />
      <path
        d="M12 43c0-3 3-4 7-3l1 3zM36 43c0-3-3-4-7-3l-1 3z"
        className="fill-amber-400 stroke-amber-600"
        strokeWidth="1"
      />
    </Svg>
  )
}

export function TerminalIcon({ className }) {
  return (
    <Svg className={className}>
      <rect
        x="5"
        y="8"
        width="38"
        height="32"
        rx="3"
        className="fill-slate-900 stroke-slate-700"
      />
      <path d="M5 14h38" className="stroke-slate-600" />
      <path d="M11 22l5 4-5 4M19 31h9" className="stroke-emerald-400" strokeWidth="2.4" />
    </Svg>
  )
}

export function Folder({ className }) {
  return (
    <Svg className={className}>
      <path d="M5 12h14l4 4h20v24H5z" className="fill-amber-300 stroke-amber-600" />
      <path d="M5 20h38" className="stroke-amber-600" />
    </Svg>
  )
}

export function FileIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 5h17l9 9v29H12z" className={`fill-white ${OUTLINE}`} />
      <path d="M29 5v9h9M17 22h14M17 28h14M17 34h9" className={OUTLINE} />
    </Svg>
  )
}

export function Envelope({ className }) {
  return (
    <Svg className={className}>
      <rect x="5" y="11" width="38" height="26" rx="2" className={`fill-amber-100 ${OUTLINE}`} />
      <path d="M5 13l19 13 19-13" className={OUTLINE} />
    </Svg>
  )
}

// Logotipo genérico de janelas (quatro quadros), para o estudo de linha de comando do Windows.
export function WindowsIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M7 10.5l15-2v14H7z" className="fill-sky-500 stroke-sky-700" />
      <path d="M25 8l16-2.2V22.5H25z" className="fill-sky-500 stroke-sky-700" />
      <path d="M7 25.5h15v14l-15-2z" className="fill-sky-500 stroke-sky-700" />
      <path d="M25 25.5h16v16.7L25 40z" className="fill-sky-500 stroke-sky-700" />
    </Svg>
  )
}

// Janela azul com o prompt ">_", para o estudo de PowerShell.
export function PowerShellIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M10 8h33l-5 32H5z" className="fill-sky-700 stroke-sky-900" />
      <path d="M14 17l9 7-11 8M23 33h10" className="stroke-white" strokeWidth="3" />
    </Svg>
  )
}
