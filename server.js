import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const indexHtml = path.join(distDir, 'index.html');

app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Robots-Tag', 'index, follow');
  next();
});

app.get('/robots.txt', (_req, res) => {
  const robotsFile = path.join(distDir, 'robots.txt');
  if (fs.existsSync(robotsFile)) {
    res.type('text/plain').sendFile(robotsFile);
  } else {
    res.type('text/plain').send('User-agent: *\nAllow: /\n');
  }
});

app.get('/sitemap.xml', (_req, res) => {
  const sitemapFile = path.join(distDir, 'sitemap.xml');
  if (fs.existsSync(sitemapFile)) {
    res.type('application/xml').sendFile(sitemapFile);
  } else {
    res.status(404).end();
  }
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { extensions: ['html'] }));
}

app.get('*', (_req, res) => {
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res
      .status(503)
      .send('Production build not found. Run "npm install && npm run build" first.');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Smart HRMS production server running on port ${PORT}`);
});
