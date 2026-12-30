import Parser from "rss-parser";

const feedUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=UCjHNRLwiC_m4TtEA31FzmWA";
const parser = new Parser({
  customFields: {
    item: ["yt:videoId"]
  }
});

export async function getLatestYouTubeVideo() {
  const response = await fetch(feedUrl, {
    headers: {
      Accept: "application/atom+xml, application/xml, text/xml",
      "User-Agent": "WicaksonoHanifPortfolio/1.0"
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`YouTube RSS returned HTTP ${response.status}`);
  }

  const feed = await parser.parseString(await response.text());
  const videos = feed.items
    .map((item) => {
      const id = item["yt:videoId"];
      const title = item.title?.trim();
      const publishedAt = item.isoDate;

      if (typeof id !== "string" || !/^[\w-]{11}$/.test(id) || !title || !publishedAt) {
        return null;
      }

      return {
        id,
        title,
        publishedAt,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        link: `https://www.youtube.com/watch?v=${id}`
      };
    })
    .filter(Boolean)
    .sort((first, second) => Date.parse(second.publishedAt) - Date.parse(first.publishedAt));

  if (videos.length === 0) {
    throw new Error("YouTube RSS did not contain a published video.");
  }

  return videos[0];
}

export default async function handler(_request, response) {
  try {
    const video = await getLatestYouTubeVideo();
    response.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    return response.status(200).json({ video });
  } catch (error) {
    console.error("Unable to load latest YouTube upload:", error);
    return response.status(502).json({ error: "The latest YouTube video is temporarily unavailable." });
  }
}
