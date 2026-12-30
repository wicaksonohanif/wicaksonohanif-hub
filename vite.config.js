import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { getMediumPosts } from "./api/medium-posts.js";
import { getLatestYouTubeVideo } from "./api/youtube-latest.js";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: resolve(projectRoot, "app"),
  publicDir: resolve(projectRoot, "assets"),
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "medium-rss-dev-endpoint",
      configureServer(server) {
        server.middlewares.use("/api/medium-posts", async (request, response, next) => {
          if (request.method !== "GET") return next();

          try {
            const posts = await getMediumPosts();
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.setHeader("Cache-Control", "no-store");
            response.end(JSON.stringify({ posts }));
          } catch (error) {
            console.error("Unable to load Medium RSS feed:", error);
            response.statusCode = 502;
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.end(JSON.stringify({ error: "Medium stories are temporarily unavailable." }));
          }
        });
        server.middlewares.use("/api/youtube-latest", async (request, response, next) => {
          if (request.method !== "GET") return next();

          try {
            const video = await getLatestYouTubeVideo();
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.setHeader("Cache-Control", "no-store");
            response.end(JSON.stringify({ video }));
          } catch (error) {
            console.error("Unable to load latest YouTube upload:", error);
            response.statusCode = 502;
            response.setHeader("Content-Type", "application/json; charset=utf-8");
            response.end(JSON.stringify({ error: "The latest YouTube video is temporarily unavailable." }));
          }
        });
      }
    }
  ],
  build: {
    outDir: resolve(projectRoot, "app", "dist"),
    emptyOutDir: true
  }
});
