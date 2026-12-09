import type { ReactElement } from "react";
import { projects, type Project } from "../data/projects";
import { usePrefs } from "../providers/Preferences";
import { Arrow } from "./Icon";
import { SectionHeader } from "./SectionHeader";

/**
 * One line drawing per project showing how it works. Drawn on a 320×200 grid,
 * white strokes on a fixed dark cover, with red reserved for the one part that matters.
 */
const DIAGRAMS: Record<Project["id"], ReactElement> = {
  // Ticket goes to the model; the model's guess and the agent's decision are stored apart.
  triagedesk: (
    <>
      <rect x="24" y="82" width="56" height="36" />
      <text x="52" y="104">TICKET</text>
      <path d="M80 100h40" />
      <rect x="120" y="76" width="72" height="48" />
      <text x="156" y="104">MODEL</text>
      <path d="M192 92l40-34M192 108l40 34" />
      <rect x="232" y="40" width="64" height="32" />
      <text x="264" y="60">GUESS</text>
      <rect x="232" y="128" width="64" height="32" className="hot" />
      <text x="264" y="148" className="on-hot">AGENT</text>
      <path d="M264 72v56" className="dash" />
    </>
  ),
  // Three cameras look at one body; the joints are rebuilt in 3D.
  "v-aim": (
    <>
      <path d="M36 40l124 60M36 160l124-60M284 40l-124 60" className="dash" />
      <path d="M24 32h20v16H24zM24 152h20v16H24zM276 32h20v16h-20z" />
      <path d="M160 70v50M160 120l-18 40M160 120l18 40M160 84l-26 24M160 84l26 24" />
      <circle cx="160" cy="60" r="10" />
      <rect x="155" y="95" width="10" height="10" className="hot" />
    </>
  ),
  // A usage series with a threshold line; the latest reading is marked.
  appmeter: (
    <>
      <path d="M24 168h272M24 168V32" />
      <path d="M24 80h272" className="dash" />
      <path d="M24 140l32-12 32 18 32-40 32 10 32-34 32 22 32-30 32 6" />
      <rect x="275" y="83" width="10" height="10" className="hot" />
      <text x="56" y="70">LIMIT</text>
    </>
  ),
  // Chemical measurements go through the model to one quality score.
  "wine-quality": (
    <>
      <path d="M24 60h72M24 100h72M24 140h72" />
      <text x="60" y="52">ACIDITY</text>
      <text x="60" y="92">SUGAR</text>
      <text x="60" y="132">DENSITY</text>
      <path d="M96 60l44 36M96 100h44M96 140l44-36" />
      <rect x="140" y="76" width="84" height="48" />
      <text x="182" y="104">XGBOOST</text>
      <path d="M224 100h32" />
      <rect x="256" y="84" width="40" height="32" className="hot" />
      <text x="276" y="104" className="on-hot">SCORE</text>
    </>
  ),
  // Three tables joined by keys: the session table links students to tutors.
  "hcmut-tutor": (
    <>
      <rect x="24" y="44" width="80" height="112" />
      <path d="M24 68h80" />
      <text x="64" y="61">STUDENT</text>
      <rect x="120" y="64" width="80" height="72" className="hot-stroke" />
      <path d="M120 88h80" className="hot-stroke" />
      <text x="160" y="81">SESSION</text>
      <rect x="216" y="44" width="80" height="112" />
      <path d="M216 68h80" />
      <text x="256" y="61">TUTOR</text>
      <path d="M104 104h16M200 104h16" />
    </>
  ),
};

function Cover({ project, index }: { project: Project; index: number }) {
  return (
    <div className="cover" aria-hidden="true">
      <span className="cover-index mono">{String(index + 1).padStart(2, "0")}</span>
      <svg className="cover-diagram" viewBox="0 0 320 200">
        {DIAGRAMS[project.id]}
      </svg>
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { t } = usePrefs();
  const copy = t.projects[project.id];
  const external = project.links?.demo ?? project.links?.github;
  const href = external ?? "#contact";

  return (
    <li id={`project-${project.id}`} className={`card card-${project.size}`} data-reveal data-cursor="project">
      <a href={href} {...(external && { target: "_blank", rel: "noreferrer" })} className="card-inner">
        <Cover project={project} index={index} />
        <div className="card-body">
          <div className="card-top mono">
            <span className="accent">{copy.category}</span>
            <span>{project.year}</span>
          </div>
          <h3 className="h3">{project.title}</h3>
          <p className="muted">{copy.description}</p>
          <p className="tags mono">{project.technologies.join(" · ")}</p>
          <p className="card-link mono">
            {project.links?.demo ? t.work.demo : project.links?.github ? t.work.code : t.work.soon}
            <Arrow dir={external ? "out" : "right"} />
          </p>
        </div>
      </a>
    </li>
  );
}

export function Work() {
  const { t } = usePrefs();
  return (
    <section id="work" className="section">
      <div className="container">
        <SectionHeader index={2} label={t.work.label} title={t.work.title} accent={t.work.titleAccent} lead={t.work.lead} />
        <ul className="project-grid">
          {projects
            .filter((p) => p.featured)
            .map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
        </ul>
      </div>
    </section>
  );
}
