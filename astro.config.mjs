import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

// The prototype itself is plain static files in public/ (built by apps/prototype).
// Astro is only here for the one API route that stores community profiles.
export default defineConfig({
  base: process.env.COSMIC_MOUNT_PATH || process.env.PUBLIC_BASE_PATH || "",
  output: "server",
  // Astro's own check refuses posts from other sites before our route runs. The profile route
  // allows exactly the two prototype origins itself (GitHub Pages posts here cross-site).
  security: { checkOrigin: false },
  adapter: cloudflare({ platformProxy: { enabled: true } }),
});
