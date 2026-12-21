export default function Campus() {
  return <svg className="campus" viewBox="0 0 560 245" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>
      <linearGradient id="hills" x2="0" y2="1">
        <stop stopColor="#ef977e" stopOpacity=".53"/><stop offset="1" stopColor="#b45576" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id="moonlight">
        <stop stopColor="#ffd5a3" stopOpacity=".55"/><stop offset="1" stopColor="#ffb779" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#ffbd71" stopOpacity=".46"/><stop offset="1" stopColor="#ef6597" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="roof"><stop stopColor="#a43c54"/><stop offset="1" stopColor="#fc9062"/></linearGradient>
    </defs>
    <g className="sl-distance" stroke="none">
      <circle cx="280" cy="148" r="123" fill="url(#sky)"/>
      <circle cx="95" cy="44" r="44" fill="url(#moonlight)"/>
      <path className="sl-moon" d="M101 26a19 19 0 1 0 13 26A20 20 0 0 1 101 26" fill="#fff2cf"/>
      <circle className="sl-sun" cx="95" cy="44" r="18" fill="#ffbd53"/>
      <path fill="url(#hills)" d="M6 188 75 126 96 135 174 68 270 153 365 81 409 120 442 91 553 185V220H6Z"/>
      <path fill="url(#hills)" d="M1 179 47 149 98 176 171 110 290 199 410 153 471 108 557 176V221H1Z"/>
      <path fill="#ffd7b3" opacity=".6" d="m140 97 34-29 29 26-23-10-4 9-8-10zM420 110l22-19 27 23-26-12-6 6-3-5z"/>
    </g>
    <g className="sl-campus">
    <path d="M18 220H542M60 229H187M379 229H510M222 237H338"/>
    {[0,1].map(side=><g key={side} transform={side ? 'translate(560 0) scale(-1 1)' : ''}>
      <path d="M28 104h95c-1-9-8-13-17-12-3-22-37-25-43-2-12-4-20 2-21 8h-8zM84 114h54" opacity=".55"/>
      <path d="M99 220V137H226V220M90 137l21-28h111v28z" fill="var(--wall)"/>
      <path d="M90 137l21-28h111v28z" fill="url(#roof)" fillOpacity=".65"/>
      <path d="M99 179h106M92 142h111"/>
      {[116,145,174].map(x=><g key={x}>{[151,189].map(y=><g key={y} transform={`translate(${x} ${y})`}>
        <rect className={(x+y+side)%3 === 1 ? 'sl-lit' : ''} width="15" height="21" rx="1" fill="#daa0b2" fillOpacity=".32"/>
        <path d="M7.5 0v21M0 8h15"/>
      </g>)}</g>)}
      {[51,84].map((x,i)=><g key={x} transform={`translate(${x} 220) scale(${i ? 1.08 : .78})`}>
        <path d="M0-12C-32-12-12-79 0-79S32-12 0-12Z" fill="var(--wall)"/>
        <path d="M0-12C-32-12-12-79 0-79S32-12 0-12Z" fill="url(#sky)"/>
        <path d="M0 0v-53m0 22-8-9m8 1 7-8"/>
      </g>)}
    </g>)}
    <path d="M280 68V15m0 2c14-9 23 10 40 2v21c-17 8-26-11-40-2" fill="url(#roof)"/>
    <path d="M205 220V115l75-51 75 51v105Z" fill="var(--wall)"/>
    <path d="M190 117l90-62 90 62-6 9-84-57-84 57Z" fill="url(#roof)"/>
    <circle cx="280" cy="106" r="18" fill="url(#sky)"/><path d="M280 94v12l9 4M202 134h156M202 140h156M219 148v62m10-62v62m102-62v62m10-62v62"/>
    <path d="M250 210v-30a30 30 0 0160 0v30z" fill="url(#sky)"/>
    <path d="M250 180h60m-30-30v60m-14-28v28m28-28v28M237 220v-5h5v-5h76v5h5v5m-81-5h76"/>
    </g>
    <g className="plane"><path d="M351 88Q407 102 423 63C438 25 386 49 411 66Q430 79 474 45" strokeDasharray="4 6"/>
    <path d="M461 35l61-17-28 50-9-20z" fill="url(#roof)"/><path d="M485 48l37-30"/></g>
    <path d="M150 34v16m-8-8h16M367 26v10m-5-5h10M517 110v14m-7-7h14M185 80v8m-4-4h8"/>
  </svg>;
}
