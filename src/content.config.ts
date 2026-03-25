import { z, defineCollection } from "astro:content";
import { glob } from "astro/loaders";

const blogCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.date().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const projectCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    githubUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    techStack: z.array(z.string()),
  }),
});

export const collections = {
  blog: blogCollection,
  projects: projectCollection,
};
