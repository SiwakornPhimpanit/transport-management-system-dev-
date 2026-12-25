import fs from 'node:fs';
import path from 'node:path';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function readAppConfig(rootDir) {
  const configPath = path.join(rootDir, 'config', 'app.php');
  const fallback = { name: 'Transport Management System', timezone: 'Asia/Bangkok' };
  if (!fs.existsSync(configPath)) {
    return fallback;
  }
  const source = fs.readFileSync(configPath, 'utf8');
  const nameMatch = source.match(/'name'\s*=>\s*'([^']*)'/);
  const timezoneMatch = source.match(/'timezone'\s*=>\s*'([^']*)'/);
  return {
    name: nameMatch ? nameMatch[1] : fallback.name,
    timezone: timezoneMatch ? timezoneMatch[1] : fallback.timezone,
  };
}

export function renderDashboardHtml(rootDir, options = {}) {
  const { bundled = false } = options;
  const app = readAppConfig(rootDir);
  const viewsDir = path.join(rootDir, 'app', 'views');

  const headerPath = path.join(viewsDir, 'layouts', 'header.php');
  const contentPath = path.join(viewsDir, 'dashboard', 'admin.php');
  const footerPath = path.join(viewsDir, 'layouts', 'footer.php');

  let header = fs.readFileSync(headerPath, 'utf8');
  const content = fs.readFileSync(contentPath, 'utf8');
  const footer = fs.readFileSync(footerPath, 'utf8');

  header = header.replaceAll(
    "<?= htmlspecialchars($app['name']) ?>",
    escapeHtml(app.name),
  );

  if (bundled) {
    header = header.replace(
      /<link rel="stylesheet" href="assets\/css\/style\.css">\s*<link rel="stylesheet" href="assets\/css\/dashboard\.css">\s*<link rel="stylesheet" href="assets\/css\/responsive\.css">/,
      '<link rel="stylesheet" href="assets/css/bundle.min.css">',
    );
  }

  return `${header}\n${content}\n${footer}`;
}

export function stripCssCommentsAndWhitespace(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}
