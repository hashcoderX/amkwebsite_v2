import { ScrollVideo, ScrollVideoBeat } from "@/components/scroll-video";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact-section";
import { FactorySection } from "@/components/sections/factory-section";
import { FounderSection } from "@/components/sections/founder-section";
import { ProductsSection } from "@/components/sections/products-section";
import { ProductTour } from "@/components/product-tour/ProductTour";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/site-header";
import { showcase } from "@/config/showcase";
import { company, contact, founder } from "@/content/site";

/** Structured company details for search engines (schema.org). */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  alternateName: "AMK Foods",
  foundingDate: String(company.founded),
  founder: { "@type": "Person", name: founder.name.replace(/^Mr\.\s*/, "") },
  email: contact.email,
  telephone: contact.phones.map((phone) => phone.href.replace("tel:", "")),
  faxNumber: contact.fax,
  address: {
    "@type": "PostalAddress",
    streetAddress: contact.address.street,
    addressLocality: contact.address.locality,
    addressCountry: contact.address.country,
  },
  sameAs: [contact.facebook],
};

/**
 * Shared placement for overlay copy: centred between the two videos in landscape, above them in
 * portrait. The landscape column width and heading size follow the gap between the videos,
 * about 92vw − 99lvh + 4rem (see config/showcase.ts).
 */
const beatLayout =
  "flex justify-center px-6 text-center portrait:pt-[4.5rem] landscape:items-center landscape:pt-16";
const beatBody =
  "max-w-md portrait:max-w-lg " +
  "landscape:max-w-[min(36rem,max(17rem,calc(92vw_-_99lvh_+_1rem)))]";
const eyebrow =
  "mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-accent";
const heading =
  "text-balance font-display text-[clamp(1.85rem,8vw,3.25rem)] leading-[1.02] tracking-tight text-ink " +
  "landscape:text-[clamp(1.75rem,calc((92vw_-_99lvh_+_4rem)*0.14),4.5rem)] [@media(max-height:480px)]:text-3xl";
const lede =
  "mt-3 text-balance text-[clamp(0.875rem,3.6vw,1.125rem)] leading-snug text-ink/75 " +
  "landscape:mt-4 landscape:text-lg landscape:leading-relaxed [@media(max-height:480px)]:hidden";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />
      <main className="flex-1">
        <ScrollVideo id="story" label="AMK Original Kithul Treacle and the AMK range" {...showcase}>
          <ScrollVideoBeat from={0} to={0.16} className={beatLayout}>
            <div className={beatBody}>
              <p className={eyebrow}>Since {company.founded} · Sri Lanka</p>
              <h1 className={heading}>
                AMK Original
                <br />
                Kithul Treacle
              </h1>
              <p className={lede}>{company.tagline} Scroll to pour.</p>
              <p
                aria-hidden="true"
                className="mt-10 hidden flex-col items-center gap-3 text-xs uppercase tracking-[0.24em] text-ink/50 landscape:flex"
              >
                <span className="block h-8 w-px animate-pulse bg-ink/40" />
                Scroll
              </p>
            </div>
          </ScrollVideoBeat>

          <ScrollVideoBeat from={0.3} to={0.46} className={beatLayout}>
            <div className={beatBody}>
              <p className={eyebrow}>100% natural ingredients</p>
              <h2 className={heading}>Preservative-free, by tradition.</h2>
              <p className={lede}>
                AMK prepares preservative-free bottled delicacies, locking in the flavor of 100%
                natural ingredients.
              </p>
            </div>
          </ScrollVideoBeat>

          <ScrollVideoBeat from={0.58} to={0.74} className={beatLayout}>
            <div className={beatBody}>
              <p className={eyebrow}>Shake well before use</p>
              <h2 className={heading}>Open. Tilt. Pour.</h2>
              <p className={lede}>Refrigerate after opening.</p>
            </div>
          </ScrollVideoBeat>

          <ScrollVideoBeat from={0.88} to={1} className={beatLayout}>
            <div className={beatBody}>
              <p className={eyebrow}>325 ml · 725 ml</p>
              <h2 className={heading}>{company.slogan}.</h2>
              <div className="mt-5 flex flex-wrap justify-center gap-3 landscape:mt-8 [@media(max-height:480px)]:mt-4">
                <a
                  href="#products"
                  className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
                >
                  Explore products
                </a>
                <a
                  href="#contact"
                  className="rounded-full border border-ink/20 bg-paper/40 px-6 py-3 text-sm font-medium text-ink backdrop-blur transition-colors hover:border-ink/50"
                >
                  Contact us
                </a>
              </div>
            </div>
          </ScrollVideoBeat>
        </ScrollVideo>

        <AboutSection />
        <ProductTour />
        <ProductsSection />
        <FounderSection />
        <FactorySection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
