/** Static markup for the page-transition curtain, progress bar and opening intro (shown only via CSS). */
export function RouteCurtain() {
  return (
    <>
      <div aria-hidden="true" className="route-progress" />
      <div aria-hidden="true" className="route-curtain">
        <div className="route-curtain__layer route-curtain__layer--a" />
        <div className="route-curtain__layer route-curtain__layer--b">
          <svg viewBox="0 0 80 48" className="route-curtain__mark h-14 w-24">
            <circle className="c-a" cx="31" cy="24" r="14" fill="none" stroke="#fff" strokeWidth="4" />
            <circle className="c-b" cx="49" cy="24" r="14" fill="none" stroke="#e6d8ff" strokeWidth="4" />
          </svg>
        </div>
      </div>
    </>
  );
}

export function SiteIntro({ name }: { name: string }) {
  return (
    <div aria-hidden="true" className="site-intro">
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="0 0 120 64" className="site-intro__rings h-20 w-36">
          <g className="ring-wrap-a">
            <circle className="site-intro__ring" cx="48" cy="32" r="20" fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" />
          </g>
          <g className="ring-wrap-b">
            <circle className="site-intro__ring site-intro__ring--b" cx="72" cy="32" r="20" fill="none" stroke="var(--ring)" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
        <span className="site-intro__word text-3xl font-black text-text">{name}</span>
      </div>
    </div>
  );
}
