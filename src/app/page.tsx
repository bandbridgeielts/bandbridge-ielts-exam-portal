
import Image from 'next/image';

const modules = [
  { number: '01', name: 'Listening', duration: '30 minutes', detail: '4 parts · 40 questions', icon: '◖))' },
  { number: '02', name: 'Reading', duration: '60 minutes', detail: '3 passages · 40 questions', icon: '▤' },
  { number: '03', name: 'Writing', duration: '60 minutes', detail: 'Task 1 and Task 2', icon: '✎' },
  { number: '04', name: 'Speaking', duration: '11–14 minutes', detail: '3 parts · recorded response', icon: '◉' }
];

export default function Home() {
  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#top">
          <Image
            src="/images/bandbridge-logo.png"
            alt="BandBridge IELTS"
            width={54}
            height={54}
            className="brand-logo"
            priority
          />
          <span>BandBridge <b>IELTS</b><small>EXAMINATION PORTAL</small></span>
        </a>
        <div className="nav-right">
          <span className="status-dot" /> EXAM PLATFORM
          <a className="login" href="#access">Student sign in ↗</a>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> YOUR NEXT STEP STARTS HERE</div>
          <h1>Prepare with purpose.<br /><em>Perform with confidence.</em></h1>
          <p>Experience complete IELTS Academic mock examinations in a focused, computer-based environment. Understand your performance and know what to improve next.</p>
          <a className="primary" href="#access">Explore your exam portal <span>→</span></a>
          <div className="hero-note">A dedicated mock examination service by BandBridge IELTS.</div>
        </div>

        <div className="hero-panel">
          <div className="panel-top">
            <span>ACADEMIC MOCK EXAM</span>
            <span className="live-pill">● EXAM FORMAT</span>
          </div>
          <div className="score-preview">
            <div className="score-ring"><span>4</span><small>MODULES</small></div>
            <div><b>One complete assessment</b><p>Four skills. One structured experience.</p></div>
          </div>
          <div className="mini-progress">
            <div><span>Listening</span><b>01</b></div>
            <div><span>Reading</span><b>02</b></div>
            <div><span>Writing</span><b>03</b></div>
            <div><span>Speaking</span><b>04</b></div>
          </div>
          <div className="panel-foot">
            <span>IELTS ACADEMIC</span>
            <span>COMPUTER-BASED PRACTICE</span>
          </div>
        </div>
      </section>

      <section className="section" id="modules">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE FOUR SKILLS</div>
            <h2>One exam. Every skill.</h2>
          </div>
          <p>Practise in a structured environment designed to help you become familiar with the demands of the test.</p>
        </div>
        <div className="module-grid">
          {modules.map((m) => (
            <article className="module" key={m.number}>
              <div className="module-head"><span>{m.number} / 04</span><strong>{m.icon}</strong></div>
              <h3>{m.name}</h3>
              <p>{m.detail}</p>
              <div className="module-time">{m.duration}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="access" id="access">
        <div>
          <div className="eyebrow">YOUR EXAM JOURNEY</div>
          <h2>Access begins with your BandBridge account.</h2>
          <p>Examinations will be available to enrolled students after payment and access activation. Sign-in, payments and live examinations will be enabled as the portal is connected to its secure backend.</p>
        </div>
        <div className="access-card">
          <span className="lock">⌑</span>
          <b>Student access</b>
          <p>Paid examination access</p>
          <a href="/register">Create your account <span>→</span></a>
        </div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top">
          <Image
            src="/images/bandbridge-logo.png"
            alt="BandBridge IELTS"
            width={54}
            height={54}
            className="brand-logo"
          />
          <span>BandBridge <b>IELTS</b><small>BUILD YOUR BAND WITH PURPOSE</small></span>
        </a>
        <span>Independent IELTS preparation and mock assessment. Not an official IELTS test centre.</span>
        <span>© {new Date().getFullYear()} BandBridge IELTS</span>
      </footer>
    </main>
  );
}
