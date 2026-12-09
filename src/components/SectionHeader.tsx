type Props = {
  index: number;
  label: string;
  title: string;
  accent: string;
  /** Text after the accent word, if any. */
  after?: string;
  lead?: string;
};

/** Swiss-style header: the section number sits in its own margin column beside the title. */
export function SectionHeader({ index, label, title, accent, after, lead }: Props) {
  return (
    <header className="section-header" data-reveal>
      <p className="section-index mono">
        <span className="accent">{String(index).padStart(2, "0")}</span>
        <span>{label}</span>
      </p>
      <div className="section-title">
        <h2 className="h1">
          {title} <em>{accent}</em>
          {after && <> {after}</>}
        </h2>
        {lead && <p className="lead muted">{lead}</p>}
      </div>
    </header>
  );
}
