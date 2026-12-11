// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import markdoc from '@astrojs/markdoc';

// `npm run admin` runs the site on Node so the admin panel can edit the local
// files directly (Keystatic "local" mode needs a real file system).
const localAdmin = process.env.LOCAL_ADMIN === '1';

// Static pages by default (fast + cheap). Only the admin panel (/keystatic)
// and the form endpoint (/api/*) run on demand on Cloudflare.
export default defineConfig({
  site: 'https://equusroyalcollection.com',
  adapter: localAdmin ? node({ mode: 'standalone' }) : cloudflare({ imageService: 'passthrough' }),
  integrations: [react(), markdoc(), keystatic()],
  devToolbar: { enabled: false },
});
