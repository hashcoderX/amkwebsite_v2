import Image from "next/image";
import { founder } from "@/content/site";
import { Container, Eyebrow, SectionTitle } from "./ui";

export function FounderSection() {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-title"
      className="scroll-mt-16 bg-paper py-24 md:py-32"
    >
      <Container>
        <div className="grid items-start gap-12 md:grid-cols-[minmax(0,20rem)_1fr] lg:gap-20">
          <figure className="mx-auto w-full max-w-xs md:sticky md:top-24">
            <div className="overflow-hidden rounded-3xl bg-white">
              <Image
                src={founder.photo.src}
                alt={`${founder.name}, ${founder.role} of AMK`}
                width={founder.photo.width}
                height={founder.photo.height}
                sizes="(min-width: 768px) 320px, 80vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-4 text-center md:text-left">
              <span className="block font-display text-xl text-ink">{founder.name}</span>
              <span className="text-sm text-ink/60">{founder.role}</span>
            </figcaption>
          </figure>

          <div>
            <Eyebrow>{founder.kicker}</Eyebrow>
            <SectionTitle id="leadership-title" className="text-ink">
              A little bit of home for Sri Lankans abroad.
            </SectionTitle>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/75">
              {founder.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
