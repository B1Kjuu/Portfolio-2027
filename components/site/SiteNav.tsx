import Link from "next/link";
import "./site.css";
import EmailLink from "./EmailLink";

// Shared top bar for the two inner worlds. `side` picks the palette and which
// world the switch link crosses over to.
export default function SiteNav({ side, about = false, contact = false }: { side: "tech" | "edit"; about?: boolean; contact?: boolean }) {
  const other = side === "tech" ? { href: "/editor", label: "Cut" } : { href: "/tech", label: "Build" };
  return (
    <header className={`sn sn-${side}`}>
      <Link href="/" className="sn-mark">b1kjuu</Link>
      <nav className="sn-links" aria-label="Main">
        {about ? (
          <>
            <Link href="/tech">Build</Link>
            <Link href="/editor">Cut</Link>
          </>
        ) : (
          <>
            <Link href={other.href}>{other.label}</Link>
            <span className="sn-about">
              <Link href="/about">About</Link>
              {!contact && <AboutDoodle />}
            </span>
          </>
        )}
        <a className="sn-resume" href="/GUSI_RESUME.pdf" target="_blank" rel="noreferrer">Resume</a>
        <EmailLink className="sn-extra" />
        <a className="sn-extra" href="https://www.instagram.com/b1kjuu.studio/" target="_blank" rel="noreferrer">Instagram</a>
        <a className="sn-book" href="https://calendly.com/joebeckgusi/30min" target="_blank" rel="noreferrer">Book a call</a>
        <Link className="sn-contact" href="/contact" aria-current={contact ? "page" : undefined}>Contact</Link>
      </nav>
    </header>
  );
}

// The band at the foot of each world that crosses over to the other one.
export function CrossOver({ to }: { to: "tech" | "edit" }) {
  const tech = to === "tech";
  return (
    <Link href={tech ? "/tech" : "/editor"} className={`xo xo-${to}`}>
      <span className="xo-word">
        {tech ? "Build" : "Cut"}
        <span className="xo-dot">.</span>
      </span>
      <span className="xo-go">
        {tech ? "See the builds" : "Watch the edits"}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}

// Closing call to action; the copy differs per world, the action is the same.
export function ContactBand({ title, body }: { title: string; body: string }) {
  return (
    <section className="cb" aria-labelledby="cb-title">
      <h2 id="cb-title">{title}</h2>
      <div className="cb-side">
        <p>{body}</p>
        <div className="cb-acts">
          <Link className="cb-main" href="/contact">
            Get in touch
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <a className="cb-alt" href="https://calendly.com/joebeckgusi/30min" target="_blank" rel="noreferrer">Book a 30-minute call</a>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ side }: { side: "tech" | "edit" }) {
  return (
    <footer className={`sf sf-${side}`}>
      <span>Joebeck Andrew Gusi</span>
      <span className="sf-links">
        <a href="/GUSI_RESUME.pdf" target="_blank" rel="noreferrer">Resume</a>
        <Link href="/about">About</Link>
        <a href="https://github.com/B1Kjuu" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/gusi-joebeck-andrew" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="https://www.facebook.com/b1kjuu" target="_blank" rel="noreferrer">Facebook</a>
        <a href="https://www.instagram.com/b1kjuu.studio/" target="_blank" rel="noreferrer">Instagram</a>
        <EmailLink />
        <a href="https://calendly.com/joebeckgusi/30min" target="_blank" rel="noreferrer">Book a call</a>
      </span>
    </footer>
  );
}

// Hand-drawn arrow that loops up to About on the Cut and Build pages: it draws itself,
// holds, fades and starts again. Decorative only; the About link itself is the way in.
// Cut on desktop: the note sits down and to the left. Build (its title fills the left) and
// phones: the note sits down and to the right, clear of the big page title.
function AboutDoodle() {
  return (
    <>
      <svg className="ab-doodle ab-desk" viewBox="0 0 250 150" fill="none" aria-hidden>
        <path
          className="ab-line"
          d="M108 118 C 140 124, 176 114, 182 88 C 187 66, 163 60, 157 75 C 151 91, 182 99, 204 76 C 219 60, 225 36, 226 12"
          pathLength={100}
        />
        <path className="ab-head" d="M215 23 L226 8 L237 23" pathLength={100} />
        <text className="ab-note" x="2" y="140">psst, get to know me</text>
      </svg>
      <svg className="ab-doodle ab-mob" viewBox="0 0 190 124" fill="none" aria-hidden>
        <path
          className="ab-line"
          d="M108 90 C 112 66, 88 58, 80 68 C 72 80, 96 86, 96 62 C 96 40, 66 28, 53 12"
          pathLength={100}
        />
        <path className="ab-head" d="M47 25 L52 9 L66 16" pathLength={100} />
        <text className="ab-note" x="36" y="116">psst, get to know me</text>
      </svg>
    </>
  );
}
