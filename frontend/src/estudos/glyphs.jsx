// Ícones SVG dos controles dos estudos. Substituem ▶ e ◀, que no Windows e no celular aparecem como emoji.

function Svg({ className = 'size-3', children }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className={`inline-block shrink-0 ${className}`} fill="currentColor">
      {children}
    </svg>
  )
}

export function PlayIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 2.5v11l9-5.5z" />
    </Svg>
  )
}

export function BackIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 2.5v11L3 8z" />
    </Svg>
  )
}
