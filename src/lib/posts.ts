import { getCollection } from "astro:content";

/** The published blog posts, newest first. While there are none, the site does not mention Writing. */
export async function getPosts() {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
