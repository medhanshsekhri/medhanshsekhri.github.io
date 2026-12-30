import type { Project, ProjectIssue, ProjectScenario } from "@/lib/projects";
import {
  HallwayDiagram,
  OpenSideDiagram,
  SurpriseBoxDiagram,
} from "./RoverDiagrams";

const DIAGRAMS = {
  hallway: HallwayDiagram,
  "open-side": OpenSideDiagram,
  "surprise-box": SurpriseBoxDiagram,
} as const;

export function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mt-16 mb-6">
      <h2 className="font-display font-semibold text-text text-3xl md:text-[34px] leading-tight">
        {title}
        <span className="text-accent">.</span>
      </h2>
      {sub && (
        <p className="font-body text-sm md:text-[15px] text-muted leading-relaxed mt-2 max-w-xl">
          {sub}
        </p>
      )}
    </div>
  );
}

/** Draft placeholder. Dashed so it can't be mistaken for finished content. */
export function Gap({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={`flex items-center justify-center text-center px-5 rounded-lg border border-dashed border-accent bg-surface font-body text-sm text-muted ${className ?? ""}`}
    >
      {label}
    </div>
  );
}

export function ScenariosSection({ scenarios }: { scenarios: ProjectScenario[] }) {
  return (
    <section>
      <SectionHeading
        title="Three problems it has to solve"
        sub="Finding its way, making a choice, and reacting to something it didn’t expect."
      />
      <div className="grid md:grid-cols-3 gap-3.5">
        {scenarios.map((s) => {
          const Diagram = DIAGRAMS[s.diagram];
          return (
            <article
              key={s.title}
              className="rounded-lg overflow-hidden border border-border bg-surface"
            >
              <Diagram />
              <div className="p-5 border-t border-border">
                <p className="font-body text-[13px] text-accent mb-1">{s.kind}</p>
                <h3 className="font-display font-semibold text-text text-[23px] leading-tight mb-2">
                  {s.title}
                </h3>
                <p className="font-body text-sm text-muted leading-relaxed">{s.body}</p>
                {s.result && (
                  <p className="font-body text-[13px] font-semibold text-text leading-relaxed mt-3">
                    {s.result}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function IssuesSection({ issues }: { issues: ProjectIssue[] }) {
  return (
    <section>
      <SectionHeading
        title="What went wrong, and what fixed it"
        sub="Earlier versions failed in four main ways. Each fix is shown with the part of the code that does it."
      />
      {issues.map((issue) => (
        <article key={issue.title} className="py-7 border-t border-border">
          <h3 className="font-display font-semibold text-text text-[25px] leading-tight mb-4">
            {issue.title}
          </h3>
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-5 items-start">
            <div className="font-body text-sm text-muted leading-relaxed">
              <p className="text-[13px] font-semibold text-text mb-1">What went wrong</p>
              <p className="mb-4">{issue.problem}</p>
              <p className="text-[13px] font-semibold text-accent mb-1">What fixed it</p>
              <p>{issue.fix}</p>
            </div>
            <figure className="min-w-0 rounded-lg overflow-hidden border border-border bg-surface">
              <figcaption className="px-4 py-2 border-b border-border font-mono text-xs text-muted">
                {issue.source}
              </figcaption>
              <pre
                tabIndex={0}
                aria-label={`Code from ${issue.source}`}
                className="px-4 py-3.5 overflow-x-auto font-mono text-xs leading-relaxed text-text"
              >
                {issue.code}
              </pre>
            </figure>
          </div>
        </article>
      ))}
    </section>
  );
}

export function SpecsSection({ specs }: { specs: NonNullable<Project["specs"]> }) {
  return (
    <section>
      <SectionHeading title="Specs" />
      <dl className="grid md:grid-cols-2 gap-x-8 font-body text-sm">
        {specs.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-5 py-3 border-t border-border"
          >
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="text-right text-text">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function LimitsSection({ limits }: { limits: string[] }) {
  return (
    <section>
      <SectionHeading title="Still to fix" />
      <ul className="list-disc pl-5 space-y-2 font-body text-sm text-muted leading-relaxed">
        {limits.map((limit) => (
          <li key={limit}>{limit}</li>
        ))}
      </ul>
    </section>
  );
}
