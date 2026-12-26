import { cpSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';

// Only the site and two preview images are public. Never publish the book workspace.
const SITE = 'https://latentspace-site.vercel.app';
const staging = mkdtempSync('.site-build-');
for (const name of ['assets','blogs','css','data','js','index.html','book']) {
  cpSync(name, staging+'/'+name, { recursive: true });
}

// Crawl files. The app uses hash routing, so the home page is the only indexable URL.
writeFileSync(staging+'/robots.txt', `User-agent: *\nAllow: /\nDisallow: /book/\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(staging+'/sitemap.xml',
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
rmSync('dist-site',{recursive:true,force:true});
renameSync(staging,'dist-site');
