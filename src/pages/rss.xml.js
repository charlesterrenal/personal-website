import rss from "@astrojs/rss";
import { getPublished } from "../lib/collections.js";

export async function GET(context) {
  const posts = (await getPublished("blog")).filter((post) => !post.data.draft);
  return rss({
    title: "Charles Vincent Terrenal - blog",
    description: "Writeups on networking, homelab, cloud and things I'm learning.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
  });
}
