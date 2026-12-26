# Nabin Oli's portfolio

The source of a small static site: projects, research, writing, and a home page whose title is a
working board of Conway's Game of Life. Built with [Astro](https://astro.build), hosted on Firebase.

## Adding things

Everything you would normally add is one Markdown file, and the fields it needs are described in
`src/content.config.ts`.

| To add           | Create a file in        | It appears on          |
| ---------------- | ----------------------- | ---------------------- |
| A blog post      | `src/content/blog/`     | `/blog` and the home page |
| A project        | `src/content/projects/` | `/projects`            |
| A research note  | `src/content/research/` | `/research`            |

To start a post, copy `src/content/blog/_template.md`. Posts can use LaTeX (`$inline$` and
`$$display$$`) and code blocks. `draft: true` hides a post. Until the first one is published, the
header and the home page leave Writing out; after that it shows up by itself.

Lower `order` numbers show first for projects and research.

Links, the "Selected work" list, posters and the timeline are in `src/data/site.ts`. The résumé is
`public/resume.pdf`. Colors and type sizes are at the top of `src/styles/global.css`. The site is dark
by default; the button in the header switches to light, and the browser remembers it.

## Commands

| Command           | What it does                                                   |
| ----------------- | -------------------------------------------------------------- |
| `npm install`     | Install dependencies (Node 22.12 or newer)                     |
| `npm run dev`     | Start the development server                                   |
| `npm run verify`  | Check the Game of Life boards; also runs before every build    |
| `npm run build`   | Build the site into `dist/`                                    |
| `npm run preview` | Serve the built site locally                                   |

## The Game of Life board

- `src/lib/life.mjs`: the rules, the block alphabet, the two boards and their launches.
- `src/components/NameBoard.astro`: draws the name as SVG at build time, plus the caption and buttons.
- `src/scripts/name-board.ts`: runs the board in the browser.
- `scripts/verify-life.mjs`: proves that the name is a still life, that the noise turns into it, and
  that both launches settle at exactly generation 1,729.
- `scripts/search-1729.mjs`: finds new launches. Needed only if the font, spacing or board size changes,
  because any of those changes when the board settles.
