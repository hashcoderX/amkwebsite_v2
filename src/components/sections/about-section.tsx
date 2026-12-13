import { company, story } from "@/content/site";
import { Container, Eyebrow, SectionTitle } from "./ui";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-16 bg-paper py-24 md:py-32"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <Eyebrow>{story.kicker}</Eyebrow>
            <SectionTitle id="about-title" className="text-ink">
              {story.title}
            </SectionTitle>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-ink/75">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-4">
          {story.facts.map((fact) => (
            <div key={fact.label} className="bg-white/70 px-6 py-8">
              <dt className="text-sm text-ink/60">{fact.label}</dt>
              <dd className="mt-2 font-display text-3xl text-ink md:text-4xl">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-center">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-ink/60">
            Exported to
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="Export markets">
            {company.markets.map((market) => (
              <li
                key={market}
                className="rounded-full border border-ink/15 bg-white/60 px-4 py-1.5 text-sm text-ink/80"
              >
                {market}
              </li>
            ))}
            <li className="px-2 py-1.5 text-sm text-ink/60">and other markets</li>
          </ul>
        </div>
      </Container>
    </section>
  );
}
