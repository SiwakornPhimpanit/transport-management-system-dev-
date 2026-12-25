import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  renderDashboardHtml,
  stripCssCommentsAndWhitespace,
} from './lib/render.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');
const checkOnly = process.argv.includes('--check');

const requiredFiles = [
  'package.json',
  'config/app.php',
  'public/index.php',
  'app/views/layouts/header.php',
  'app/views/dashboard/admin.php',
  'app/views/layouts/footer.php',
];

const cssOrder = ['style.css', 'dashboard.css', 'responsive.css'];
const jsOrder = ['main.js', 'booking.js', 'dashboard.js', 'validation.js'];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function listOrderedFiles(dirPath, preferredOrder, ext) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  const existing = fs
    .readdirSync(dirPath)
    .filter((name) => name.endsWith(ext));
  const ordered = preferredOrder.filter((name) => existing.includes(name));
  const remaining = existing
    .filter((name) => !preferredOrder.includes(name))
    .sort();
  return [...ordered, ...remaining].map((name) => path.join(dirPath, name));
}

function copyDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) {
    return 0;
  }
  ensureDir(destDir);
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      count += 1;
    }
  }
  return count;
}

function validateStructure() {
  const missing = requiredFiles.filter(
    (rel) => !fs.existsSync(path.join(rootDir, rel)),
  );
  if (missing.length > 0) {
    throw new Error(`Missing required project files: ${missing.join(', ')}`);
  }
}

function validateJsFiles(jsFiles) {
  for (const filePath of jsFiles) {
    execFileSync(process.execPath, ['--check', filePath], {
      stdio: 'pipe',
    });
  }
}

function run() {
  validateStructure();

  const cssDir = path.join(publicDir, 'assets', 'css');
  const jsDir = path.join(publicDir, 'assets', 'js');
  const imagesDir = path.join(publicDir, 'assets', 'images');

  const cssFiles = listOrderedFiles(cssDir, cssOrder, '.css');
  const jsFiles = listOrderedFiles(jsDir, jsOrder, '.js');

  validateJsFiles(jsFiles);

  if (checkOnly) {
    console.log(
      `Check passed: ${requiredFiles.length} core files, ${cssFiles.length} CSS files, ${jsFiles.length} JS files.`,
    );
    return;
  }

  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(path.join(distDir, 'assets', 'css'));
  ensureDir(path.join(distDir, 'assets', 'js'));

  const cssBundle = cssFiles
    .map((filePath) => stripCssCommentsAndWhitespace(fs.readFileSync(filePath, 'utf8')))
    .filter(Boolean)
    .join('\n');
  const cssOutPath = path.join(distDir, 'assets', 'css', 'bundle.min.css');
  fs.writeFileSync(cssOutPath, cssBundle ? `${cssBundle}\n` : '', 'utf8');

  const jsBundle = jsFiles
    .map((filePath) => {
      const rel = path.relative(rootDir, filePath).replaceAll('\\', '/');
      const code = fs.readFileSync(filePath, 'utf8').trim();
      return `/* ${rel} */\n${code}`;
    })
    .join('\n\n');
  const jsOutPath = path.join(distDir, 'assets', 'js', 'bundle.js');
  fs.writeFileSync(jsOutPath, jsBundle ? `${jsBundle}\n` : '', 'utf8');

  const imageCount = copyDirectory(
    imagesDir,
    path.join(distDir, 'assets', 'images'),
  );

  const html = renderDashboardHtml(rootDir, { bundled: true });
  const htmlOutPath = path.join(distDir, 'index.html');
  fs.writeFileSync(htmlOutPath, html, 'utf8');

  console.log('Build completed successfully:');
  console.log(`- dist/index.html (${Buffer.byteLength(html)} bytes)`);
  console.log(
    `- dist/assets/css/bundle.min.css (${Buffer.byteLength(cssBundle)} bytes from ${cssFiles.length} files)`,
  );
  console.log(
    `- dist/assets/js/bundle.js (${Buffer.byteLength(jsBundle)} bytes from ${jsFiles.length} files)`,
  );
  console.log(`- dist/assets/images/ (${imageCount} files copied)`);
}

try {
  run();
} catch (error) {
  console.error(`Build failed: ${error.message}`);
  process.exit(1);
}
