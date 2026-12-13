import Image from "next/image";
import { company, factory } from "@/content/site";
import { Container, Eyebrow, SectionTitle } from "./ui";

export function FactorySection() {
  return (
    <section
      id="factory"
      aria-labelledby="factory-title"
      className="scroll-mt-16 bg-ink py-24 text-paper md:py-32"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <Eyebrow className="text-[#e0a46b]">{factory.kicker}</Eyebrow>
            <SectionTitle id="factory-title" className="text-paper">
              {factory.title}
            </SectionTitle>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-paper/75">
            {factory.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            <ul className="flex flex-wrap gap-2 pt-2" aria-label="Certifications">
              {company.certifications.map((cert) => (
                <li
                  key={cert}
                  className="rounded-full border border-paper/25 px-4 py-1.5 text-sm font-medium text-paper"
                >
                  {cert}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-16 grid auto-rows-[14rem] grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[17rem] lg:grid-cols-3">
          {factory.photos.map((photo) => {
            const span =
              "wide" in photo && photo.wide
                ? "sm:col-span-2"
                : "full" in photo && photo.full
                  ? "lg:col-span-3"
                  : "";
            return (
              <li key={photo.src} className={`group relative overflow-hidden rounded-2xl ${span}`}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={
                    span
                      ? "(min-width: 1024px) 760px, (min-width: 640px) 100vw, 100vw"
                      : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-5 pb-4 pt-10 text-sm font-medium text-white">
                  {photo.caption}
                </span>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
