import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';

const patterns = [
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /\bghp_[A-Za-z0-9]{20,}/,
  /\bAKIA[A-Z0-9]{16}\b/,
  /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/,
  /api[_-]?key\s*[:=]\s*['"][^'"]{16,}/i,
];
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
let matches = 0;
let scanned = 0;
for (const file of files) {
  if (
    /(^|\/)(node_modules|dist|playwright-report|test-results)\//.test(file) ||
    /(?:^|\/)(?:package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml)$/.test(
      file,
    ) ||
    /\.(?:png|jpe?g|gif|webp|ico|woff2?|ttf|pdf|zip|mp4)$/i.test(file)
  )
    continue;
  if (!lstatSync(file).isFile()) continue;
  const buffer = readFileSync(file);
  if (buffer.includes(0)) continue;
  let content;
  try {
    content = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    continue;
  }
  scanned++;
  content.split(/\r?\n/).forEach((line, index) => {
    if (patterns.some((pattern) => pattern.test(line))) {
      console.error(`secret pattern: ${file}:${index + 1}`);
      matches++;
    }
  });
}
console.log(
  `secrets: ${scanned} tracked text files scanned, ${matches} matches`,
);
process.exitCode = matches > 0 ? 1 : 0;
