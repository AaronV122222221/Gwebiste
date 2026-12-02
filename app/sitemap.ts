import type { MetadataRoute } from 'next';

const publicPages = ['/', '/archiv', '/uploadregeln', '/datenschutz'];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({ url: new URL(path, 'https://midavate.com').href }));
}
