export default function Campus() {
  return <svg className="campus" viewBox="0 0 560 245" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#8985ff" stopOpacity=".46"/><stop offset="1" stopColor="#6576ff" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="roof"><stop stopColor="#4356df"/><stop offset="1" stopColor="#9789ff"/></linearGradient>
    </defs>
    <circle cx="280" cy="148" r="123" fill="url(#sky)" stroke="none"/>
    <path d="M18 220H542M60 229H187M379 229H510M222 237H338"/>
    {[0,1].map(side=><g key={side} transform={side ? 'translate(560 0) scale(-1 1)' : ''}>
      <path d="M28 104h95c-1-9-8-13-17-12-3-22-37-25-43-2-12-4-20 2-21 8h-8zM84 114h54" opacity=".55"/>
      <path d="M99 220V137H226V220M90 137l21-28h111v28z" fill="var(--wall)"/>
      <path d="M90 137l21-28h111v28z" fill="url(#roof)" fillOpacity=".65"/>
      <path d="M99 179h106M92 142h111"/>
      {[116,145,174].map(x=><g key={x}>{[151,189].map(y=><g key={y} transform={`translate(${x} ${y})`}>
        <rect width="15" height="21" rx="1" fill="#84cbff" fillOpacity=".32"/>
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
    <g className="plane"><path d="M351 88Q407 102 423 63C438 25 386 49 411 66Q430 79 474 45" strokeDasharray="4 6"/>
    <path d="M461 35l61-17-28 50-9-20z" fill="url(#roof)"/><path d="M485 48l37-30"/></g>
    <path d="M150 34v16m-8-8h16M367 26v10m-5-5h10M517 110v14m-7-7h14M185 80v8m-4-4h8"/>
  </svg>;
}
