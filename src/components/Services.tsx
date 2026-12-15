import type React from "react";
import { useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { usePrefs } from "../providers/Preferences";
import { Arrow } from "./Icon";
import { SectionHeader } from "./SectionHeader";

function Check() {
  return (
    <svg className="icon svc-check" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}

/** Same native <dialog> setup as the project modal; the switch swaps the plan in place. */
function ServiceModal({ index, onSwitch, onClose }: { index: number; onSwitch: (i: number) => void; onClose: () => void }) {
  const { t } = usePrefs();
  const s = t.services;
  const plan = s.plans[index];
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    window.dispatchEvent(new Event("modal-open"));
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [index]);

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(plan.mailSubject)}&body=${encodeURIComponent(s.mailBody)}`;

  return (
    <dialog
      ref={ref}
      className="modal svc-modal"
      aria-labelledby="svc-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="svc-modal-head">
        <div className="svc-switch" role="group" aria-label={s.switchLabel} style={{ "--at": index } as React.CSSProperties}>
          <span className="svc-switch-thumb" aria-hidden="true" />
          {s.plans.map((p, i) => (
            <button key={p.id} type="button" className="mono" aria-pressed={i === index} onClick={() => onSwitch(i)}>
              {p.name}
            </button>
          ))}
        </div>
        <button type="button" className="svc-close" onClick={onClose} aria-label={s.close} autoFocus>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>

      {/* Keyed by plan so the entrance replays on every switch. */}
      <div key={plan.id} className="svc-modal-body">
        <header className="svc-intro">
          <h3 className="h1" id="svc-title">{plan.name}</h3>
          <p className="lead">{plan.tagline}</p>
        </header>

        <section className="svc-row">
          <h4 className="svc-h">{s.whatLabel}</h4>
          <p className="svc-copy">{plan.description}</p>
        </section>

        <section className="svc-row">
          <h4 className="svc-h">{s.fitLabel}</h4>
          <ul className="svc-list">
            {plan.fit.map((f) => (
              <li key={f}><Check />{f}</li>
            ))}
          </ul>
        </section>

        <section className="svc-row">
          <h4 className="svc-h">{s.includesLabel}</h4>
          <ul className="svc-list">
            {plan.includes.map((f) => (
              <li key={f}><Check />{f}</li>
            ))}
          </ul>
        </section>

        <section className="svc-row">
          <h4 className="svc-h">{s.stackLabel}</h4>
          <dl className="svc-stack">
            {plan.stack.map((g) => (
              <div key={g.group}>
                <dt className="mono muted">{g.group}</dt>
                <dd className="pill-list">
                  {g.items.map((it) => (
                    <span key={it} className="pill">{it}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="svc-row">
          <h4 className="svc-h">{s.timelineLabel}</h4>
          <div>
            <ol className="svc-pipeline" style={{ "--n": plan.steps.length } as React.CSSProperties}>
              {plan.steps.map((step, i) => (
                <li key={step.title} className="svc-step" style={{ "--i": i } as React.CSSProperties}>
                  <span className="svc-node" aria-hidden="true">{i + 1}</span>
                  <div>
                    <p className="svc-step-head">
                      <strong>{step.title}</strong>
                      <span className="mono muted">{step.time}</span>
                    </p>
                    <ul className="svc-points">
                      {step.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
            <p className="svc-total">
              <span className="mono muted">{s.total}</span>
              <strong>{plan.duration}</strong>
            </p>
          </div>
        </section>

        <section className="svc-row svc-cost">
          <h4 className="svc-h">{s.costLabel}</h4>
          <div className="svc-cost-body">
            <div>
              <p className="svc-price">{s.price}</p>
              <p className="muted">{s.priceNote}</p>
            </div>
            <a className="btn btn-primary btn-lg" href={mailto}>
              {s.mail} <Arrow dir="out" />
            </a>
          </div>
        </section>
      </div>
    </dialog>
  );
}

export function Services() {
  const { t } = usePrefs();
  const s = t.services;
  const [open, setOpen] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const close = () => {
    setOpen(null);
    trigger.current?.focus();
  };

  return (
    <section id="services" className="section">
      <div className="container">
        <SectionHeader index={6} label={s.label} title={s.title} accent={s.titleAccent} lead={s.lead} />
        <ul className="svc-grid">
          {s.plans.map((p, i) => (
            <li key={p.id} className={`svc-card${i === 1 ? " is-featured" : ""}`} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                className="svc-card-inner"
                aria-haspopup="dialog"
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setOpen(i);
                }}
              >
                <h3 className="svc-name">{p.name}</h3>
                <p className="svc-tagline">{p.tagline}</p>
                <ul className="svc-list">
                  {p.features.map((f) => (
                    <li key={f}><Check />{f}</li>
                  ))}
                </ul>
                <dl className="svc-facts">
                  <div>
                    <dt className="mono">{s.total}</dt>
                    <dd>{p.duration}</dd>
                  </div>
                  <div>
                    <dt className="mono">{s.costLabel}</dt>
                    <dd>{s.price}</dd>
                  </div>
                </dl>
                <span className="svc-cta mono">
                  {s.details} <Arrow dir="right" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {open !== null && <ServiceModal index={open} onSwitch={setOpen} onClose={close} />}
      </div>
    </section>
  );
}
