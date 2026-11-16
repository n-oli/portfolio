// Describes the three folders of Markdown in src/content.
// To add a post, project or research thread, drop a new .md file in the matching folder.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false), // draft: true hides the post
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    context: z.string().optional(), // e.g. "Cougar Hacks hackathon"
    tools: z.array(z.string()).default([]),
    repo: z.string().url().optional(),
    link: z.string().optional(),
    linkLabel: z.string().optional(),
    order: z.number().default(99), // lower numbers show first
  }),
});

const research = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/research" }),
  schema: z.object({
    title: z.string(), // phrased as the question being asked
    field: z.string(),
    where: z.string(),
    when: z.string(),
    collaborators: z.string().optional(), // e.g. "With Jane Doe"
    methods: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    order: z.number().default(99),
  }),
});

export const collections = { blog, projects, research };
