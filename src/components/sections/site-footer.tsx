import Image from "next/image";
import { company, contact, navigation } from "@/content/site";
import { Container } from "./ui";

export function SiteFooter() {
  return (
    <footer className="bg-ink py-16 text-paper/75">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Image
              src={company.logo.src}
              alt="AMK, since 1989"
              width={company.logo.width}
              height={company.logo.height}
              className="h-14 w-auto rounded-md"
            />
            <p className="mt-5 max-w-xs leading-relaxed">{company.tagline}</p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/55">
              AMK was founded in the year {company.founded}. It later became {company.name} when
              incorporated as a limited liability company on {company.incorporated}.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-paper/50">
              Explore
            </p>
            <ul className="mt-4 space-y-2">
              {navigation.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-paper">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-paper/50">
              Contact
            </p>
            <address className="mt-4 space-y-1 not-italic">
              {contact.address.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <p className="mt-4 space-y-1">
              {contact.phones.map((phone) => (
                <a key={phone.href} href={phone.href} className="block hover:text-paper">
                  {phone.label}
                </a>
              ))}
              <a href={`mailto:${contact.email}`} className="block hover:text-paper">
                {contact.email}
              </a>
              <a
                href={contact.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-paper"
              >
                Facebook
              </a>
            </p>
          </div>
        </div>

        <p className="mt-14 border-t border-paper/10 pt-6 text-sm text-paper/45">
          © {company.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
