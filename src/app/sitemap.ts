import { MetadataRoute } from 'next';
import { getDbClient } from '../lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://pickygraph.biz.id';
  const client = getDbClient();
  
  let blogs: any[] = [];
  try {
    const result = await client.execute(`SELECT slug, updated_at FROM pg_blogs WHERE status = 'published'`);
    blogs = result.rows;
  } catch (e) {
    console.error('Sitemap failed to fetch blogs', e);
  }

  const blogUrls = blogs.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: b.updated_at ? new Date(b.updated_at as string) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...blogUrls,
  ];
}
