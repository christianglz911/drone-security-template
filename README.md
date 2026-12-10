# Drone Security Template

A one-page website for an aerial security company, built with Next.js and
Tailwind CSS. It has no other dependencies.

## Get started

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The page updates as you save.

## Make it yours

| To change                          | Edit                                                 |
| ---------------------------------- | ---------------------------------------------------- |
| Any wording, link, image or person | `config/site.ts`                                     |
| Colors                             | `config/theme.ts`                                    |
| Typefaces                          | `config/fonts.ts`                                    |
| Photos and video                   | Replace the files in `public/`, keeping their names  |
| Which sections appear              | `app/page.tsx`                                       |
| The browser tab icon               | `app/icon.svg`                                       |
| Text sizes and spacing             | The `@utility` blocks in `app/globals.css`           |
| Where contact messages go          | `CONTACT_WEBHOOK_URL`, see below                     |

Changing `brand` and `brandBright` in `config/theme.ts` recolors everything,
including the mountains and the photos.

## Contact form

Messages are sent as JSON to the web address in `CONTACT_WEBHOOK_URL`:

```json
{ "firstName": "", "lastName": "", "email": "", "message": "" }
```

Any service that accepts a webhook works, such as Zapier or Make. Copy
`.env.example` to `.env.local` and fill it in, then set the same variable on
your host. Until you do, the live site tells visitors their message couldn't
be sent. While developing, messages print in the terminal.

## Before you launch

- [ ] Replace the name, wording and team in `config/site.ts`
- [ ] Point the privacy and terms links at real pages
- [ ] Set `CONTACT_WEBHOOK_URL`
- [ ] Replace the sample photos and video, or check their licenses

## Put it online

The form needs a server, so use a host that runs Next.js (such as Vercel or
Netlify), or any machine with Node.js:

```bash
npm run build
npm start
```

## How the code is laid out

```
config/               What you edit: words, colors, typefaces
app/                  The page, global styles and the contact form's server code
components/
  layout/             Header and footer
  sections/           One file per section
  how-it-works/       The scroll scene and its overlays
  effects/            Canvas and 3D effects
  ui/                 Small shared pieces
lib/                  Helper functions
public/               Photos and video
```

## Credits

Parts of this template come from open-source work. Keep
`THIRD-PARTY-NOTICES.md` when you share or sell it.
