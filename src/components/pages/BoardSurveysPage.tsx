// src/components/pages/BoardSurveysPage.tsx
// /boardretain/board-surveys: the Board Surveys product page (handoff 2026-12, "V2 · BoardRetain page style").
// Built from rd-* classes + rd/atoms; the product mockups (email, phone, results, funnel, dashboard,
// dumbbell rows, rings, confidentiality cards) are `rd-bs-*` in redesign.css, responsive rules in mobile.css.
// Static: the phone, journey dot and bars animate in CSS; the scroll progress line + section pill are a
// small script in the route (src/pages/boardretain/board-surveys.astro) that reads every [data-bs-section].
// Every mockup uses a fictional company (Northstar) and sample numbers; the closing line says so. Keep it.
import type { ReactNode, CSSProperties } from 'react';
import { getEngine, siblingServices } from '~/lib/nav';
import { Breadcrumb, Eyebrow, H1, Label, SectionHead, Steps, CtaBar, Btn, TextLink, ChevronRightIcon, CheckIcon } from '~/components/rd/atoms';

export const BS_HREF = '/boardretain/board-surveys';
export const BS_CTA = { label: 'Book a walkthrough', href: '/contact?intent=surveys' };

/** Section ids + pill labels: rendered as id + data-bs-section on each section, read by the progress script. */
const BS_SECTIONS: Array<[id: string, label: string]> = [
  ['overview', 'Overview'],
  ['today', 'Today vs. new'],
  ['journey', 'How it travels'],
  ['tracking', 'Tracking'],
  ['results', 'Results'],
  ['offices', 'By office'],
  ['confidential', 'Confidential'],
  ['value', 'Value'],
  ['included', 'What’s included'],
  ['start', 'How it works'],
];

/* ── Small pieces ─────────────────────────────────────────────────────── */
function Ico({ children, size, stroke, style }: { children: ReactNode; size?: number; stroke?: number; style?: CSSProperties }) {
  const s: CSSProperties = { ...(size ? { width: size, height: size } : {}), ...(stroke ? { strokeWidth: stroke } : {}), ...style };
  return <svg className="rd-bs-ico" viewBox="0 0 24 24" aria-hidden="true" style={s}>{children}</svg>;
}
const Check = ({ size = 14, stroke = 2.5 }: { size?: number; stroke?: number }) => <Ico size={size} stroke={stroke}><path d="M20 6 9 17l-5-5" /></Ico>;
const Cross = () => <Ico size={14}><path d="M18 6 6 18M6 6l12 12" /></Ico>;
const Up = ({ size = 12 }: { size?: number }) => <Ico size={size} stroke={2.5}><path d="M12 19V5M5 12l7-7 7 7" /></Ico>;
const Down = () => <Ico size={12} stroke={2.5}><path d="M12 5v14M5 12l7 7 7-7" /></Ico>;
const Star = ({ size = 16, chart = false }: { size?: number; chart?: boolean }) => (
  <svg className={chart ? 'rd-bs-star rd-bs-star--chart' : 'rd-bs-star'} viewBox="0 0 24 24" aria-hidden="true" style={{ width: size, height: size }}><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
);
const Right = ({ size = 22, color }: { size?: number; color?: string }) => <Ico size={size} {...(color ? { style: { color } } : {})}><path d="M5 12h14M13 6l6 6-6 6" /></Ico>;
const Person = () => <Ico size={18}><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 12 0v1" /></Ico>;

type TagTone = 'pink' | 'yellow' | 'green' | 'lav' | 'solid';
const Tag = ({ tone, children }: { tone: TagTone; children: ReactNode }) => <span className={`rd-bs-tag rd-bs-tag--${tone}`}>{children}</span>;
const UpPill = ({ children, big = false }: { children: ReactNode; big?: boolean }) => <span className={`rd-bs-up${big ? ' rd-bs-up--13' : ''}`}>{children}</span>;
const Bar = ({ w, color, still = false }: { w: string; color?: string; still?: boolean }) => (
  <span className="rd-bs-mbar"><span style={{ width: w, ...(color ? { background: color } : {}), ...(still ? { animation: 'none' } : {}) }} /></span>
);
const w = (v: string): CSSProperties => ({ width: v });
const left = (v: string): CSSProperties => ({ left: v });

/* ── Journey stations ─────────────────────────────────────────────────── */
function EmailMock() {
  return (
    <div className="rd-bs-panel rd-bs-mail" role="img" aria-label="The survey invitation as it lands in a board member's inbox">
      <div className="rd-bs-mail-chrome">
        <span className="rd-bs-dotw" style={{ background: '#e57373' }} /><span className="rd-bs-dotw" style={{ background: '#f5d880' }} /><span className="rd-bs-dotw" style={{ background: '#aed7d0' }} />
        <span className="rd-bs-mail-tools">
          <Ico size={15}><path d="M9 17 4 12l5-5" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" /></Ico>
          <Ico size={15}><rect x="2" y="4" width="20" height="5" rx="1" /><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M10 13h4" /></Ico>
          <Ico size={15}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></Ico>
        </span>
      </div>
      <div className="rd-bs-mail-head">
        <div className="rd-bs-mail-subject">How are we doing? Your 2026 board survey</div>
        <div className="rd-bs-mail-from">
          <span className="rd-bs-av rd-bs-av--36">GM</span>
          <div className="rd-bs-mail-meta">
            <div className="rd-bs-mail-line"><b>Gina M. · Northstar</b><span>9:02 AM</span></div>
            <div className="rd-bs-mail-to">to Linda R., Harbor Isles board</div>
          </div>
        </div>
      </div>
      <div className="rd-bs-mail-body">
        <p>Hi Linda,</p>
        <p>Would you take 3 minutes to tell us how we're doing this year? Your answers are confidential.</p>
        <span className="rd-bs-mail-btn">Start the survey</span>
        <p className="rd-bs-mail-sig">Gina M.<br />Community Manager, Northstar</p>
      </div>
      <div className="rd-bs-mail-foot">
        <Ico size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Ico>Scheduled<Tag tone="yellow">Day 3 reminder</Tag><Tag tone="pink">Day 7 last call</Tag>
      </div>
    </div>
  );
}

function PhoneMock() {
  const saved = <div className="rd-bs-saved"><Check />Each answer saves as you go</div>;
  return (
    <div className="rd-bs-phone" role="img" aria-label="The board member's survey on a phone: one question per screen">
      <div className="rd-bs-scr">
        <div className="rd-bs-notch" aria-hidden="true" />
        <div className="rd-bs-q rd-bs-q1">
          <div className="rd-bs-qt">Back <span className="rd-bs-prog"><span style={w('14%')} /></span>2 of 14</div>
          <div className="rd-bs-qh">I'm confident Northstar acts in our community's best interest</div>
          <div className="rd-bs-opts">
            <div className="rd-bs-o"><em>5</em>Strongly agree</div><div className="rd-bs-o rd-bs-hit"><em>4</em>Agree</div><div className="rd-bs-o"><em>3</em>Neutral</div><div className="rd-bs-o"><em>2</em>Disagree</div><div className="rd-bs-o"><em>1</em>Strongly disagree</div>
          </div>
          {saved}
        </div>
        <div className="rd-bs-q rd-bs-q2">
          <div className="rd-bs-qt">Back <span className="rd-bs-prog"><span style={w('50%')} /></span>7 of 14</div>
          <div className="rd-bs-qh">How quickly we act on board requests</div>
          <div className="rd-bs-opts">
            <div className="rd-bs-o rd-bs-hit"><em>5</em>Excellent</div><div className="rd-bs-o"><em>4</em>Very good</div><div className="rd-bs-o"><em>3</em>Good</div><div className="rd-bs-o"><em>2</em>Fair</div><div className="rd-bs-o rd-bs-o--na">Doesn't apply</div>
          </div>
          {saved}
        </div>
        <div className="rd-bs-q rd-bs-q3">
          <div className="rd-bs-qt">Back <span className="rd-bs-prog"><span style={w('72%')} /></span>10 of 14</div>
          <div className="rd-bs-qh">How likely are you to recommend Northstar to another board?</div>
          <div className="rd-bs-nps"><span>5</span><span>6</span><span>7</span><span>8</span><span className="rd-bs-hit">9</span><span>10</span></div>
          {saved}
        </div>
      </div>
    </div>
  );
}

function ResultsMock() {
  return (
    <div className="rd-bs-panel rd-bs-res">
      <div className="rd-bs-res-score"><span>4.09</span><em>/ 5 from boards</em></div>
      <div style={{ marginTop: 8 }}><UpPill><Up />0.36 since 2025</UpPill></div>
      <div className="rd-bs-mrows">
        <div className="rd-bs-mrow">Mangrove Bay<Bar w="92%" />4.50</div>
        <div className="rd-bs-mrow">Coral Reef<Bar w="76%" />3.79</div>
        <div className="rd-bs-mrow rd-bs-watch">Palm Shores<Bar w="65%" color="var(--alloy-pink)" />3.26</div>
      </div>
      <div className="rd-bs-res-foot">Community to watch: Palm Shores<div>0.83 below your average</div></div>
    </div>
  );
}

const STATIONS: Array<{ num: string; title: string; sub: string; body: ReactNode }> = [
  { num: '01', title: 'Sent as their manager', sub: 'From your domain, replies go to them', body: <EmailMock /> },
  { num: '02', title: 'Answered on a phone', sub: 'One question per screen', body: <PhoneMock /> },
  { num: '03', title: 'Read by community', sub: 'Scores, changes and who needs a call', body: <ResultsMock /> },
];

/* ── Today vs. Board Surveys tiles ───────────────────────────────────── */
const BigPair = ({ from, fromLabel, to, toLabel, strike = false, extra }: { from: string; fromLabel: string; to: string; toLabel: string; strike?: boolean; extra?: ReactNode }) => (
  <div className="rd-bs-vig rd-bs-vig--row" aria-hidden="true">
    <div className="rd-bs-pair"><div className={`rd-bs-pair-from${strike ? ' is-struck' : ''}`}>{from}</div><div className="rd-bs-pair-cap">{fromLabel}</div></div>
    <Right color="var(--alloy-pink)" />
    <div className="rd-bs-pair"><div className="rd-bs-pair-to">{to}</div><div className="rd-bs-pair-cap is-pink">{toLabel}</div></div>
    {extra}
  </div>
);

const TILES: Array<{ was: string; title: string; body: string; vig: ReactNode }> = [
  {
    was: 'Today: links from a no-reply address',
    title: 'It comes from their own manager',
    body: 'Sent as each community’s manager, from your domain. Replies go straight to them.',
    vig: (
      <div className="rd-bs-vig" aria-hidden="true">
        <div className="rd-bs-row" style={{ opacity: 0.55 }}><span className="rd-bs-av rd-bs-av--muted">?</span>no-reply@surveytool.com<span className="rd-bs-push"><Tag tone="pink">Spam</Tag></span></div>
        <div className="rd-bs-row rd-bs-row--lift"><span className="rd-bs-av">GM</span><b>Gina M. at Northstar</b><span className="rd-bs-push"><Tag tone="green">Inbox</Tag></span></div>
      </div>
    ),
  },
  {
    was: 'Today: mail scanners fake the opens',
    title: 'Every number is something a person did',
    body: 'Opened means they tapped Start. Partway and finished come from saved answers.',
    vig: <BigPair from="100%" fromLabel="Email opens" to="70%" toLabel="Tapped Start" strike />,
  },
  {
    was: 'Today: chasing by spreadsheet',
    title: 'Reminders run themselves',
    body: 'Only people who haven’t finished get them. Managers get their own list and QR cards.',
    vig: (
      <div className="rd-bs-vig" aria-hidden="true">
        <div className="rd-bs-days">
          <div className="rd-bs-days-line" />
          {([['Day 0', 'Sent', 'var(--alloy-purple)'], ['Day 3', 'Reminder', 'var(--alloy-yellow)'], ['Day 7', 'Last call', 'var(--alloy-pink)']] as const).map(([d, l, c]) => (
            <div key={d} className="rd-bs-day"><span style={{ background: c }} /><b>{d}</b><small>{l}</small></div>
          ))}
        </div>
      </div>
    ),
  },
  {
    was: 'Today: a good average hides an unhappy board',
    title: 'Communities to watch',
    body: 'Any community well below the rest is flagged, with its weakest questions.',
    vig: (
      <div className="rd-bs-vig rd-bs-vig--tight" aria-hidden="true">
        <div className="rd-bs-wrow4">Mangrove Bay<span className="rd-bs-mbar rd-bs-mbar--9"><span style={{ width: '90%', animation: 'none' }} /></span></div>
        <div className="rd-bs-wrow4">Marina Vista<span className="rd-bs-mbar rd-bs-mbar--9"><span style={{ width: '82%', animation: 'none' }} /></span></div>
        <div className="rd-bs-wrow4">Coral Reef<span className="rd-bs-mbar rd-bs-mbar--9"><span style={{ width: '74%', animation: 'none' }} /></span></div>
        <div className="rd-bs-wrow4 rd-bs-watch">Palm Shores<span className="rd-bs-wrow4-end"><span className="rd-bs-mbar rd-bs-mbar--9" style={{ width: '52%' }}><span style={{ width: '100%', background: 'var(--alloy-pink)', animation: 'none' }} /></span><Tag tone="solid">Watch</Tag></span></div>
      </div>
    ),
  },
  {
    was: 'Today: boards soften answers or skip',
    title: 'Confidential, and it says so',
    body: 'Nothing shows under 3 answers, and comments never carry a name.',
    vig: (
      <div className="rd-bs-vig rd-bs-vig--center" aria-hidden="true">
        <div className="rd-bs-faces">
          <span className="rd-bs-av rd-bs-av--38"><Person /></span>
          <span className="rd-bs-av rd-bs-av--38" style={{ background: '#604a74' }}><Person /></span>
          <span className="rd-bs-av rd-bs-av--38" style={{ background: 'var(--alloy-pink)' }}><Person /></span>
        </div>
        <div className="rd-bs-lockline"><Ico size={15}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Ico>Results show at 3 answers or more</div>
      </div>
    ),
  },
  {
    was: 'Today: last year is a lost spreadsheet',
    title: 'Year over year, built in',
    body: 'Every question shows last year’s score and the change. Next year starts from this one.',
    vig: <BigPair from="3.73" fromLabel="2025" to="4.09" toLabel="2026" extra={<UpPill>+0.36</UpPill>} />,
  },
];

/* ── Results dashboard ───────────────────────────────────────────────── */
const DUMBBELLS: Array<{ label: string; from: number; to: number; score: string; change: string }> = [
  { label: 'Professionalism and courtesy', from: 53, to: 73.5, score: '4.47', change: '+0.41' },
  { label: 'Responsiveness of your manager', from: 55.5, to: 69.5, score: '4.39', change: '+0.28' },
  { label: 'Financial oversight', from: 42, to: 59, score: '4.18', change: '+0.34' },
  { label: 'Value for the fee', from: 18.5, to: 32, score: '3.64', change: '+0.27' },
];
const RATES: Array<[name: string, pct: number]> = [['Bayshore Commons', 0], ['Cypress Landing', 20], ['Harbor Isles', 40], ['Coral Reef Estates', 60], ['Marina Vista', 80]];

function Dashboard() {
  return (
    <div className="rd-bs-dash-wrap">
      <div className="rd-bs-frame">
        <div className="rd-bs-fbar"><span className="rd-bs-dotw" /><span className="rd-bs-dotw" /><span className="rd-bs-dotw" /><span style={{ marginLeft: 10 }}>Northstar · 2026 Board Survey · Results</span></div>
        <div className="rd-bs-dash">
          <div>
            <div className="rd-bs-dash-top">
              <div className="rd-bs-dash-score"><span>4.09</span><em>/ 5</em></div>
              <div className="rd-bs-dash-change"><UpPill big><Up size={13} />0.36</UpPill><div>up from 3.73 in 2025</div></div>
            </div>
            <div className="rd-bs-db">
              {DUMBBELLS.map((d, i) => (
                <div key={d.label}>
                  <span className="rd-bs-dl">{d.label}</span>
                  <span className={`rd-bs-dt${i === 0 ? ' rd-bs-dt--labelled' : ''}`}>
                    <i />
                    <s style={{ left: `${d.from}%`, width: `${d.to - d.from}%` }} />
                    <span className="rd-bs-d1" style={left(`${d.from}%`)} />
                    <span className="rd-bs-d2" style={left(`${d.to}%`)} />
                    {i === 0 ? <><span className="rd-bs-yl" style={left(`${d.from}%`)}>2025</span><span className="rd-bs-yl is-pink" style={left(`${d.to}%`)}>2026</span></> : null}
                  </span>
                  <span className="rd-bs-dv">{d.score} <UpPill>{d.change}</UpPill></span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="rd-bs-dash-head"><h3 className="rd-bs-h18">Communities by score</h3><Tag tone="pink">1 to watch</Tag></div>
            <div className="rd-bs-cs">
              <span className="rd-bs-avgl" aria-hidden="true"><span>Avg 4.09</span></span>
              <div><span>Mangrove Bay</span><span className="rd-bs-ct"><span style={{ width: '75%', background: 'var(--alloy-purple)' }} /></span><b>4.50</b></div>
              <div><span>Coral Reef</span><span className="rd-bs-ct"><span style={{ width: '39.5%', background: '#604a74' }} /></span><b>3.79</b></div>
              <div className="rd-bs-watch"><span>Palm Shores</span><span className="rd-bs-ct"><span style={{ width: '13%', background: 'var(--alloy-pink)' }} /></span><b>3.26</b></div>
            </div>
            <div className="rd-bs-callout"><b>Palm Shores is 0.83 below average.</b> Lowest: vendors and maintenance 2.7, acting on requests 2.7.</div>
            <h3 className="rd-bs-h18" style={{ marginTop: 26 }}>Who answered</h3>
            <div className="rd-bs-rate">
              {RATES.map(([name, pct]) => (
                <div key={name}>
                  <span className="rd-bs-ring" style={{ background: pct ? `conic-gradient(var(--alloy-purple) 0% ${pct}%, #ece8f1 ${pct}% 100%)` : '#ece8f1' }}>
                    <span className={pct ? undefined : 'is-zero'}>{pct}%</span>
                  </span>
                  {name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="rd-bs-toast">
        <span className="rd-bs-tic"><Ico size={16}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></Ico></span>
        <span><b>Barbara O. asked to hear back.</b> Her manager was notified.</span>
      </div>
    </div>
  );
}

/* ── By office · boards next to Google ───────────────────────────────── */
// Board score and Google rating share one 1 to 5 scale; the chart shows 3.0 to 5.0.
const gpos = (v: number) => `${(((v - 3) / 2) * 100).toFixed(1)}%`;

type GapRow = { name: string; boards: number; google: number; named?: boolean; watch?: boolean };
function GapChart({ rows, single = false }: { rows: GapRow[]; single?: boolean }) {
  return (
    <div className={`rd-bs-gx${single ? ' rd-bs-gx1' : ''}`}>
      {rows.map((r) => {
        const boardsAhead = r.boards > r.google;
        const diff = Math.abs(r.boards - r.google).toFixed(1);
        const lo = Math.min(r.boards, r.google);
        return (
          <div key={r.name} className="rd-bs-gxrow">
            <span className={`rd-bs-gxn${r.watch ? ' is-watch' : ''}`}>{r.name}</span>
            <span className="rd-bs-gxt">
              <span className="rd-bs-gxs" style={{ left: gpos(lo), width: `${((Math.abs(r.boards - r.google) / 2) * 100).toFixed(1)}%`, background: boardsAhead ? 'var(--alloy-pink)' : 'var(--border-strong)' }} />
              <span className="rd-bs-gxg" style={left(gpos(r.google))}><Star size={20} chart /></span>
              <span className="rd-bs-gxb" style={left(gpos(r.boards))} />
              <span className="rd-bs-gxl rd-bs-gxl--top" style={left(gpos(r.google))}>{r.named ? `Google ${r.google.toFixed(1)}` : r.google.toFixed(1)}</span>
              <span className="rd-bs-gxl rd-bs-gxl--bot" style={left(gpos(r.boards))}>{r.named ? `Boards ${r.boards.toFixed(1)}` : r.boards.toFixed(1)}</span>
            </span>
            <span className="rd-bs-gxd"><span className={boardsAhead ? 'is-pink' : undefined}>{boardsAhead ? `Boards +${diff}` : `Google +${diff}`}</span><small>{boardsAhead ? 'ahead of Google' : 'ahead of boards'}</small></span>
          </div>
        );
      })}
      <div className="rd-bs-gxaxis" aria-hidden="true"><span /><div>{['3.0', '3.5', '4.0', '4.5', '5.0'].map((t, i) => <span key={t} style={left(`${i * 25}%`)}>{t}</span>)}</div><span /></div>
    </div>
  );
}

const OFFICE_ROWS: Array<{ name: string; weakest: string; bar: string; score: string; fin: string; change: string; down?: boolean }> = [
  { name: 'Fort Myers', weakest: 'Vendors', bar: '75%', score: '4.5', fin: '8 of 18', change: '0.3' },
  { name: 'Naples', weakest: 'Value for the fee', bar: '70%', score: '4.4', fin: '8 of 18', change: '0.4' },
  { name: 'Sarasota', weakest: 'Communication', bar: '30%', score: '3.6', fin: '12 of 24', change: '0.2', down: true },
];

const OFFICE_CARDS: Array<{ name: string; tag: ReactNode; boards: string; fin: string; google: string; reviews: string; line: string; action: string; hot?: boolean }> = [
  { name: 'Fort Myers', tag: <Tag tone="green">Both strong</Tag>, boards: '4.5', fin: '8 of 18 finished', google: '4.8', reviews: '128 reviews · 22 requests, 9 reviews', line: 'Boards and Google agree this office is working.', action: 'Keep asking for reviews' },
  { name: 'Naples', tag: <Tag tone="solid">Missing out</Tag>, boards: '4.4', fin: '8 of 18 finished', google: '4.0', reviews: '31 reviews · 0 requests sent', line: 'Boards rate Naples 4.4, and you sent no review requests while the survey ran.', action: 'Ask for reviews from this office', hot: true },
  { name: 'Sarasota', tag: <Tag tone="yellow">Google strong, boards less so</Tag>, boards: '3.6', fin: '12 of 24 finished', google: '4.6', reviews: '74 reviews · 10 requests, 3 reviews', line: 'The public view is ahead of the boards. Start with Communication.', action: 'Read its weakest questions' },
];

const Halves = ({ boards, fin, google, reviews, extra }: { boards: string; fin: ReactNode; google: string; reviews: string; extra?: string }) => (
  <div className={extra ?? 'rd-bs-halves'}>
    <div><span className="rd-bs-lab">Boards</span><span className="rd-bs-hv">{boards}<small>/ 5</small></span><span className="rd-bs-hn">{fin}</span></div>
    <div><span className="rd-bs-lab">Google</span><span className="rd-bs-hv">{google}<small><Star /></small></span><span className="rd-bs-hn">{reviews}</span></div>
  </div>
);

function Offices() {
  return (
    <>
      <div className="rd-bs-segrow"><span className="rd-label rd-label--12">Show it for</span>
        <div className="rd-bs-seg" role="group" aria-label="Show results for">
          <button type="button" data-ofx="one" aria-pressed="true">One office</button>
          <button type="button" data-ofx="multi" aria-pressed="false">Multiple offices</button>
        </div>
      </div>
      <div className="rd-bs-ofx is-one" data-ofx-wrap>
        <div className="rd-bs-og rd-bs-multi-only">
          <div className="rd-card rd-bs-boff">
            <div className="rd-bs-ocardhead"><h3 className="rd-bs-h18">Results by office</h3><span className="rd-bs-lab">Best first</span></div>
            <p className="rd-bs-olead"><b>Fort Myers leads at 4.5.</b> Sarasota trails at 3.6, weakest on Communication.</p>
            <div className="rd-bs-orow rd-bs-ohead" aria-hidden="true"><span /><span>Office</span><span>Score</span><span className="rd-bs-ofin">Finished</span><span className="rd-bs-chg">Change</span></div>
            {OFFICE_ROWS.map((o, i) => (
              <div key={o.name} className={`rd-bs-orow${o.down ? ' is-watch' : ''}`}>
                <span className="rd-bs-rk">{i + 1}</span>
                <span className="rd-bs-nm"><b>{o.name}</b><small>Weakest: {o.weakest}</small></span>
                <span className="rd-bs-osc"><Bar w={o.bar} still {...(o.down ? { color: 'var(--alloy-pink)' } : {})} /><b>{o.score}</b></span>
                <span className="rd-bs-ofin">{o.fin}</span>
                <span className="rd-bs-chg">{o.down ? <span className="rd-bs-dn"><Down />{o.change}</span> : <UpPill><Up />{o.change}</UpPill>}</span>
              </div>
            ))}
            <p className="rd-bs-onote">Tap an office to filter every result to it. Offices with fewer than 3 answers fold into “Other offices”.</p>
          </div>
          <div className="rd-card rd-bs-boff" role="img" aria-label="Each office's board score and Google rating on the same 1 to 5 scale">
            <div className="rd-bs-ocardhead"><h3 className="rd-bs-h18">Boards next to Google</h3><span className="rd-bs-lab">Same 1 to 5 scale</span></div>
            <p className="rd-bs-olead rd-bs-olead--12"><b>Naples boards are happier than Google shows.</b> The pink gap is a review waiting to be asked for.</p>
            <GapChart rows={[
              { name: 'Fort Myers', boards: 4.5, google: 4.8, named: true },
              { name: 'Naples', boards: 4.4, google: 4.0 },
              { name: 'Sarasota', boards: 3.6, google: 4.6, watch: true },
            ]} />
          </div>
        </div>

        <div className="rd-bs-multi-only rd-stack rd-stack--24">
          <div className="rd-bs-gban">
            <span className="rd-bs-gban-ic"><Ico size={18}><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></Ico></span>
            <span><b>Naples is missing out.</b> Its boards rate it 4.4, Google shows 4.0, and no review requests went out while the survey ran.</span>
          </div>
          <div className="rd-bs-gcards">
            {OFFICE_CARDS.map((c) => (
              <div key={c.name} className={`rd-card rd-bs-gc${c.hot ? ' is-hot' : ''}`}>
                <div className="rd-bs-gtop"><b>{c.name}</b>{c.tag}</div>
                <Halves boards={c.boards} fin={c.fin} google={c.google} reviews={c.reviews} />
                <p className="rd-bs-gsent">{c.line}</p>
                <div className="rd-bs-gact"><span className={`rd-bs-gbtn${c.hot ? ' is-pink' : ''}`}>{c.action}</span></div>
              </div>
            ))}
          </div>
        </div>

        <div className="rd-card rd-bs-gc is-hot rd-bs-one-only">
          <div className="rd-bs-onehead">
            <div className="rd-bs-onehead-copy"><span className="rd-bs-lab">Northstar · one office</span><h3>Boards rate you 4.6. Google shows 3.9 from 12 reviews, and no review requests went out while the survey ran.</h3></div>
            <Tag tone="solid">Missing out</Tag>
          </div>
          <Halves extra="rd-bs-halves rd-bs-one" boards="4.6" fin={<>21 of 30 finished · <UpPill><Up />0.3 since 2025</UpPill></>} google="3.9" reviews="12 reviews · 0 requests sent" />
          <div className="rd-bs-onechart"><GapChart single rows={[{ name: 'Northstar', boards: 4.6, google: 3.9, named: true }]} /></div>
          <div className="rd-bs-gact rd-bs-gact--row"><span>The pink gap is reviews you are not asking for yet.</span><span className="rd-bs-gbtn is-pink">Ask your boards for reviews</span></div>
        </div>
      </div>

      <div className="rd-card rd-bs-finish">
        <span className="rd-bs-qr rd-bs-qr--56"><Star size={26} /></span>
        <p><b>Optional: a Google link on the finish screen.</b> After “Thank you”, every board member who finishes sees the same invitation to review their office on Google. Everyone or no one, never only the happy boards, so it stays within Google’s rules.</p>
      </div>
    </>
  );
}

/* ── Copy ────────────────────────────────────────────────────────────── */
const STATS: Array<{ n: string; unit: string; note: string; color: string }> = [
  { n: '3', unit: 'minutes', note: 'to finish on a phone, one question at a time', color: '#f07fa3' },
  { n: '0', unit: 'names', note: 'on any written comment a board leaves', color: 'var(--alloy-yellow)' },
  { n: '2', unit: 'reminders', note: 'then it stops, and only for who hasn’t finished', color: 'var(--alloy-blue)' },
  { n: '1', unit: 'click', note: 'to run it again next year and compare every score', color: 'var(--alloy-green)' },
];

const TRACK_POINTS: Array<[b: string, rest: string]> = [
  ['Delivered and bounced', 'come from the receiving mail server.'],
  ['Opened', 'means a person tapped Start on their own survey page.'],
  ['Partway and finished', 'come from answers actually saved.'],
  ['Reminders', 'go only to who hasn’t finished, never twice in two days.'],
];

const FUNNEL: Array<{ label: string; w: string; bg: string; n: number; note?: string; pink?: boolean }> = [
  { label: 'Delivered', w: '96.7%', bg: 'var(--border-strong)', n: 58, note: '97%' },
  { label: 'Tapped Start', w: '70%', bg: '#604a74', n: 42, note: '70%' },
  { label: 'Finished', w: '46.7%', bg: 'var(--alloy-pink)', n: 28, note: '47%', pink: true },
];

const VALUES: Array<{ tone: string; label: string; title: string; body: string; icon: ReactNode }> = [
  { tone: 'pink', label: 'Protect', title: 'Spot renewal risk early', body: 'An unhappy community shows up months before its contract does, with its lowest-scored questions.', icon: <><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></> },
  { tone: 'gold', label: 'Prove', title: 'Prove progress every year', body: 'Each question shows last year’s score and the change. Next year reuses the questions in one click.', icon: <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 6-6" /></> },
  { tone: 'blue', label: 'Coach', title: 'Coach managers with facts', body: 'Results by manager and board seat show what the best managers do differently.', icon: <><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M21 21v-2a4 4 0 0 0-3-3.9" /></> },
  { tone: 'green', label: 'Retain', title: 'Show boards you listened', body: 'A board-ready summary and a spreadsheet export make the follow-up conversation easy.', icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> },
];

const INCLUDED: Array<{ tone: string; title: string; sub: string; items: string[]; icon: ReactNode }> = [
  { tone: 'pink', title: 'Send', sub: 'Goes out the way boards already trust', items: ['Sent as each manager', 'Question library', 'Day 3 and 7 reminders', 'Chase lists and QR cards'], icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></> },
  { tone: 'gold', title: 'Answer', sub: 'Quick for board members to finish', items: ['One question per screen', 'Saves as they go', 'Private under 3 answers', 'Optional Google link'], icon: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></> },
  { tone: 'blue', title: 'Read', sub: 'Results leadership can trust', items: ['Real actions, not opens', 'Scores by office', 'Community and manager', 'Change since last year'], icon: <><path d="M3 3v18h18" /><path d="M7 16v-6M12 16V6M17 16v-4" /></> },
  { tone: 'green', title: 'Act', sub: 'Turn results into follow-up', items: ['Communities to watch', 'Boards next to Google', 'Hear-back alerts', 'Summary and export'], icon: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></> },
];

const HOW = [
  { title: 'Import boards', body: 'Upload your board list once. Every member is matched to their community and manager.' },
  { title: 'Pick questions', body: 'Choose from the question library, or bring last year’s so every score has a comparison.' },
  { title: 'Send as managers', body: 'Send yourself a test, then send. Reminders run on day 3 and day 7.' },
  { title: 'Read results', body: 'By company, community and manager, with the communities to watch at the top.' },
];

const sec = (id: string) => BS_SECTIONS.find(([k]) => k === id)?.[1] ?? id;

/* ── Page ────────────────────────────────────────────────────────────── */
export default function BoardSurveysPage() {
  const engine = getEngine('retain');
  const siblings = siblingServices('retain', BS_HREF).slice(0, 4);

  return (
    <div className="rd-page rd-bs">
      <div className="rd-bs-ptrack" aria-hidden="true"><span data-bs-progress /></div>
      <div className="rd-bs-ppill" aria-hidden="true"><span data-bs-label>Overview</span><em data-bs-left>{BS_SECTIONS.length - 1} left</em></div>

      <div id="overview" data-bs-section={sec('overview')}>
        <section className="rd-breadcrumb-section">
          <div className="rd-wrap">
            <Breadcrumb items={[{ label: 'The System', href: '/services' }, { label: engine.title, href: engine.href }, { label: 'Board Surveys', href: BS_HREF }]} />
          </div>
        </section>

        <section className="rd-section rd-section--after-crumb">
          <div className="rd-wrap rd-grid rd-grid--hero">
            <div className="rd-stack" style={{ gap: 30 }}>
              <Eyebrow>BoardRetain™ · Board Surveys</Eyebrow>
              <H1 accent="attention.">See which boards need</H1>
              <p className="rd-intro">An annual board survey for HOA and condo management companies. It goes out as each community’s own manager, counts only what board members really did, and shows leadership which communities need a call. Built into your portal, in your colors.</p>
              <div className="rd-row rd-row--wrap">
                <Btn href={BS_CTA.href} className="rd-btn--inline">{BS_CTA.label}</Btn>
                <a href="#journey" className="rd-link rd-link--pad">See how it works<Ico size={14} stroke={2.5}><path d="M12 5v14M6 13l6 6 6-6" /></Ico></a>
              </div>
            </div>
            <div className="rd-aside-card">
              <Label tone="retain" size={12}>{engine.stage} · {engine.title}</Label>
              <div className="rd-aside-links">
                <a href={BS_HREF} className="rd-aside-link is-here" aria-current="page"><span>Board Surveys</span><CheckIcon size={16} color="currentColor" /></a>
                {siblings.map((s) => (
                  <a key={s.href} href={s.href} className="rd-aside-link"><span>{s.label}</span><ChevronRightIcon /></a>
                ))}
              </div>
              <TextLink href={engine.href} size={12}>All of {engine.title}</TextLink>
            </div>
          </div>
        </section>
      </div>

      <section className="rd-bs-statsec rd-bg-purple">
        <div className="rd-wrap">
          <div className="rd-bs-st3g">
            {STATS.map((st) => (
              <div key={st.unit}>
                <div className="rd-bs-st3h"><span style={{ color: st.color }}>{st.n}</span> {st.unit}</div>
                <div className="rd-bs-st3t">{st.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="today" data-bs-section={sec('today')} className="rd-section rd-bg-off">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="Today vs. Board Surveys" h2="Where the annual survey breaks down." />
            <p className="rd-body">Most management companies send one every year. Few can say who answered, which communities are unhappy, or whether things got better since last time.</p>
          </div>
          <div className="rd-bs-tiles">
            {TILES.map((t) => (
              <div key={t.title} className="rd-card rd-bs-tile">
                {t.vig}
                <div className="rd-bs-tb">
                  <div className="rd-bs-was"><Cross />{t.was}</div>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="journey" data-bs-section={sec('journey')} className="rd-section">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="How a survey travels" h2="From their manager to your results." />
            <p className="rd-body">Three steps, each built for the person on the other end: the board member reading the email, answering on a phone, and the leadership team reading results.</p>
          </div>
          <div className="rd-bs-stage">
            <div className="rd-bs-journey" aria-label="How a survey travels: the manager's email, the board member's phone, leadership's results">
              <div className="rd-bs-route" aria-hidden="true"><span className="rd-bs-token" /></div>
              {STATIONS.map((s) => (
                <div key={s.num} className="rd-bs-station">
                  <div className="rd-bs-slab"><span className="rd-bs-num">{s.num}</span><span className="rd-bs-st">{s.title}</span><span className="rd-bs-sc">{s.sub}</span></div>
                  <div className="rd-bs-sbody">{s.body}</div>
                </div>
              ))}
            </div>
            <div className="rd-bs-jhint" aria-hidden="true">Swipe through the 3 steps<Right size={16} /></div>
          </div>
        </div>
      </section>

      <section id="tracking" data-bs-section={sec('tracking')} className="rd-section rd-bg-off">
        <div className="rd-wrap rd-grid rd-grid--prose" style={{ alignItems: 'center' }}>
          <div className="rd-stack rd-stack--18">
            <Eyebrow>Tracking</Eyebrow>
            <h2 className="rd-h2">Count what boards actually did.</h2>
            <p className="rd-body">Mail scanners open every email to check its links, so open rates make a quiet board look engaged. Board Surveys never count an email open.</p>
            <div className="rd-bs-plist">
              {TRACK_POINTS.map(([b, rest], i) => (
                <div key={b}><span className="rd-bs-pn">{String(i + 1).padStart(2, '0')}</span><p><b>{b}</b> {rest}</p></div>
              ))}
            </div>
          </div>
          <div className="rd-stack" style={{ gap: 16 }}>
            <div className="rd-card rd-bs-funcard">
              <div className="rd-bs-funhead">
                <div><Label>2026 board survey · 12 communities</Label><h3 className="rd-bs-h22">Where things stand</h3></div>
                <div className="rd-bs-would">Email opens would say <b>100%</b></div>
              </div>
              <div className="rd-bs-finv"><div className="rd-bs-finvn">60</div><div className="rd-bs-finvl">board members invited</div></div>
              <div className="rd-bs-fun">
                {FUNNEL.map((f) => (
                  <div key={f.label}>
                    <span className={`rd-bs-fl${f.pink ? ' is-pink' : ''}`}>{f.label}</span>
                    <span className="rd-bs-fb"><span style={{ width: f.w, background: f.bg }} /></span>
                    <span className="rd-bs-fv"><b className={f.pink ? 'is-pink' : undefined}>{f.n}</b>{f.note ? <small>{f.note}</small> : null}</span>
                  </div>
                ))}
              </div>
              <p className="rd-bs-funnote">2 bounced, 14 partway, 16 not opened. Only those 30 get reminders.</p>
            </div>
            <div className="rd-card rd-bs-chase">
              <span className="rd-bs-qr"><Ico size={26}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" /></Ico></span>
              <p><b>Each manager gets their own chase list</b>, with a personal link and a printable QR card for the next board meeting.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="results" data-bs-section={sec('results')} className="rd-section">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="Results" h2="Results leadership can read in five minutes." />
            <p className="rd-body">One score, every question against last year, the communities that need a call, and who asked to hear back.</p>
          </div>
          <Dashboard />
        </div>
      </section>

      <section id="offices" data-bs-section={sec('offices')} className="rd-section rd-bg-off">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="By office · Boards and Google" h2="Results by office, next to Google." />
            <p className="rd-body">See which branch boards rate highest and which needs help. Then put each office’s board score beside its Google reviews, so you see where your public reputation trails what your boards actually think.</p>
          </div>
          <Offices />
        </div>
      </section>

      <section id="confidential" data-bs-section={sec('confidential')} className="rd-section rd-bg-purple">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="Confidential by design" tone="yellow" h2="Three rules that keep answers honest." white />
            <p className="rd-body" style={{ color: 'var(--alloy-on-purple)' }}>Board members are candid when nobody can single them out. The rules are built in, not left to good intentions.</p>
          </div>
          <div className="rd-bs-three">
            <div className="rd-bs-tv">
              <div className="rd-bs-tvv" aria-hidden="true">
                <div className="rd-bs-wrow">Harbor Isles · 5 answers<Tag tone="green">Shown</Tag></div>
                <div className="rd-bs-wrow" style={{ opacity: 0.7 }}>A community with 2 answers<Tag tone="lav">All other</Tag></div>
              </div>
              <div className="rd-bs-tvb"><h3>Nothing under three</h3><p>Results show only once 3 people answer. Smaller groups fold into “All other”.</p></div>
            </div>
            <div className="rd-bs-tv">
              <div className="rd-bs-tvv" aria-hidden="true">
                <div className="rd-bs-quote">
                  <div className="rd-bs-redact"><span style={w('70px')} /><span style={w('44px')} /><span style={w('36px')} /></div>
                  <div>“Response times on maintenance requests have improved a lot this year.”</div>
                </div>
              </div>
              <div className="rd-bs-tvb"><h3>No names on words</h3><p>Written comments appear without names, communities or dates.</p></div>
            </div>
            <div className="rd-bs-tv">
              <div className="rd-bs-tvv" aria-hidden="true">
                <div className="rd-bs-optin"><span><Check stroke={3} /></span>Yes, I’d like my manager to contact me</div>
                <div className="rd-bs-optin-note">My name and answers will be shared with my manager.</div>
              </div>
              <div className="rd-bs-tvb"><h3>One opt-in exception</h3><p>A board member who asks to be contacted shares their name, and the survey says so plainly.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="value" data-bs-section={sec('value')} className="rd-section">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="The value" h2="What it’s worth, every year." />
            <p className="rd-body">The survey pays off four ways for a management company, and each one compounds when next year’s survey runs on the same questions.</p>
          </div>
          <div className="rd-steps">
            {VALUES.map((v) => (
              <div key={v.label} className="rd-step">
                <span className={`rd-bs-vic rd-bs-vic--${v.tone}`}><Ico>{v.icon}</Ico></span>
                <div className={`rd-label rd-label--12 rd-bs-vlab--${v.tone}`}>{v.label}</div>
                <div className="rd-step-title">{v.title}</div>
                <p>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="included" data-bs-section={sec('included')} className="rd-section rd-bg-off">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <SectionHead eyebrow="What’s included" tone="purple" h2="Everything in one survey." />
            <p className="rd-body">Built into your portal, in your colors. Here’s what comes with it, from the first email to the follow-up.</p>
          </div>
          <div className="rd-bs-incg">
            {INCLUDED.map((g) => (
              <div key={g.title} className="rd-card rd-bs-inc">
                <div className="rd-bs-inch">
                  <span className={`rd-bs-vic rd-bs-vic--${g.tone}`}><Ico>{g.icon}</Ico></span>
                  <div><div className="rd-step-title">{g.title}</div><div className="rd-bs-incs">{g.sub}</div></div>
                </div>
                <ul className="rd-bs-incl">
                  {g.items.map((it) => <li key={it}><Check size={16} />{it}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="start" data-bs-section={sec('start')} className="rd-section">
        <div className="rd-wrap rd-stack rd-stack--40">
          <div className="rd-grid rd-grid--2 rd-grid--end">
            <h2 className="rd-h2">How it works.</h2>
            <p className="rd-body">Four steps from your board list to results, all inside the portal your team already uses.</p>
          </div>
          <Steps steps={HOW} />
          <div style={{ marginTop: 16 }}>
            <CtaBar text="Send your first board survey before renewal season." label={BS_CTA.label} href={BS_CTA.href} />
          </div>
        </div>
      </section>

      <div className="rd-bs-sample"><p>Screens show a sample management company, Northstar, with sample numbers.</p></div>
    </div>
  );
}
