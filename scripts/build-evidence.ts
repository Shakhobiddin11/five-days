import { mkdir, writeFile } from 'node:fs/promises';

const directory = new URL('../src/content/generated/', import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(
  new URL('evidence.json', directory),
  JSON.stringify(
    {
      sessions: [],
      decisions: [],
      aggregates: null,
      generatedAt: new Date().toISOString(),
    },
    null,
    2,
  ) + '\n',
);
console.log('evidence: stub (P6 implements parsing)');
