# Security

Security review of the AMK Food Export website (this Next.js project), with what was found,
what was fixed, and what still has to be done where the site is hosted.

- **Reviewed:** 13 December 2026
- **Versions:** Next.js 16.5.1, React 19.3.1, Node.js 24.8.0
- **Scope:** this project's code and configuration, its dependencies, the files it serves, and
  how it is exposed on this development PC (XAMPP). Other sites in `C:\xampp\htdocs` were not
  reviewed. Notes on them are under [Outside this project](#outside-this-project).

## Summary

The site is a single static page. It has no server code: no API routes, server actions,
database, login, cookies or stored user data. That leaves little to attack in the application.
The serious problem was the **PC it was being developed on**: XAMPP's Apache served the whole
project folder to the network, including the git history and all source code. That is fixed.
Browser security headers, limits on the image optimizer and a few smaller items were also added.

| #   | Finding                                                            | Severity | Status          |
| --- | ------------------------------------------------------------------ | -------- | --------------- |
| 1   | Apache published the whole project folder (source, `.git`, build) | High     | Fixed           |
| 2   | Dev server listened on every network interface                     | Medium   | Fixed           |
| 3   | No browser security headers (clickjacking, sniffing, framing)      | Medium   | Fixed           |
| 4   | Image optimizer could be made to process arbitrary variants        | Medium   | Fixed           |
| 5   | Unused source files publicly downloadable from `public/`           | Low      | Fixed           |
| 6   | `X-Powered-By: Next.js` header announced the framework             | Low      | Fixed           |
| 7   | Google Maps iframe had no sandbox                                  | Low      | Fixed           |
| 8   | Contact form fields had no length limits                           | Low      | Fixed           |
| 9   | Company email address visible to harvesting bots                   | Low      | Accepted (note) |
| 10  | Bot floods / DDoS                                                  | —        | Hosting task    |

No back doors, hidden network calls, secrets or vulnerable dependencies were found (see
[Back doors and supply chain](#back-doors-and-supply-chain)).

## Findings and fixes

### 1. Apache published the whole project folder (High, fixed)

The project lives in `C:\xampp\htdocs\amknew\website`. XAMPP's Apache serves everything under
`htdocs`, with directory listings, on all network interfaces (ports 80 and 443). The Windows
firewall allows Apache on the Public profile. Before the fix, anyone who could reach this PC
could browse and download, for example:

- `/amknew/website/.git/config` and the rest of the git repository,
- `/amknew/website/src/…` and `/amknew/website/scripts/…` (all source code),
- `/amknew/website/.next/…` (build output) and `/amknew/website/node_modules/…`,
- `/amknew/website/public/AMK website content.pdf`.

**Fix:** `C:\xampp\htdocs\amknew\.htaccess` and `website/.htaccess` contain
`Require all denied`. The site is served by Next.js, not Apache, so Apache has no reason to
serve anything here. The copy inside `website/` travels with the project if it is moved.

**Verified:** every path above now returns `403 Forbidden` over HTTP and HTTPS. Other sites
in `htdocs` are unaffected.

### 2. Dev server listened on every network interface (Medium, fixed)

`next dev` listened on all interfaces (`::`), and the firewall allows Node.js on the Public
profile. A development server is not hardened: it serves source maps and debugging endpoints,
so it should not be reachable from other machines.

**Fix:** `npm run dev` now binds to `127.0.0.1` (this PC only). To test on a phone on the same
Wi‑Fi, use `npm run dev:lan` deliberately, on a trusted network only.

> A server that was already running on port 3000 when this was fixed keeps listening on all
> interfaces until it is restarted.

### 3. No browser security headers (Medium, fixed)

The site sent no security headers, so other sites could frame it (clickjacking: hiding the real
page under a fake one to hijack clicks). Browsers could also guess file types, and
nothing limited where the page may load code from.

**Fix:** `next.config.ts` now sends these headers on every response:

| Header                         | Value (summary)                                    | Protects against                          |
| ------------------------------ | -------------------------------------------------- | ----------------------------------------- |
| `Content-Security-Policy`      | own origin only; Google Maps frame; no framing     | injected scripts, data theft, clickjacking |
| `X-Frame-Options`              | `DENY`                                             | clickjacking (older browsers)             |
| `Strict-Transport-Security`    | 2 years, subdomains                                | HTTPS downgrade / session hijacking       |
| `X-Content-Type-Options`       | `nosniff`                                          | files run as a type they are not          |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`                  | leaking full URLs to other sites          |
| `Permissions-Policy`           | camera, microphone, geolocation, payment, USB off  | misuse of device features                 |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                      | other windows controlling this page       |
| `Cross-Origin-Resource-Policy` | `same-origin`                                      | other sites hotlinking images and videos  |

**About `'unsafe-inline'` in the CSP:** the page is prerendered (Cache Components), and
Next.js puts its startup data in inline scripts. A stricter, nonce-based CSP would force every
request to be rendered on the server, which costs speed and makes bot floods more expensive.
The site renders no user-supplied content, so there is no way for an attacker to inject a
script for this allowance to help. If the site later shows user content, revisit this
(Next.js nonces through `proxy.ts`, or its experimental SRI hashes).

**Verified:** in Edge (desktop and Android sizes) and WebKit (iPhone), the whole page loads with
no CSP violations or console errors. That includes the scroll videos (blob URLs), the
self-hosted fonts and the map. Another site trying to frame the page gets nothing.

### 4. Image optimizer could be abused (Medium, fixed)

`/_next/image` resizes images on request, which takes processing power. Without limits, bots
can request many different sizes, qualities or files to tie up the server.

**Fix** (`images` in `next.config.ts`):

- `localPatterns`: only `/images/**` and `/media/**`, with no query strings;
- `qualities: [75]`: one quality only;
- `minimumCacheTTL`: optimized variants are kept for 31 days instead of 4 hours.

Remote images were already off.

**Verified:** valid requests return 200. These all return 400: other paths, added query
strings, sizes not in the list, other qualities, video files and remote URLs.

### 5. Unused source files were publicly downloadable (Low, fixed)

Everything in `public/` is downloadable by anyone, and these files were never used by the page:

- the internal content document,
- the original videos,
- 20 MB of original product sheets,
- Create Next App's sample icons.

Besides leaking working material, large files are an easy target for bandwidth-draining bots.

**Fix:** moved to `source-assets/`, which Next.js does not serve:

- `source-assets/product svg/`: product sheets and the original animated backgrounds. **Put new
  product sheets here.** The scripts in `scripts/` now read from here.
- `source-assets/videos/`: the original videos.
- `source-assets/AMK website content.pdf`.

The sample icons (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) were deleted.
They are still in the first git commit.

**Verified:** the old URLs return 404. The scripts that cut products and split backgrounds still
work from the new folder and produce the same output.

### 6. Framework announced in every response (Low, fixed)

`X-Powered-By: Next.js` told scanners exactly what to probe. Removed with
`poweredByHeader: false`.

### 7. Google Maps iframe had no sandbox (Low, fixed)

The map embed could, in principle, navigate the whole page away (frame hijacking). It now has
`sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`. The
map works and can open Google Maps in a new tab, but it cannot navigate this page, submit forms
or start downloads. Its referrer policy was also tightened to
`strict-origin-when-cross-origin`.

### 8. Contact form fields had no length limits (Low, fixed)

The form sends nothing to the server: it opens the visitor's own email app with the enquiry
filled in. So bots cannot use it to spam the site or attack it. All input is URL-encoded, so it
cannot add email headers. Fields now have length limits (name 100, email 254, phone 30,
country 60, message 3000), so the email link stays within what mail apps accept.

### 9. Email address visible to harvesting bots (Low, accepted)

`amkfood62@gmail.com` appears on the page (links and structured data), so spam bots can collect
it. That is the trade-off of showing a contact address. Gmail's spam filtering handles it. If
spam becomes a problem, add a server-side form (see below) and remove the visible address.

### 10. Bot floods and DDoS (hosting task)

Bots are cheap to serve: the page is prerendered, there is no login or form endpoint to brute
force, and the image optimizer is now limited (finding 4). Blocking floods themselves must
happen in front of the app, not inside it. Rate limiting inside Next.js would see every visitor
as one IP behind a CDN, or trust a forgeable `X-Forwarded-For` header. When deploying:

- Put the site behind a CDN / web application firewall with bot protection and rate limiting,
  e.g. Cloudflare (free plan is enough: proxy on, "Bot Fight Mode", a rate-limit rule for
  `/_next/image`), or the equivalent on your host.
- Serve only over HTTPS (needed for the HSTS header to take effect).
- Run `npm run start` behind a reverse proxy (Nginx, Caddy, IIS) and bind it to localhost:
  `npx next start -H 127.0.0.1 -p 3000`. Only the proxy should be reachable from outside.

## Back doors and supply chain

Checked and found clean:

- **No server entry points:** no `app/api` routes, no `"use server"` actions, no `proxy.ts`
  or middleware, no environment variables, no `.env` files.
- **No secrets** in the code or config (searched for keys, tokens, passwords, private keys).
- **No dangerous code paths:**
  - no `eval`, `new Function`, `document.write` or `innerHTML`;
  - the only `dangerouslySetInnerHTML` is the JSON-LD block in `page.tsx`, which is built from
    fixed company data and escapes `<`;
  - the only `fetch` is the hero videos loading their own `/media` files;
  - external links use `rel="noopener noreferrer"`.
- **No hidden network calls:** fonts are self-hosted by `next/font` at build time. The page
  contacts no third party except the Google Maps embed.
- **SVG files** in `public/` contain no scripts, event handlers or external links.
- **Dependencies:**
  - `npm audit` reports 0 vulnerabilities, including dev dependencies;
  - `npm audit signatures`: 433 packages have verified registry signatures and 167 have
    verified attestations;
  - every package in `package-lock.json` comes from `registry.npmjs.org`;
  - no package runs an install script.
- **Build scripts** (`scripts/`) run only on the developer's machine. `relight-video.mjs` starts
  `ffmpeg` with an argument list (no shell), so file names cannot inject commands.

## Outside this project

These affect the whole PC, not this site. They were **not changed**, because other sites in
`htdocs` depend on XAMPP's shared settings:

- Apache serves all of `C:\xampp\htdocs` to the network, with directory listings, CGI and
  server-side includes enabled. The archives there (`microcreditv4.zip`,
  `erp_saas_v1_food_production.zip`, `pabasarasweets.zip`) answer `200 OK`, so anyone on the
  network can download them, and probably other projects' source as well.
- Apache's banner reveals exact versions (`Apache/2.4.71 … OpenSSL/3.5.9 PHP/8.5.13`).

Recommended: in `C:\xampp\apache\conf\httpd.conf`, change `Listen 80` to
`Listen 127.0.0.1:80`, and do the same for 443 in `extra\httpd-ssl.conf`. Set
`ServerTokens Prod` and `ServerSignature Off` in `extra\httpd-default.conf`. Remove `Indexes`
from the `htdocs` options, then restart Apache. Or restrict the "Apache HTTP Server" firewall
rules to the Private profile.

## If a server-side contact form is added later

- Validate and limit every field again on the server; never trust the browser's limits.
- Add bot protection: Cloudflare Turnstile or hCaptcha, plus a hidden honeypot field.
- Rate-limit the endpoint (at the CDN, or per IP in the handler if not behind a proxy).
- Keep mail and API credentials in environment variables (`.env*` is already git-ignored),
  never in code or `public/`.
- Escape submitted text in any email or admin page that displays it.
- Add the endpoint's origin to `connect-src` / `form-action` in the CSP only if it is on
  another domain.

## Keeping it secure

- Before each release: `npm audit` and `npm audit signatures`. Update Next.js and React
  promptly when security releases appear.
- Install with `npm ci` (exact lockfile versions) on servers and CI.
- Keep `public/` for files the page actually uses; working files go in `source-assets/`.
- Never serve the project folder with a general web server. Serve only `next start` (through
  the reverse proxy).

### Re-checking

```sh
# headers (expect CSP, X-Frame-Options, … and no X-Powered-By)
curl -sI http://127.0.0.1:3000/
# image optimizer refuses anything but the site's own images (expect 400)
curl -s -o /dev/null -w "%{http_code}\n" "http://127.0.0.1:3000/_next/image?url=https%3A%2F%2Fexample.com%2Fa.png&w=640&q=75"
# Apache no longer serves the project (expect 403)
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/amknew/website/.git/config
```

## Reporting a vulnerability

Please email **amkfood62@gmail.com** with "Security" in the subject. Include the address
affected and the steps to reproduce. Please don't disclose the issue publicly until it is fixed.
