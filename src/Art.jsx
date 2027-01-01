// One flat geometric picture per course: ink, white and the course's own colors.
// Parts with a class move a little on their own and more on hover (index.css).
const INK = '#17131f'

const PICTURES = {
  // A cloud resting on a stack of servers.
  saa: (
    <>
      <circle cx="292" cy="150" r="138" fill="var(--course-lift)" />
      {[0, 1, 2].map((n) => (
        <g key={n} className="art-server" style={{ '--n': n }}>
          <rect x="112" y={218 + n * 58} width="270" height="48" rx="24" fill={INK} />
          <circle className="art-light" cx="142" cy={242 + n * 58} r="9" fill="var(--course)" />
          <circle cx="168" cy={242 + n * 58} r="9" fill="#fff" />
          <rect x="268" y={237 + n * 58} width="84" height="10" rx="5" fill="var(--course-lift)" />
        </g>
      ))}
      <g className="art-float" fill="#fff">
        <circle cx="182" cy="148" r="56" />
        <circle cx="256" cy="112" r="78" />
        <circle cx="332" cy="150" r="52" />
        <rect x="128" y="142" width="256" height="62" rx="31" />
      </g>
    </>
  ),
  // Braces around a blinking cursor.
  claude: (
    <>
      <circle cx="250" cy="200" r="150" fill="var(--course-lift)" />
      <g fill="none" stroke={INK} strokeWidth="40" strokeLinecap="round" strokeLinejoin="round">
        <path
          className="art-left"
          d="M176 76c-44 0-56 20-56 58v20c0 30-12 46-40 46 28 0 40 16 40 46v20c0 38 12 58 56 58"
        />
        <path
          className="art-right"
          d="M324 76c44 0 56 20 56 58v20c0 30 12 46 40 46-28 0-40 16-40 46v20c0 38-12 58-56 58"
        />
      </g>
      <rect className="art-cursor" x="230" y="136" width="40" height="128" rx="12" fill="#fff" />
    </>
  ),
  // Arches inside arches, with the sun behind them.
  ccar: (
    <>
      <circle className="art-float" cx="352" cy="108" r="66" fill="#fff" />
      {[
        [170, INK],
        [126, 'var(--course-lift)'],
        [84, INK],
        [42, '#fff'],
      ].map(([r, fill], n) => (
        <path
          key={r}
          className="art-arch"
          style={{ '--n': n }}
          d={`M${230 - r} 400V230a${r} ${r} 0 0 1 ${r * 2} 0V400Z`}
          fill={fill}
        />
      ))}
    </>
  ),
  // Building blocks, the last one still landing.
  ccarf: (
    <>
      <rect x="70" y="276" width="124" height="124" rx="14" fill={INK} />
      <rect x="204" y="276" width="196" height="124" rx="14" fill="#fff" />
      <path d="M242 400a60 60 0 0 1 120 0Z" fill="var(--course)" />
      <path d="M132 142l72 124H60Z" fill="var(--course-lift)" stroke="var(--course-lift)" strokeWidth="14" strokeLinejoin="round" />
      <rect x="226" y="150" width="116" height="116" rx="58" fill={INK} />
      <rect className="art-drop" x="246" y="26" width="104" height="104" rx="14" fill="#fff" />
    </>
  ),
  // A speech bubble in front of a slowly turning sun.
  ccao: (
    <>
      <g className="art-spin" fill="var(--course-lift)">
        {Array.from({ length: 12 }, (_, n) => (
          <rect key={n} x="232" y="4" width="36" height="120" rx="18" transform={`rotate(${n * 30} 250 200)`} />
        ))}
        <circle cx="250" cy="200" r="120" />
      </g>
      <g className="art-float">
        <path d="M150 112h200a44 44 0 0 1 44 44v84a44 44 0 0 1-44 44H226l-62 58v-58h-14a44 44 0 0 1-44-44v-84a44 44 0 0 1 44-44Z" fill={INK} />
        <circle className="art-dot" style={{ '--n': 0 }} cx="186" cy="198" r="18" fill="#fff" />
        <circle className="art-dot" style={{ '--n': 1 }} cx="250" cy="198" r="18" fill="var(--course)" />
        <circle className="art-dot" style={{ '--n': 2 }} cx="314" cy="198" r="18" fill="#fff" />
      </g>
    </>
  ),
}

export default function Art({ course }) {
  return (
    <svg className="art" viewBox="40 0 400 400" aria-hidden="true">
      {PICTURES[course]}
    </svg>
  )
}
