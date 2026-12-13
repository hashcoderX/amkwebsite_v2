import Image from "next/image";
import { moreRanges, productsIntro } from "@/content/site";
import { ProductCatalogue } from "./product-catalogue";
import { Container, Eyebrow, SectionTitle } from "./ui";

export function ProductsSection() {
  return (
    <section
      id="products"
      aria-labelledby="products-title"
      className="scroll-mt-16 bg-white py-24 md:py-32"
    >
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>{productsIntro.kicker}</Eyebrow>
          <SectionTitle id="products-title" className="text-ink">
            {productsIntro.title}
          </SectionTitle>
          <p className="mt-5 text-lg leading-relaxed text-ink/70">{productsIntro.text}</p>
        </div>

        <ProductCatalogue />

        <section aria-labelledby="more-ranges" className="mt-20">
          <h3 id="more-ranges" className="font-display text-2xl text-ink md:text-3xl">
            Also in the range
          </h3>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {moreRanges.map((group) => (
              <li
                key={group.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white sm:flex-row"
              >
                <div className="relative aspect-[3/2] shrink-0 sm:aspect-auto sm:w-[45%]">
                  <Image
                    src={group.image}
                    alt={`AMK ${group.name}: ${group.products.join(", ")}`}
                    fill
                    sizes="(min-width: 640px) 260px, 100vw"
                    className="object-contain p-2"
                  />
                </div>
                <div className="border-t border-ink/5 p-6 sm:border-t-0 sm:border-l">
                  <h4 className="font-display text-xl text-ink">{group.name}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">
                    {group.products.join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-16 rounded-3xl bg-paper p-8 md:p-10">
          <h3 className="font-display text-2xl text-ink">All categories</h3>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="All AMK product categories">
            {productsIntro.allCategories.map((category) => (
              <li
                key={category}
                className="rounded-full border border-ink/15 bg-white px-4 py-1.5 text-sm text-ink/80"
              >
                {category}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
            >
              Talk to our export team
            </a>
            <p className="text-sm text-ink/60">
              Ask for the full product list, pack sizes and export terms.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
