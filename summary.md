# Project Setup Summary: Interactive Academic & Professional Portfolio

This document summarizes the initial automated setup phase. Moving forward, development will be collaborative to facilitate learning and building together.

## Phase 1: Foundation & Deployment Pipeline

- **Astro Initialization**: Created a new Astro project (Node 22 compatible) with TypeScript and a minimal template.
- **Styling**: Integrated Tailwind CSS v4. Configured a global dark-mode color palette (`#0f172a` backgrounds) and custom typography (`Inter` and `Fira Code`) in `src/styles/global.css`.
- **Routing**: Created core page routes: `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/projects.astro`, and `src/pages/experience.astro`.
- **Content Management**: Configured the Astro Content Collections API (`src/content.config.ts`) using the glob loader for blog posts and projects.
- **Deployment Prep**: Added `firebase.json` and `.firebaserc` template files for Firebase Hosting.

## Phase 2: Visual Engineering & Canvas Integration

- **Game of Life Background**: Built an isolated `<GameOfLife />` Astro component utilizing p5.js (`src/components/GameOfLife.astro`). It features a subtle, interactive cellular automata grid that responds to mouse clicks/drags.
- **Fourier Series Portrait**:
  - Created Python (`scripts/generate_fourier.py`) and Node.js (`scripts/generate_fallback.cjs`) scripts to generate mathematical epicycle data.
  - Developed the `<FourierPortrait />` component (`src/components/FourierPortrait.astro`) that dynamically reads the generated JSON data to visualize the Discrete Fourier Transform (DFT). This is embedded in the `/about` page.

## Phase 3: Content Structuring

- **Experience**: Populated `src/pages/experience.astro` with detailed roles (Teaching Assistant for CS 216 and Remote Research Assistant Intern at UC Irvine).
- **Projects & Research**:
  - Drafted Markdown entries for "Malware Analysis" (`src/content/projects/malware-analysis.md`) and "CNN-LSTM Architecture" (`src/content/projects/cnn-lstm-architecture.md`).
  - Integrated the content collection into `src/pages/projects.astro` to render project cards detailing repositories and tech stacks.
- **Home Page**: Built a scannable technical stack grid (`src/pages/index.astro`) featuring proficiencies in Python, TypeScript, Go, C/C++, TensorFlow, and PyTorch.
- **Resume**: Added a downloadable Curriculum Vitae section with a placeholder `public/resume.pdf`.

## Phase 4: Blog Section (Collaborative Addition)

- **Routing**: Added a blog listing page at `src/pages/blog/index.astro` to dynamically display markdown files using the Astro Collections API.
- **Dynamic Post Generation**: Implemented dynamic routing for individual posts using `src/pages/blog/[id].astro` to securely render the markdown `Content` and format it with Tailwind typography.
- **Initial Post**: Wrote the first markdown blog post (`src/content/blog/first-post.md`) detailing the mathematical logic and browser limitations of rendering Conway's Game of Life on a `<canvas>`.
- **Navigation Update**: Updated the top navigation bars on all existing pages (`about.astro`, `projects.astro`, `experience.astro`, and `index.astro`) to link correctly to the new `/blog` section.

## Build Status

The project successfully compiles with zero structural errors via `npm run build`.

---

_Note: Future development will follow a step-by-step, collaborative approach._
