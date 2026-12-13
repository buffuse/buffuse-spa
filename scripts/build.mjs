import { readFile, writeFile, access, stat } from 'node:fs/promises';
const [html, css, world, blockworks, app] = await Promise.all(['src/index.template.html','src/style.css','src/world.js','src/blockworks.js','src/app.js'].map(file=>readFile(file,'utf8')));
const javascript = world.replace('export class BuffuseWorld','class BuffuseWorld')+'\n'+blockworks.replace('export class BuffBlockworks','class BuffBlockworks')+'\n'+app;
if(javascript.includes('</script>'))throw new Error('Unexpected script closing tag');
await writeFile('dist/index.html',html.replace('/* INLINE_CSS */',()=>css).replace('/* INLINE_JS */',()=>javascript));
for(const file of ['dist/index.html','dist/assets/logo-dark.png','dist/assets/buffuse-mascot-atlas.png','dist/assets/buff-cute.png','dist/assets/buff-charging.png','dist/assets/buff-coding.png','dist/assets/buff-database.png','dist/assets/stickers.png']){
 await access(file);console.log(`${file}: ${(await stat(file)).size} bytes`);
}
console.log('Built a single HTML page with inline CSS/JS and relative image assets.');
