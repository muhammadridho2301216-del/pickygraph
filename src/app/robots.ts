import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/blog', '/blog/'],
      disallow: ['/dashboard', '/dashboard/', '/login', '/register', '/api', '/api/', '/*?*'],
    },
    sitemap: 'https://pickygraph.biz.id/sitemap.xml',
  };
}
