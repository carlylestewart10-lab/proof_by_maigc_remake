// Offline distribution for people without a local web server. Keep native ES
// modules, replacing the relative specifiers with embedded module names.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {posix} from 'node:path';
const imports={};
async function embed(file) {
  if(imports[file])return;
  let source=await readFile(file,'utf8');
  const children=[];
  source=source.replace(/from ['"](.+?)['"]/g,(_,specifier)=>{
    const name=posix.join(posix.dirname(file),specifier);
    children.push(name);
    return 'from "'+name+'"';
  });
  imports[file]='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
  await Promise.all(children.map(embed));
}
await embed('src/main.js');
const css=await readFile('style.css','utf8');
const page=(await readFile('index.html','utf8'))
  .replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
  .replace('<script type="module" src="src/main.js"></script>',
    '<script type="importmap">'+JSON.stringify({imports})+'</script>\n  <script type="module">import "src/main.js"</script>');
await mkdir('dist',{recursive:true});
await writeFile('dist/Proof-by-Magic.html',page);
