import { SITE, KEYS, SCENE, ABOUT } from './content.js';
import { drawBackdrop, drawCurtain, drawLaceSheet, doilyCircle, PX, heartMaskVar, heartRatio } from './ornaments.js';

const { useState, useEffect, useRef, useCallback } = React;
const html = htm.bind(React.createElement);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hot = window.claude && window.claude.hot;

function Painted({ className, paint, deps = [] }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    let raf = 0;
    const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => paint(c)); };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(c);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, deps);
  return html`<canvas ref=${ref} className=${className} aria-hidden="true"></canvas>`;
}

const GLINTS = Array.from({ length: 14 }, (_, i) => ({ left: `${(i * 37 + 11) % 97}%`, top: `${(i * 53 + 7) % 88}%`, delay: `${(i * 0.73) % 5}s`, size: 8 + ((i * 7) % 3) * 4 }));

function Room() {
  return html`
    <${Painted} className="room" paint=${drawBackdrop} />
    <${Painted} className="curtain curtain--l" paint=${c => drawCurtain(c, 'left')} />
    <${Painted} className="curtain curtain--r" paint=${c => drawCurtain(c, 'right')} />
    ${GLINTS.map((g, i) => html`<img key=${i} className="glint px" src=${PX.sparkle()} alt="" style=${{ left: g.left, top: g.top, width: g.size, animationDelay: g.delay }} />`)}
  `;
}

function Wordmark() {
  return html`
    <header className="hud-top">
      <h1 className="wordmark-art"><img className="wordmark-img" src="assets/portfolio-title.png" alt="Portfolio" /><span className="wordmark-shine" aria-hidden="true"></span></h1>
      <p className="wordmark-sub"><span>${SITE.owner}</span>${SITE.role}</p>
    </header>`;
}

function Frame({ im, slot }) {
  const ratio = im.frame === 'heart' ? String(heartRatio()) : (im.ratio || '1/1');
  const style = { '--ratio': im.frame === 'doily' || im.frame === 'cameo' && !im.ratio ? '1/1' : ratio };
  if (im.frame === 'doily') style['--doily'] = `url(${doilyCircle()})`;
  const inner = im.src
    ? html`<img src=${im.src} alt=${im.alt || ''} loading="lazy" />`
    : html`<div className="slot"><img className="px slot-icon" src=${PX.flower()} alt="" /><span>Image slot</span><small>${(im.frame === 'heart' ? 'heart' : ratio).replace('/', ' : ')}</small></div>`;
  return html`
    <figure className=${`frame frame--${im.frame} f${slot}`} style=${style}>
      <div className="frame-outer"><div className="frame-inner">${inner}</div></div>
      ${im.frame === 'taped' ? html`<i className="tape tape-a"></i><i className="tape tape-b"></i>` : null}
      ${im.frame === 'plain' ? html`<img className="px corner c-tl" src=${PX.corner('#5d6874')} alt="" /><img className="px corner c-br" src=${PX.corner('#5d6874')} alt="" />` : null}
      ${im.caption ? html`<figcaption>${im.caption}</figcaption>` : null}
    </figure>`;
}

function Entry({ p, i }) {
  return html`
    <article className=${`entry entry--${'abc'[i % 3]}`}>
      ${p.images.map((im, j) => html`<${Frame} key=${j} im=${im} slot=${j} />`)}
      <div className="entry-text">
        <p className="entry-no">No. ${i + 1}</p>
        <h3 className="entry-title">${p.title}</h3>
        <dl className="entry-meta">${p.meta.map(([k, v]) => html`<div key=${k}><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
        <p className="entry-body">${p.text}</p>
      </div>
    </article>`;
}

function Folio({ k, onBack }) {
  return html`
    <div className="folio" data-key=${k.id}>
      <nav className="folio-bar">
        <button className="btn-back" onClick=${onBack}><img className="px" src=${PX.key()} alt="" />Back to the keys</button>
        <span className="folio-count">Key ${k.numeral} of III</span>
      </nav>
      <header className="folio-hero">
        <div className="folio-title-row">
          <img className="px folio-orn" src=${PX.flourish()} alt="" />
          <h2 className="folio-title">${k.title}</h2>
          <img className="px folio-orn is-flipped" src=${PX.flourish()} alt="" />
        </div>
        <img className="px folio-divider" src=${PX.divider()} alt="" />
        <p className="folio-lede">${k.statement}</p>
        <p className="folio-sample">Sample text and empty frames. Replace them in src/content.js.</p>
      </header>
      <section className="sheet">
        <${Painted} className="sheet-lace" paint=${drawLaceSheet} deps=${[k.id]} />
        <div className="sheet-inner">${k.projects.map((p, i) => html`<${Entry} key=${i} p=${p} i=${i} />`)}</div>
      </section>
      <footer className="folio-foot">
        <div>
          <p className="foot-name">${SITE.owner}</p>
          <p className="foot-line">${SITE.email}</p>
          <p className="foot-line">${SITE.instagram}</p>
        </div>
        <button className="btn-back" onClick=${onBack}><img className="px" src=${PX.key()} alt="" />Choose another key</button>
      </footer>
    </div>`;
}

function AboutPage({ k, onBack }) {
  const A = ABOUT;
  return html`
    <div className="folio about" data-key=${k.id}>
      <nav className="folio-bar">
        <button className="btn-back" onClick=${onBack}><img className="px" src=${PX.key()} alt="" />Back to the keys</button>
        <span className="folio-count">Key ${k.numeral}</span>
      </nav>
      <section className="sheet about-sheet">
        <${Painted} className="sheet-lace" paint=${drawLaceSheet} deps=${[k.id]} />
        <i className="pin pin-a"></i><i className="pin pin-b"></i><i className="pin pin-c"></i><i className="pin pin-d"></i>
        <div className="about-grid">
          <div className="about-left">
            <h2 className="about-title"><span className="about-t1">About</span><span className="about-t2">Me</span><img className="px about-orn" src=${PX.flourish()} alt="" /></h2>
            <figure className="stamp">
              <div className="stamp-photo">${A.photo ? html`<img src=${A.photo} alt="Profile photo" />` : html`<div className="slot"><img className="px slot-icon" src=${PX.flower()} alt="" /><span>Profile photo</span><small>4 : 5</small></div>`}</div>
              <figcaption className="stamp-sign">${A.signature}</figcaption>
            </figure>
            <p className="about-intro">${A.intro}</p>
            <p className="folio-sample">Sample details. Replace them in src/content.js.</p>
          </div>
          <div className="about-mid">
            <section className="about-block">
              <h3 className="about-h">Software skills</h3>
              <ul className="skills">${A.skills.map(s => html`<li key=${s.name} className="skill"><span className="skill-chip">${s.short}</span><span className="skill-name">${s.name}</span><span className="skill-bar"><i style=${{ width: `${Math.round(s.level * 100)}%` }}></i></span></li>`)}</ul>
            </section>
            <section className="about-block">
              <h3 className="about-h">Interests</h3>
              <ul className="interests">${A.interests.map(t => html`<li key=${t}><img className="px" src=${PX.heart('#b9808e')} alt="" />${t}</li>`)}</ul>
            </section>
            <section className="about-block">
              <h3 className="about-h">Contact</h3>
              <dl className="contact">${A.contact.map(([a, b]) => html`<div key=${a}><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>
            </section>
          </div>
          <div className="about-right">
            <section className="about-block">
              <h3 className="about-h">Education</h3>
              <ol className="timeline">${A.education.map((e, i) => html`<li key=${i}><span className="tl-date">${e.from}<br />${e.to}</span><div><p className="tl-title">${e.title}</p><p className="tl-sub">${e.detail}</p></div></li>`)}</ol>
            </section>
            <section className="about-block">
              <h3 className="about-h">Experience</h3>
              <ol className="timeline">${A.experience.map((e, i) => html`<li key=${i}><span className="tl-date">${e.from}<br />${e.to}</span><div><p className="tl-title">${e.title}</p><p className="tl-sub">${e.org}</p><p className="tl-text">${e.text}</p></div></li>`)}</ol>
            </section>
          </div>
        </div>
      </section>
      <footer className="folio-foot">
        <div>
          <p className="foot-name">${SITE.owner}</p>
          <p className="foot-line">${SITE.email}</p>
          <p className="foot-line">${SITE.instagram}</p>
        </div>
        <button className="btn-back" onClick=${onBack}><img className="px" src=${PX.key()} alt="" />Choose another key</button>
      </footer>
    </div>`;
}

function App() {
  const [phase, setPhase] = useState('loading');
  const [active, setActive] = useState(-1);
  const stageRef = useRef(null), overlayRef = useRef(null), labels = useRef([]), sceneRef = useRef(null), stateRef = useRef({ phase: 'loading', active: -1 });
  const [click, setClick] = useState(0);

  const openKey = useCallback(i => {
    const s = sceneRef.current;
    if (s) s.open(i);
    else { setActive(i); const o = overlayRef.current; o.style.display = 'block'; o.scrollTop = 0; setPhase('open'); }
  }, []);
  const back = useCallback(() => {
    const s = sceneRef.current;
    if (s) s.close();
    else { overlayRef.current.style.display = 'none'; setPhase('select'); setActive(-1); }
  }, []);

  useEffect(() => {
    let alive = true;
    const start = (pending) => {
      import('./scene.js').then(({ createScene }) => {
        if (!alive) return;
        sceneRef.current = createScene({
          container: stageRef.current, overlayEl: overlayRef.current, keys: KEYS, sceneConfig: SCENE, reducedMotion: reduced,
          getLabels: () => labels.current,
          onPhase: (p, i) => { if (i >= 0) setActive(i); setPhase(p); },
          onClick: () => setClick(c => c + 1),
          onReady: () => {
            const id = pending || location.hash.slice(1), i = KEYS.findIndex(k => k.id === id);
            if (i >= 0) setTimeout(() => sceneRef.current && sceneRef.current.open(i), 700);
          }
        });
      }).catch(err => { console.error(err); if (alive) setPhase('fallback'); });
    };
    if (hot && hot.ready) hot.ready(d => start(d && d.open)); else start(hot && hot.data && hot.data.open);
    return () => { alive = false; sceneRef.current && sceneRef.current.dispose(); };
  }, []);

  useEffect(() => {
    stateRef.current = { phase, active };
    if (hot && hot.snapshot) hot.snapshot(() => ({ open: stateRef.current.phase === 'open' && stateRef.current.active >= 0 ? KEYS[stateRef.current.active].id : null }));
    if (phase === 'open' && active >= 0 && location.hash.slice(1) !== KEYS[active].id) location.hash = KEYS[active].id;
    if (phase === 'select' && location.hash) history.replaceState(null, '', location.pathname + location.search);
  }, [phase, active]);

  useEffect(() => {
    const onHash = () => {
      const i = KEYS.findIndex(k => k.id === location.hash.slice(1)), { phase: p } = stateRef.current;
      if (i >= 0 && (p === 'select' || p === 'fallback')) openKey(i);
      if (i < 0 && p === 'open') back();
    };
    const onKey = e => { if (e.key === 'Escape' && stateRef.current.phase === 'open') back(); };
    window.addEventListener('hashchange', onHash); window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey); };
  }, [openKey, back]);

  useEffect(() => { document.documentElement.style.setProperty('--heart-mask', heartMaskVar()); }, []);

  const selecting = phase === 'select' || phase === 'fallback' || phase === 'loading';
  return html`
    <div className=${`app phase-${phase}`}>
      <${Room} />
      <div className="stage" ref=${stageRef}></div>
      ${phase === 'loading' ? html`<p className="stage-note">Polishing the silver</p>` : null}
      ${phase === 'fallback' ? html`<p className="stage-note">This browser can't draw the 3D locket. Choose a key below to open its room.</p>` : null}
      <${Wordmark} />
      <p className="hud-note">Brand, visual and digital work, ${SITE.year}. Three keys, one lock.</p>
      <div className=${`key-labels ${selecting ? '' : 'is-hidden'} ${phase === 'fallback' ? 'is-static' : ''}`}>
        ${KEYS.map((k, i) => html`
          <button key=${k.id} className="key-label" ref=${el => (labels.current[i] = el)}
            onClick=${() => openKey(i)}
            onMouseEnter=${() => sceneRef.current && sceneRef.current.setLabelHover(i)}
            onMouseLeave=${() => sceneRef.current && sceneRef.current.setLabelHover(-1)}
            onFocus=${() => sceneRef.current && sceneRef.current.setLabelHover(i)}
            onBlur=${() => sceneRef.current && sceneRef.current.setLabelHover(-1)}
            aria-label=${`Open ${k.title}`}>
            <span className="key-num">${k.numeral}</span>
            <span className="key-title">${k.title}</span>
            <img className="px key-heart" src=${PX.heart()} alt="" />
          </button>`)}
      </div>
      <p className=${`hud-hint ${selecting ? '' : 'is-hidden'}`}><img className="px" src=${PX.key()} alt="" />Drag a key into the heart's keyhole, or tap its name.</p>
      <p className="sr-only" aria-live="polite">${phase === 'unlocking' ? 'Unlocking' : phase === 'open' && active >= 0 ? `${KEYS[active].title} is open` : ''}${click ? '' : ''}</p>
      <div className="overlay" ref=${overlayRef} role="dialog" aria-modal="true" aria-label=${active >= 0 ? KEYS[active].title : 'Portfolio'}>
        ${active >= 0 ? (KEYS[active].type === 'about' ? html`<${AboutPage} k=${KEYS[active]} onBack=${back} />` : html`<${Folio} k=${KEYS[active]} onBack=${back} />`) : null}
      </div>
    </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
