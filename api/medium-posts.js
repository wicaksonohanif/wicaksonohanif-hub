import Parser from "rss-parser";

const feedUrl = "https://medium.com/@wicaksonohanif_/feed";
const parser = new Parser({
  customFields: {
    item: ["content:encoded"]
  }
});

function decodeHtmlEntities(text) {
  return text
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([a-f\d]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)));
}

function extractExcerpt(articleHtml) {
  const paragraphs = [...articleHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => decodeHtmlEntities(match[1].replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const sentences = paragraphs.flatMap((paragraph) => paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []);
  const excerpt = sentences
    .slice(0, 3)
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();

  if (excerpt.length <= 320) return excerpt;
  return `${excerpt.slice(0, 317).replace(/\s+\S*$/, "").trim()}…`;
}

export async function getMediumPosts() {
  const response = await fetch(feedUrl, {
    headers: {
      Accept: "application/rss+xml, application/xml, text/xml",
      "User-Agent": "WicaksonoHanifPortfolio/1.0"
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`Medium RSS returned HTTP ${response.status}`);
  }

  const feed = await parser.parseString(await response.text());

  return feed.items
    .map((item) => {
      const articleHtml = item["content:encoded"] || item.content || "";
      const imageMatch = articleHtml.match(/<img\b[^>]*\bsrc=(?:"([^"]+)"|'([^']+)')/i);
      const title = item.title?.trim();
      const link = item.link?.trim();

      if (!title || !link || typeof articleHtml !== "string") return null;

      let articleUrl;
      try {
        articleUrl = new URL(link);
      } catch {
        return null;
      }

      if (articleUrl.protocol !== "https:" || articleUrl.hostname !== "medium.com") {
        return null;
      }

      let thumbnail = "/blogpost_thumbnail/cmh_thumbnail.png";
      const imageUrl = imageMatch?.[1] || imageMatch?.[2];
      if (imageUrl) {
        try {
          const parsedImageUrl = new URL(imageUrl);
          if (parsedImageUrl.protocol === "https:") thumbnail = parsedImageUrl.href;
        } catch {
          // Keep the local fallback when the feed contains an invalid image URL.
        }
      }

      return { title, link: articleUrl.href, thumbnail, excerpt: extractExcerpt(articleHtml) };
    })
    .filter(Boolean)
    .slice(0, 1);
}

export default async function handler(_request, response) {
  try {
    const posts = await getMediumPosts();
    response.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    return response.status(200).json({ posts });
  } catch (error) {
    console.error("Unable to load Medium RSS feed:", error);
    return response.status(502).json({ error: "Medium stories are temporarily unavailable." });
  }
}
