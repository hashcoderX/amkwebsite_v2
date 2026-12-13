import { company, contact, enquiry } from "@/content/site";
import { ContactForm } from "./contact-form";
import { Container, Eyebrow, SectionTitle } from "./ui";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-16 bg-paper py-24 md:py-32"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <Eyebrow>{enquiry.kicker}</Eyebrow>
            <SectionTitle id="contact-title" className="text-ink">
              {enquiry.title}
            </SectionTitle>
            <p className="mt-5 text-lg leading-relaxed text-ink/70">{enquiry.text}</p>

            <dl className="mt-10 space-y-6 text-ink">
              <div>
                <dt className="text-sm text-ink/55">Company</dt>
                <dd className="mt-1 font-medium">{company.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink/55">Address</dt>
                <dd className="mt-1">
                  <address className="not-italic">
                    {contact.address.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <a
                    href={contact.map.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm text-accent underline-offset-4 hover:underline"
                  >
                    Open in Google Maps
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink/55">Telephone</dt>
                <dd className="mt-1 flex flex-col">
                  {contact.phones.map((phone) => (
                    <a key={phone.href} href={phone.href} className="hover:text-accent">
                      {phone.label}
                    </a>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink/55">Fax</dt>
                <dd className="mt-1">{contact.fax}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink/55">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${contact.email}`} className="hover:text-accent">
                    {contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink/55">Social</dt>
                <dd className="mt-1">
                  <a
                    href={contact.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent"
                  >
                    AMK on Facebook
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-ink/10 bg-white/70 p-6 md:p-8">
              <ContactForm to={contact.email} />
            </div>
            <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
              <iframe
                src={contact.map.embed}
                title="Map: AMK Food Export, Katuwana Industrial Zone, Homagama"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                // The map may run its own scripts and open Google Maps in a new tab, but may
                // not navigate this page away or open forms or downloads on it.
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                className="block h-72 w-full border-0"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
