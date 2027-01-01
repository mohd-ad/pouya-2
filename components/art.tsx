export function Slate({ calendar = false }: { calendar?: boolean }) {
  return (
    <svg className="slate" viewBox="0 0 310 204" aria-hidden="true">
      <defs>
        <linearGradient id="face" x2=".35" y2="1">
          <stop stopColor="#d5ffff" />
          <stop offset=".44" stopColor="#72ebe0" />
          <stop offset="1" stopColor="#28bbbe" />
        </linearGradient>
        <linearGradient id="black" x2="1" y2="1">
          <stop stopColor="#195164" />
          <stop offset="1" stopColor="#032c39" />
        </linearGradient>
        <radialGradient id="floor">
          <stop stopOpacity=".4" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <path
          id="star"
          d="M0 -12 Q2 -2 10 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12"
        />
      </defs>
      <g fill="none" stroke="currentColor" opacity=".19">
        <circle cx="158" cy="106" r="95" strokeDasharray="2 7" />
        <ellipse
          cx="153"
          cy="105"
          rx="136"
          ry="51"
          transform="rotate(-23 153 105)"
        />
      </g>
      <ellipse fill="url(#floor)" cx="154" cy="185" rx="108" ry="13" />
      <g transform="rotate(-9 160 110)">
        <rect x="88" y="81" rx="18" width="137" height="96" fill="#128586" />
        <rect
          x="88"
          y="75"
          rx="17"
          width="137"
          height="95"
          fill="url(#face)"
          stroke="#b3ffff"
          strokeWidth="1.2"
        />
        <rect x="88" y="73" rx="7" width="137" height="22" fill="url(#black)" />
        {calendar ? (
          <g>
            {[107, 128, 149, 170, 191].flatMap((x) =>
              [105, 125, 145].map((y) => (
                <rect
                  key={x + "-" + y}
                  x={x}
                  y={y}
                  width="12"
                  height="11"
                  rx="3"
                  fill="#032c39"
                  opacity={x === 149 && y === 125 ? 1 : 0.35}
                />
              )),
            )}
            {[115, 194].map((x) => (
              <rect
                key={x}
                x={x}
                y="61"
                height="23"
                width="9"
                rx="4"
                fill="url(#face)"
              />
            ))}
          </g>
        ) : (
          <>
            <g transform="rotate(-15 90 76)">
              <rect
                x="88"
                y="50"
                width="137"
                height="24"
                rx="7"
                fill="#128586"
              />
              <rect
                x="88"
                y="47"
                width="137"
                height="23"
                rx="7"
                fill="url(#face)"
              />
              {[115, 149, 183].map((x) => (
                <path
                  key={x}
                  d={`M${x} 47h17l-13 23h-17Z`}
                  fill="url(#black)"
                />
              ))}
            </g>
            {[110, 144, 178].map((x) => (
              <path key={x} d={`M${x} 73h17l13 22h-17Z`} fill="url(#face)" />
            ))}
            <circle cx="97" cy="74" r="13" fill="#032c39" />
            <circle cx="97" cy="72" r="11" fill="#206173" />
            <circle cx="97" cy="72" r="4" fill="#f4ffff" />
            <path
              d="M140 116 Q140 107 148 111 L181 129 Q188 133 181 138 L148 155 Q140 159 140 151Z"
              fill="#cdfefe"
            />
            <path
              d="M140 114 Q140 105 148 109 L181 127 Q188 131 181 136 L148 153 Q140 157 140 149Z"
              fill="url(#black)"
            />
          </>
        )}
      </g>
      <use href="#star" x="48" y="93" fill="#b3f4fb" />
      <use href="#star" x="252" y="43" fill="#67e1d8" />
      <use href="#star" x="267" y="136" fill="#ffab79" />
      <circle cx="60" cy="148" r="4" fill="#67e1d8" />
      <circle cx="102" cy="26" r="3" fill="#ffa365" />
    </svg>
  );
}
