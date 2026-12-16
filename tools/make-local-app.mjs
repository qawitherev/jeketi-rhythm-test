#!/usr/bin/env node
// Build the locally runnable copy from the immutable captured source tree.
// The four patches below only disable non-game network side effects and replace
// two assets that are already 404 on the live site with their own fallback UI.

import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const sourceRoot = path.resolve(projectRoot, 'research/live/site');
const appRoot = path.resolve(projectRoot, 'app');
const fontsDependency = path.resolve(projectRoot, 'research/dependencies/google-fonts');

if (appRoot !== path.join(projectRoot, 'app') || appRoot === sourceRoot) {
  throw new Error(`Refusing to replace unexpected app directory: ${appRoot}`);
}
if (!fs.existsSync(path.join(sourceRoot, 'game.js'))) {
  throw new Error(`Captured source tree not found at ${sourceRoot}`);
}

fs.rmSync(appRoot, { recursive: true, force: true });
fs.mkdirSync(appRoot, { recursive: true });
fs.cpSync(sourceRoot, appRoot, { recursive: true });

function replaceOnce(file, from, to) {
  const target = path.join(appRoot, file);
  const input = fs.readFileSync(target, 'utf8');
  if (!input.includes(from)) throw new Error(`Patch anchor not found in ${file}: ${from.slice(0, 100)}`);
  fs.writeFileSync(target, input.replace(from, to));
}

function replaceAllRequired(file, regex, replacement, expectedMinimum = 1) {
  const target = path.join(appRoot, file);
  let input = fs.readFileSync(target, 'utf8');
  let count = 0;
  input = input.replace(regex, (...args) => {
    count++;
    return typeof replacement === 'function' ? replacement(...args) : replacement;
  });
  if (count < expectedMinimum) throw new Error(`Only ${count} matches in ${file}; expected at least ${expectedMinimum}`);
  fs.writeFileSync(target, input);
  return count;
}

// 1) Remove the author's Umami analytics loader from the local copy.
const analytics = /[ \t]*<script defer src="https:\/\/cloud\.umami\.is\/script\.js"[^>]*><\/script>\r?\n?/;
const removedAnalytics = replaceAllRequired('game.html', analytics, '', 1);

// 2) Disable the live Supabase client in this local/offline copy. The code
// checks for the literal YOUR placeholder before making any network requests.
replaceOnce(
  'leaderboard.js',
  "var SUPABASE_URL = 'https://gpbffmigrfacgwdjcqhj.supabase.co';",
  "var SUPABASE_URL = 'YOUR_LOCAL_SUPABASE_URL';",
);
replaceOnce(
  'leaderboard.js',
  "var SUPABASE_KEY = 'sb_publishable_sAuwhgZR34XPG--2Pk6uvw_A6kpAmVR';",
  "var SUPABASE_KEY = 'YOUR_LOCAL_SUPABASE_KEY';",
);

// 3) Self-host the website's Latin Google Fonts import (saved by
// tools/fetch-google-fonts.mjs) and remove the two GameFont faces whose files
// currently return HTTP 404 from the live host; CSS then uses the same fallback
// fonts the live site already uses after those requests fail.
replaceOnce('style.css', "@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=M+PLUS+Rounded+1c:wght@800;900&family=Fredoka:wght@600;700&display=swap');", "@import url('fonts/google.css');");
replaceAllRequired(
  'style.css',
  /@font-face\s*\{\s*font-family:\s*'GameFont[12]';[\s\S]*?\n\}\r?\n\r?\n/g,
  '',
  2,
);
replaceOnce('style.css', "--font-ui: 'GameFont1', 'Arial Rounded MT Bold', sans-serif;", "--font-ui: 'Arial Rounded MT Bold', sans-serif;");
replaceOnce('style.css', "--font-text: 'GameFont2', 'Verdana', sans-serif;", "--font-text: 'Verdana', sans-serif;");
fs.mkdirSync(path.join(appRoot, 'fonts/google'), { recursive: true });
fs.copyFileSync(path.join(fontsDependency, 'local.css'), path.join(appRoot, 'fonts/google.css'));
for (const file of fs.readdirSync(path.join(fontsDependency, 'files'))) {
  fs.copyFileSync(path.join(fontsDependency, 'files', file), path.join(appRoot, 'fonts/google', file));
}

// 4) Replace the two missing images with the exact DOM fallbacks the live site
// already renders when each fails to load. This avoids noisy 404s locally.
replaceAllRequired('daily.js', /<img src="images\/daily\.gif"[^>]*>/, '<span class="dy-title-text">DAILY</span>', 1);
replaceAllRequired(
  'game.js',
  /const POINT_LOGO_SRC = 'images\/point\.png';\nconst POINT_LOGO_HTML = [\s\S]*?;\n\nfunction recordRun\(song\) \{/,
  "const POINT_LOGO_HTML = '<span class=\"rl-pt-logo rl-pt-coin\">P</span>';\n\nfunction recordRun(song) {",
  1,
);

// 5) Provide /index.html as an entry point for the manifest's start_url while
// keeping /game as the canonical route.
fs.copyFileSync(path.join(appRoot, 'game.html'), path.join(appRoot, 'index.html'));

console.log(`Built local app in ${appRoot}`);
console.log(`  analytics loaders removed: ${removedAnalytics}`);
console.log('  live Supabase disabled: yes');
console.log('  missing GameFont faces removed, Google Fonts self-hosted: yes');
console.log('  404 image fallbacks inlined: 2');
console.log('  index.html created: yes');
