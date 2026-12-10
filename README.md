# Drone Security Template

A one-page website for a drone or aerial security company, built with Next.js
and Tailwind CSS. It has no other dependencies.

**[See the live preview](https://www.designconcept.space/)**

[![The home page, the What we do section and the How it works scene](.github/preview.webp)](https://www.designconcept.space/)

- **Easy to make yours.** All the words, links and images are in one file.
- **Recolors itself.** Change two colors and the buttons, mountains, photos
  and overlays all follow.
- **A scroll-driven scene.** How it works follows a drone from the first order
  to the final report.
- **A working contact form.** It sends messages to any webhook and catches
  simple spam.
- **Fits every screen.** Phones, tablets and wide monitors, with support for
  screen readers and "reduce motion".

## Get started

You need [Node.js](https://nodejs.org) 22.18 or newer. Download the code, then
run this in its folder:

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
| Photos and video                   | Files in `public/` and their paths, see below        |
| Which sections appear              | `app/page.tsx`                                       |
| The browser tab icon               | `app/icon.svg`                                       |
| The picture on shared links        | `app/opengraph-image.tsx`                            |
| Text sizes and spacing             | The `@utility` blocks in `app/globals.css`           |
| Where contact messages go          | `CONTACT_WEBHOOK_URL`, see below                     |

Changing `brand` and `brandBright` in `config/theme.ts` recolors everything,
including the mountains and the photos.

## Photos and video

Add your file to `public/`, then change its path in `config/site.ts`. Give it
a new name: if you reuse an old one, visitors can keep seeing the old photo
for hours.

Two need a little more:

- **The How it works scene.** Update `width`, `height`, `focusY` and `target`
  next to its path, or the red box won't land on anything.
- **The hero video.** Keep it small, as it loads for everyone. `videoPhone` is
  a smaller copy for phones; set it to `null` if you don't have one.

## Contact form

Messages are sent as JSON to the web address in `CONTACT_WEBHOOK_URL`:

```json
{ "firstName": "", "lastName": "", "email": "", "message": "" }
```

Any service that accepts a webhook works, such as Zapier or Make. Copy
`.env.example` to `.env.local` and fill it in, then set the same variable on
your host. Until you do, the live site tells visitors their message couldn't
be sent. While developing, messages print in the terminal.

A hidden field catches simple spam bots. If you get more than that, turn on
rate limiting with your host.

`npm test` checks the form. Run it if you change `app/actions/contact.ts`.

## Before you launch

- [ ] Replace the name, wording and team in `config/site.ts`
- [ ] Point the privacy and terms links at real pages
- [ ] Set `CONTACT_WEBHOOK_URL`
- [ ] Set `seo.url` in `config/site.ts` to your web address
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
tests/                Tests for the contact form
public/               Photos and video
```

## License

The code is under the [MIT License](LICENSE): use it, change it and sell it.
Parts of it come from other open-source work, so keep both `LICENSE` and
`THIRD-PARTY-NOTICES.md` when you share it.

The license doesn't cover the sample photos and video. Replace them with your
own, or check that you may use them.
