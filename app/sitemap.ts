import type { MetadataRoute } from 'next';

const publicPages = ['/', '/archiv', '/uploadregeln', '/datenschutz', '/agb', '/impressum'];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({ url: new URL(path, 'https://altklausuro.de').href }));
}
