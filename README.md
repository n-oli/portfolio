# Nabin's Interactive Portfolio

This repository contains the roadmap and implementation source for Nabin's
portfolio website: a hybrid software engineering and research portfolio with an
experimental lab identity.

The site should communicate practical engineering ability, research depth, and a
distinctive interest in mathematical and physics-inspired browser experiences.
The build strategy is MVP-first: ship a credible, readable portfolio before
expanding the experimental interactions.

## Current Direction

The portfolio is aimed at two primary audiences:

- Recruiters and hiring managers evaluating software engineering internship fit.
- Research reviewers, faculty, and collaborators evaluating technical depth.

The visual identity should feel like an interactive technical lab rather than a
generic resume page. That means the math/physics interactions are important, but
they should support the portfolio content instead of making the core information
hard to read.

## Stack

- **Framework:** Astro with static site generation.
- **Language:** TypeScript in Astro components and browser scripts.
- **Styling:** Tailwind CSS v4 through the Vite plugin.
- **Creative coding:** p5.js for canvas-based interactions.
- **Content:** Local Markdown collections for blog posts and projects.
- **Generated data:** Local Python/Node scripts for Fourier portrait data.
- **Hosting target:** Firebase Hosting, serving the built `dist/` directory.

## Current State

Already implemented:

- Core routes for home, about, experience, projects, blog, and spacetime pages.
- Shared Astro layout and global Tailwind styles.
- Fixed top navigation component.
- Conway's Game of Life background animation.
- Fourier portrait animation backed by `public/portrait-data.json`.
- Spacetime navigation experiment using a p5.js grid and scattered links.
- Markdown collections for blog posts and project entries.
- Firebase Hosting config scaffold.

Known cleanup items:

- Homepage copy still contains placeholder branding and should use Nabin's real
  positioning.
- Navigation labels currently mix portfolio sections with agency-style labels.
- `public/resume.pdf` is a placeholder and needs the real resume.
- `.firebaserc` still contains a placeholder Firebase project ID.
- `package.json` has an accidental package name.
- `GEMINI.md` and `summary.md` are older planning notes and may not match the
  current source. Treat this README as the source of truth going forward.

## MVP Roadmap

### Phase 1: Identity and Content Cleanup

- Replace placeholder personal copy with Nabin's name, role, and positioning.
- Rewrite the homepage around a hybrid engineering/research pitch.
- Fix navigation labels so routes map clearly to portfolio sections.
- Replace the placeholder resume with the current PDF.
- Update project links, descriptions, and experience details so nothing reads as
  generated filler.
- Rename the package from `--dir` to a normal project name.

### Phase 2: Portfolio MVP

- Make Home, About, Experience, Projects, and Blog feel like one coherent site.
- Add a clear contact path from the homepage and navigation.
- Keep content dense enough for recruiters while preserving enough technical
  detail for research readers.
- Ensure the layout is responsive and readable on mobile and desktop.
- Use Markdown collections for project/research entries so adding future work
  stays simple.

### Phase 3: Experimental Lab Layer

- Keep Game of Life as the default atmospheric background, but tune it for
  performance, contrast, and non-distracting motion.
- Refine the Fourier portrait so it feels intentional and clearly connected to
  the About page.
- Decide whether the spacetime page is a portfolio navigation experiment,
  standalone interactive showcase, or hidden lab page.
- Add explanatory context only where it helps a visitor understand the technical
  value of an interaction.

### Phase 4: Deployment and Polish

- Configure the real Firebase project ID.
- Verify `npm run build` produces a clean static build.
- Add production metadata, social preview details, and final favicon/profile
  assets.
- Check accessibility basics: semantic headings, keyboard navigation, contrast,
  reduced-motion behavior, and alt text.
- Run a performance pass on p5.js components so they do not interfere with page
  usability.

## Development Commands

Install dependencies:

```sh
npm install
```

Start the local development server:

```sh
npm run dev
```

Build the production site:

```sh
npm run build
```

Preview the production build locally:

```sh
npm run preview
```

Run Astro CLI commands:

```sh
npm run astro -- --help
```

## MVP Acceptance Criteria

The first shippable version is ready when:

- All visible personal branding uses Nabin's real identity and positioning.
- There are no placeholder names, placeholder resume files, or fake deployment
  IDs in production-facing paths.
- Home, About, Experience, Projects, Blog, and contact paths are clear and
  internally consistent.
- Project and experience content supports both internship and research review.
- The site works on mobile and desktop without broken layouts.
- `npm run build` succeeds in a Node environment matching `.nvmrc`.
- Firebase Hosting can deploy the generated `dist/` output.
- The interactive visual layer enhances the site without blocking readability,
  navigation, or performance.
