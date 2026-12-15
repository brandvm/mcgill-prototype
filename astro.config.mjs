import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

// The prototype itself is plain static files in public/ (built by apps/prototype).
// Astro is only here for the one API route that stores community profiles.
export default defineConfig({
  base: process.env.COSMIC_MOUNT_PATH || process.env.PUBLIC_BASE_PATH || "",
  output: "server",
  adapter: cloudflare({ platformProxy: { enabled: true } }),
});
