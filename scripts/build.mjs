import { access, stat } from 'node:fs/promises';
for (const file of ['dist/index.html', 'dist/style.css', 'dist/world.js', 'dist/app.js', 'dist/assets/buffuse-logo.png']) {
  await access(file);
  console.log(`${file}: ${(await stat(file)).size} bytes`);
}
console.log('Static build ready in dist/ — no dependencies required.');
