import { getDbClient } from './api/_lib/db.js';

async function run() {
  const client = getDbClient();
  const domain = 'https://pickygraph.biz.id';

  try {
    const blogsResult = await client.execute(`
      SELECT slug, updated_at, created_at 
      FROM pg_blogs 
      WHERE status = 'published'
    `);
    
    const projectsResult = await client.execute(`
      SELECT slug, updated_at, created_at 
      FROM pg_projects
    `);

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    const staticPages = [
      { url: '/', priority: '1.0' },
      { url: '/login', priority: '0.8' },
      { url: '/register', priority: '0.8' },
      { url: '/blog', priority: '0.9' },
    ];

    staticPages.forEach(page => {
      xml += `
  <url>
    <loc>${domain}${page.url}</loc>
    <changefreq>daily</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    });

    blogsResult.rows.forEach(blog => {
      const date = new Date(blog.updated_at || blog.created_at).toISOString();
      xml += `
  <url>
    <loc>${domain}/blog/${blog.slug}</loc>
    <lastmod>${date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    projectsResult.rows.forEach(project => {
      const date = new Date(project.updated_at || project.created_at).toISOString();
      xml += `
  <url>
    <loc>${domain}/p/${project.slug}</loc>
    <lastmod>${date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    xml += `\n</urlset>`;
    console.log(xml);
  } catch (error) {
    console.error(error);
  }
}
run();
