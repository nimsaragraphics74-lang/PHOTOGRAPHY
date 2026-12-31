'use client';

import { useEffect, useRef, useState } from 'react';
import { Content, initial, normalizeContent } from './data';
import NewYearPopup from './new-year-popup';

const faqs = [
  [
    'How do I book a session?',
    'Choose a package, add your preferred date and send your request on WhatsApp. We will personally confirm availability and the details with you.',
  ],
  [
    'Can I request a custom package?',
    'Of course. Tell us what you have in mind and we can discuss an experience suited to your occasion.',
  ],
  [
    'What is included in the editing?',
    'Each package includes professionally edited photographs and a custom Facebook reel. Signature adds a digital album; Prestige includes one framed photograph.',
  ],
  [
    'Is my booking instantly confirmed?',
    'Your WhatsApp message is an enquiry. Your date, location, delivery timing and final arrangements are confirmed directly with the studio.',
  ],
];

export default function Studio() {
  const [d, setD] = useState<Content>(initial);
  const [filter, F] = useState('All work');
  const [light, L] = useState<number | null>(null);
  const [menu, M] = useState(false);
  const [selected, P] = useState<number | null>(null);
  const [compare, C] = useState(false);
  const [faq, Q] = useState<number | null>(null);
  const [name, N] = useState('');
  const [date, D] = useState('');
  const [occasion, O] = useState('Portrait session');
  const closeRef = useRef<HTMLButtonElement>(null);
  const modal = light !== null || selected !== null || compare;

  useEffect(() => {
    fetch('/api/content')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((raw) => setD(normalizeContent(raw)))
      .catch(() => {});
    const ob = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            ob.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll('.reveal').forEach((el) => ob.observe(el));
    return () => ob.disconnect();
  }, []);

  useEffect(() => {
    if (!modal) return;
    const old = document.activeElement as HTMLElement;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        L(null);
        P(null);
        C(false);
      }
      if (e.key === 'Tab') {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[role="dialog"] a,[role="dialog"] button,[role="dialog"] input,[role="dialog"] select',
          ),
        );
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', key);
      old?.focus();
    };
  }, [modal]);

  const wa = (s: string) =>
    'https://wa.me/' +
    (d.phone.replace(/\D/g, '').startsWith('94')
      ? d.phone.replace(/\D/g, '')
      : '94' + d.phone.replace(/\D/g, '').replace(/^0/, '')) +
    '?text=' +
    encodeURIComponent(s);
  const close = () => {
    L(null);
    P(null);
    C(false);
  };
  const chosen = selected === null ? null : d.packages[selected];
  const reels = d.reels || [];

  return (
    <>
      <div className="ambient" aria-hidden="true" />
      {d.newYearPopupEnabled && <NewYearPopup />}
      <header>
        <a className="brand" href="#home">
          <span className="brand-icon">◎</span>
          <span>
            {d.name.toUpperCase()}
            <small>PHOTOGRAPHY & STUDIO</small>
          </span>
        </a>
        <button
          className="mobile"
          onClick={() => M(!menu)}
          aria-expanded={menu}
          aria-label="Toggle navigation"
        >
          {menu ? '✕' : '☰'}
        </button>
        <nav className={menu ? 'open' : ''}>
          {[
            ['Home', 'home'],
            ['Portfolio', 'work'],
            ['Reels', 'reels'],
            ['Our story', 'story'],
            ['Collections', 'packages'],
          ].map(([label, id]) => (
            <a href={'#' + id} onClick={() => M(false)} key={id}>
              {label}
            </a>
          ))}
          <a href="#contact" onClick={() => M(false)}>
            Contact ↗
          </a>
        </nav>
        <button className="outline navcta" onClick={() => P(1)}>
          RESERVE A SESSION <span>↗</span>
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <i /> THE NIMZARA SIGNATURE
            </div>
            <h1>
              <span>More than</span>
              <span>a moment.</span>
              <em>A forever.</em>
            </h1>
            <p>
              For the stories that make you, you.
              <br />
              Artfully captured. Beautifully remembered.
            </p>
            <div className="actions">
              <a className="gold" href="#work">
                DISCOVER OUR WORK <b>↗</b>
              </a>
              <button className="textlink" onClick={() => P(1)}>
                Create your story <span>↗</span>
              </button>
            </div>
            <div className="hero-bottom">
              <span className="edition">
                N° 01 <i /> PORTRAITS & CELEBRATIONS
              </span>
              <a href="#work" className="scroll-cue">
                EXPLORE BELOW <span>↓</span>
              </a>
            </div>
          </div>
          <div className="hero-photo">
            <img
              src="/images/portrait.jpg"
              alt="Nimzara studio portrait, seated outdoors in natural light"
              fetchPriority="high"
            />
            <div className="photo-shade" />
            <div className="photo-frame" />
            <span className="vertical">A LITTLE LIGHT. A LIFETIME OF FEELING.</span>
            <div className="photo-caption">
              <span>THE PORTRAIT COLLECTION</span>
              <strong>
                Unscripted.
                <br />
                <em>Unforgettable.</em>
              </strong>
            </div>
            <span className="photo-badge">
              N<span>EST. IN MOMENTS</span>
            </span>
          </div>
        </section>

        <div className="ribbon" aria-label="Capture Create Cherish">
          <div className="marquee">
            {[0, 1].map((n) => (
              <div key={n} aria-hidden={n === 1}>
                {['CAPTURE', 'CREATE', 'CHERISH', 'YOUR STORY, OUR LENS', 'NIMZARA STUDIO'].map(
                  (x) => (
                    <span key={x}>
                      {x}
                      <b>✦</b>
                    </span>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        <section id="work" className="section reveal">
          <div className="section-head">
            <div>
              <div className="eyebrow">01 / THROUGH OUR LENS</div>
              <h2>
                Ordinary moments.
                <br />
                <em>Extraordinary stories.</em>
              </h2>
            </div>
            <div className="section-side">
              <span className="little-star">✧</span>
              <p>
                A curated glimpse into our world.
                <br />
                Made of light, life, and a little magic.
              </p>
            </div>
          </div>
          <div className="filters">
            {['All work', 'Portraits', 'Weddings', 'Birthdays', 'Events'].map((x) => (
              <button
                aria-pressed={filter === x}
                className={filter === x ? 'active' : ''}
                onClick={() => F(x)}
                key={x}
              >
                {x}
                {x === 'All work' && <sup>{String(d.gallery.length).padStart(2, '0')}</sup>}
              </button>
            ))}
          </div>
          <div className="gallery">
            {d.gallery.map(
              (g, i) =>
                (filter === 'All work' || g.category === filter) && (
                  <button className="gallery-item" onClick={() => L(i)} key={g.url + i}>
                    <img loading="lazy" src={g.url} alt={g.title} />
                    <span>
                      <small>{g.category.toUpperCase()}</small>
                      <strong>{g.title}</strong>
                      <b>↗</b>
                    </span>
                    <div className="gallery-open">VIEW STORY ↗</div>
                  </button>
                ),
            )}
          </div>
          {!d.gallery.some((g) => filter === 'All work' || g.category === filter) && (
            <div className="empty">
              <span>✧</span>
              <h3>A new story awaits.</h3>
              <p>Ask us about our {filter.toLowerCase()} photography.</p>
              <a
                className="textlink"
                href={wa('Hi, I would like to see your ' + filter + ' portfolio.')}
                target="_blank"
                rel="noreferrer"
              >
                EXPLORE WITH US ↗
              </a>
            </div>
          )}
        </section>

        <section className="section reveal" id="reels">
          <div className="section-head">
            <div>
              <div className="eyebrow">REELS / MOVING MOMENTS</div>
              <h2>
                Stories in <em>motion.</em>
              </h2>
            </div>
            <div className="section-side">
              <span className="little-star">✧</span>
              <p>
                Short-form films crafted for your
                <br />
                celebrations and social highlights.
              </p>
            </div>
          </div>

          {reels.length > 0 ? (
            <div className="reels-grid">
              {reels.map((v) => (
                <article className="reel-card" key={v.url}>
                  <div className="reel-video-wrap">
                    <video src={v.url} controls playsInline preload="metadata" />
                  </div>
                  <div className="reel-meta">
                    <small>{(v.category || 'REEL').toUpperCase()}</small>
                    <strong>{v.title}</strong>
                    {v.caption && <p>{v.caption}</p>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <span>✧</span>
              <h3>New reels coming soon.</h3>
              <p>Every collection includes a custom reel edited for your story.</p>
              <a
                className="textlink"
                href={wa('Hi Nimzara, I would like to see sample reels from your studio.')}
                target="_blank"
                rel="noreferrer"
              >
                REQUEST SAMPLE REELS ↗
              </a>
            </div>
          )}
        </section>

        <section className="story section reveal" id="story">
          <div className="story-art">
            <div className="orbit" />
            <span>◎</span>
            <h3>{d.name}</h3>
            <small>PHOTOGRAPHY & STUDIO</small>
            <em>{d.tagline}</em>
            <div className="art-corner">THE SIGNATURE OF A MEMORY</div>
          </div>
          <div>
            <div className="eyebrow">02 / THE HEART BEHIND THE ART</div>
            <h2>{d.intro}</h2>
            <p>{d.about}</p>
            <div className="story-values">
              <span>
                01 <b>Professional quality</b>
              </span>
              <span>
                02 <b>Creative editing</b>
              </span>
              <span>
                03 <b>Your moments, our passion</b>
              </span>
            </div>
            <button className="textlink" onClick={() => P(1)}>
              LET’S CREATE YOUR STORY ↗
            </button>
          </div>
        </section>

        <section className="section reveal" id="packages">
          <div className="section-head">
            <div>
              <div className="eyebrow">03 / SIGNATURE COLLECTIONS</div>
              <h2>
                An experience.
                <br />
                <em>Not just a photoshoot.</em>
              </h2>
            </div>
            <div className="section-side">
              <p>
                Beautifully considered.
                <br />
                Made for your moments.
              </p>
              <button className="textlink" onClick={() => C(true)}>
                COMPARE COLLECTIONS ↗
              </button>
            </div>
          </div>
          <div className="packages">
            {d.packages.map((p, i) => (
              <article className={'package ' + (i === 2 ? 'featured' : '')} key={i}>
                {i === 2 && <div className="best">✧ THE COMPLETE EXPERIENCE</div>}
                <div className="package-number">
                  0{i + 1}
                  <span>{['THE BEGINNING', 'A LITTLE MORE', 'THE FULL STORY'][i]}</span>
                </div>
                <div className="package-symbol">{['◇', '✧', '♔'][i]}</div>
                <h3>{p.name}</h3>
                <p className="package-desc">
                  {
                    [
                      'Your beautiful first chapter.',
                      'More moments. More to cherish.',
                      'For memories that deserve it all.',
                    ][i]
                  }
                </p>
                <div className="price">
                  <small>LKR</small> {Number(p.price).toLocaleString()}
                  <span>/ session</span>
                </div>
                <div className="package-line" />
                <ul>
                  <li>
                    <b>{p.photos}</b> professionally edited photos
                  </li>
                  {p.extra.split(' · ').map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                  <li>Creative editing & finishing</li>
                </ul>
                <button className={i === 2 ? 'gold' : 'outline'} onClick={() => P(i)}>
                  CHOOSE {p.name.toUpperCase()} <span>↗</span>
                </button>
                <small className="package-foot">A personal experience, from start to finish.</small>
              </article>
            ))}
          </div>
          <p className="note">
            A vision that’s uniquely yours?{' '}
            <a
              href={wa('Hi Nimzara, I would like to discuss a custom photography package.')}
              target="_blank"
              rel="noreferrer"
            >
              Let’s create a bespoke collection ↗
            </a>
          </p>
        </section>

        <section className="process section reveal">
          <div className="eyebrow">04 / EFFORTLESS FROM THE FIRST HELLO</div>
          <h2>
            You live the moment.
            <br />
            <em>We’ll keep it forever.</em>
          </h2>
          <div className="steps">
            {[
              ['Connect', 'Choose your collection and share your ideas with us.'],
              ['Create', 'We confirm the details and bring your session to life.'],
              ['Cherish', 'Your professionally edited memories, ready to relive.'],
            ].map(([title, copy], i) => (
              <div key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section faq reveal">
          <div>
            <div className="eyebrow">A FEW THINGS, BEAUTIFULLY CLEAR</div>
            <h2>
              Before we
              <br />
              <em>begin.</em>
            </h2>
            <p>
              Have another question?
              <br />
              <a
                href={wa('Hi Nimzara, I have a question about a session.')}
                target="_blank"
                rel="noreferrer"
              >
                We’re one message away ↗
              </a>
            </p>
          </div>
          <div>
            {faqs.map(([q, a], i) => (
              <div className="faq-item" key={q}>
                <button
                  aria-expanded={faq === i}
                  aria-controls={'answer-' + i}
                  onClick={() => Q(faq === i ? null : i)}
                >
                  {q}
                  <span>{faq === i ? '−' : '+'}</span>
                </button>
                <div
                  id={'answer-' + i}
                  aria-hidden={faq !== i}
                  className={'faq-answer ' + (faq === i ? 'expanded' : '')}
                >
                  <p>{a}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="contact section reveal" id="contact">
          <span className="contact-watermark" aria-hidden="true">
            N
          </span>
          <div className="eyebrow">YOUR STORY IS WORTH REMEMBERING</div>
          <h2>
            Let’s make
            <br />
            <em>something unforgettable.</em>
          </h2>
          <p>The next beautiful moment starts with hello.</p>
          <button className="gold" onClick={() => P(1)}>
            LET’S CREATE TOGETHER <span>↗</span>
          </button>
          <a className="phone" href={'tel:' + d.phone}>
            {d.phone}
          </a>
          <div className="contact-detail">
            NIMZARA PHOTOGRAPHY & STUDIO · {d.tagline.toUpperCase()}
          </div>
        </section>
      </main>

      <footer>
        <a className="brand" href="#home">
          ◎ {d.name.toUpperCase()}
        </a>
        <span>{d.tagline}</span>
        <small>
          © {new Date().getFullYear()} {d.name} Photography & Studio
        </small>
        <a href="/admin">Studio access ↗</a>
      </footer>

      <a
        className="floating-contact"
        href={wa('Hi Nimzara, I would like to plan a photoshoot.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Nimzara on WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.8L3 21l1.3-4.5A9 9 0 1 1 21 11.5Z" />
          <path d="M8 7c0 5 4 8 8 8l1-2-3-1-1 1c-2-1-3-2-3-3l1-1-1-2Z" />
        </svg>
        <span>LET’S TALK</span>
      </a>

      {modal && (
        <div className="modal-overlay" onClick={close}>
          <div
            className={light !== null ? 'modal lightbox-panel' : 'modal'}
            role="dialog"
            aria-modal="true"
            aria-label={
              light !== null
                ? 'Photo preview'
                : compare
                  ? 'Compare collections'
                  : 'Plan your session'
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button ref={closeRef} className="modal-close" aria-label="Close dialog" onClick={close}>
              ✕
            </button>
            {light !== null ? (
              <>
                <img src={d.gallery[light]?.url} alt={d.gallery[light]?.title} />
                <div className="lightbox-details">
                  <div>
                    <div className="eyebrow">{d.gallery[light]?.category}</div>
                    <h3>{d.gallery[light]?.title}</h3>
                  </div>
                  <div>
                    <button
                      aria-label="Previous photo"
                      onClick={() => L((light - 1 + d.gallery.length) % d.gallery.length)}
                    >
                      ←
                    </button>
                    <span>
                      {light + 1} / {d.gallery.length}
                    </span>
                    <button
                      aria-label="Next photo"
                      onClick={() => L((light + 1) % d.gallery.length)}
                    >
                      →
                    </button>
                  </div>
                </div>
              </>
            ) : compare ? (
              <>
                <div className="eyebrow">FIND YOUR PERFECT COLLECTION</div>
                <h2>
                  The finer <em>details.</em>
                </h2>
                <div className="compare-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Your experience</th>
                        {d.packages.map((p) => (
                          <th key={p.name}>
                            {p.name}
                            <small>LKR {p.price.toLocaleString()}</small>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Edited photographs</td>
                        {d.packages.map((p, i) => (
                          <td key={i}>{p.photos}</td>
                        ))}
                      </tr>
                      {['Custom reel for Facebook', 'Digital album', 'One framed photo'].map(
                        (v) => (
                          <tr key={v}>
                            <td>{v}</td>
                            {d.packages.map((p, i) => (
                              <td key={i}>
                                {p.extra.toLowerCase().includes(v.toLowerCase()) ? '✓' : '—'}
                              </td>
                            ))}
                          </tr>
                        ),
                      )}
                      <tr>
                        <td>Choose your collection</td>
                        {d.packages.map((p, i) => (
                          <td key={i}>
                            <button
                              className="outline"
                              onClick={() => {
                                C(false);
                                P(i);
                              }}
                            >
                              SELECT ↗
                            </button>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              chosen && (
                <>
                  <div className="eyebrow">LET’S BEGIN YOUR STORY</div>
                  <h2>
                    Your <em>{chosen.name}</em>
                    <br />
                    experience.
                  </h2>
                  <div className="booking-summary">
                    <span>{chosen.photos} edited photographs</span>
                    <strong>LKR {chosen.price.toLocaleString()}</strong>
                  </div>
                  <p>
                    Tell us a little about your plans. We’ll continue the conversation on WhatsApp.
                  </p>
                  <label>
                    Your name <span>(optional)</span>
                    <input
                      value={name}
                      onChange={(e) => N(e.target.value)}
                      placeholder="What should we call you?"
                      maxLength={100}
                    />
                  </label>
                  <div className="booking-fields">
                    <label>
                      Occasion
                      <select value={occasion} onChange={(e) => O(e.target.value)}>
                        {[
                          'Portrait session',
                          'Birthday',
                          'Wedding',
                          'Event',
                          'Other celebration',
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Preferred date <span>(optional)</span>
                      <input
                        type="date"
                        min={new Date().toLocaleDateString('en-CA')}
                        value={date}
                        onChange={(e) => D(e.target.value)}
                      />
                    </label>
                  </div>
                  <a
                    className="gold"
                    target="_blank"
                    rel="noreferrer"
                    href={wa(
                      `Hi Nimzara! ${name ? 'I’m ' + name + '. ' : ''}I’m interested in the ${chosen.name} collection (LKR ${chosen.price.toLocaleString()}) for a ${occasion.toLowerCase()}.${date ? ' Preferred date: ' + date + '.' : ''} Please let me know availability and the details.`,
                    )}
                  >
                    CONTINUE ON WHATSAPP <span>↗</span>
                  </a>
                  <small className="booking-note">
                    No account needed. Your date is confirmed personally by the studio.
                  </small>
                </>
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}
