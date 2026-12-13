import type React from "react";
import { useEffect, useState, type FormEvent } from "react";
import { projects } from "../data/projects";
import { site } from "../data/site";
import { usePrefs } from "../providers/Preferences";
import { Arrow } from "./Icon";
import { SectionHeader } from "./SectionHeader";
import { ContactScene } from "./ContactScene";
import { Shapes } from "./Shapes";

export function About() {
  const { t } = usePrefs();
  return (
    <section id="about" className="section has-shapes">
      <Shapes variant="about" />
      <div className="container split">
        <SectionHeader index={3} label={t.about.label} title={t.about.title} accent={t.about.titleAccent} after={t.about.titleB} />
        <div className="about-body" data-reveal>
          {t.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="label mono">{t.about.interestsLabel}</p>
          <ul className="pill-list">
            {t.about.interests.map((i) => (
              <li key={i} className="pill">{i}</li>
            ))}
          </ul>
          <p className="socials mono">
            <a href={site.github} target="_blank" rel="noreferrer">GitHub <Arrow dir="out" /></a>
            {site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow dir="out" /></a>}
          </p>
        </div>
      </div>
    </section>
  );
}

const projectTitle = (id: string) => projects.find((p) => p.id === id)?.title ?? id;
const isShown = (id: string) => !projects.find((p) => p.id === id)?.hidden;

export function Capabilities() {
  const { t } = usePrefs();
  return (
    <section id="capabilities" className="section has-shapes">
      <Shapes variant="capabilities" />
      <div className="container">
        <SectionHeader index={4} label={t.capabilities.label} title={t.capabilities.title} accent={t.capabilities.titleAccent} />
        <ul className="cap-grid">
          {t.capabilities.items.map((c, i) => (
            <li key={i} className="cap" data-reveal style={{ "--i": i } as React.CSSProperties}>
              <h3 className="h3">{c.title}</h3>
              <p className="muted">{c.body}</p>
              <ul className="pill-list">
                {c.tools.map((tool) => (
                  <li key={tool} className="pill">{tool}</li>
                ))}
              </ul>
              {c.projects.some(isShown) && (
                <p className="cap-used mono">
                  <span className="muted">{t.capabilities.usedIn}</span>
                  {c.projects.filter(isShown).map((id) => (
                    <a key={id} href={`#project-${id}`}>{projectTitle(id)}</a>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Education() {
  const { t } = usePrefs();
  return (
    <section id="education" className="section has-shapes">
      <Shapes variant="education" />
      <div className="container">
        <SectionHeader index={5} label={t.education.label} title={t.education.title} accent={t.education.titleAccent} />
        <ol className="timeline">
          {t.education.items.map((item, i) => (
            <li key={i} className="timeline-item" data-reveal style={{ "--i": i } as React.CSSProperties}>
              <p className="mono small">
                <span className="accent">{item.kind}</span>
                <br />
                {item.period}
              </p>
              <div>
                <h3 className="h3">{item.title}</h3>
                <p className="subtitle">{item.subtitle}</p>
                <p className="muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ContactForm() {
  const { t } = usePrefs();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "invalid">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const filled = ["name", "email", "message"].every((k) => String(data.get(k) ?? "").trim());
    if (!filled || !EMAIL_RE.test(String(data.get("email")))) return setState("invalid");
    setState("sending");
    try {
      const res = await fetch(site.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setState(res.ok ? "sent" : "error");
      if (res.ok) form.reset();
    } catch {
      setState("error");
    }
  }

  const message = { invalid: t.contact.required, sent: t.contact.sent, error: t.contact.error }[state as string];

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <p className="label mono">{t.contact.or}</p>
      <label>
        {t.contact.name}
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        {t.contact.email}
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        {t.contact.message}
        <textarea name="message" rows={4} required />
      </label>
      <button type="submit" className="btn btn-ghost" disabled={state === "sending"}>
        {state === "sending" ? t.contact.sending : t.contact.send}
      </button>
      <p role="status" className={`form-status${state === "sent" ? "" : " accent"}`}>{message}</p>
    </form>
  );
}

function LocalTime() {
  const { t, lang } = usePrefs();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  const time = new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: site.timeZone,
  }).format(now);
  return (
    <p className="contact-time">
      <span className="mono muted">{t.hero.localTime}</span>
      <span className="contact-clock">{time}</span>
      <span className="mono muted">{t.hero.location}</span>
    </p>
  );
}

export function Contact() {
  const { t } = usePrefs();
  return (
    <section id="contact" className="section contact has-shapes">
      <Shapes variant="contact" />
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-index mono">
            <span className="accent">06</span>
            <span>{t.contact.label}</span>
          </p>
          <h2 className="display section-title">
            {t.contact.titleA}{" "}
            <br />
            <em>{t.contact.titleAccent}</em>
          </h2>
        </header>
        <div className="contact-grid">
          <div className="contact-main" data-reveal>
            <p className="lead">{t.contact.lead}</p>
            <a href={`mailto:${site.email}`} className="btn btn-primary btn-lg">
              {t.contact.cta} <Arrow dir="out" />
            </a>
            {site.formEndpoint && <ContactForm />}
          </div>
          <aside className="contact-aside" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <ContactScene />
            <LocalTime />
            <p className="label mono">{t.contact.elsewhere}</p>
            <ul className="contact-links mono">
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              {site.linkedin && (
                <li><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow dir="out" /></a></li>
              )}
              <li><a href={site.github} target="_blank" rel="noreferrer">GitHub <Arrow dir="out" /></a></li>
              {site.cv && (
                <li><a href={site.cv} download>{t.hero.cv} <Arrow dir="down" /></a></li>
              )}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = usePrefs();
  return (
    <footer className="footer">
      <div className="container footer-inner mono">
        <span>© 2026 · {t.footer.rights}</span>
        <a href="#intro">{t.footer.top} <Arrow dir="up" /></a>
      </div>
    </footer>
  );
}
