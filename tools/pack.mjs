// Embed the native module graph for offline play. Source files use static,
// relative imports. Check each reachable module once in dependency order.
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {posix} from 'node:path';

const imports={};
async function embed(file,parents=[]) {
  if(imports[file])return;
  if(parents.includes(file))throw Error('Circular dependency: '+[...parents,file].join(' -> '));
  const source=await readFile(file,'utf8');
  const children=[];
  const code=source.replace(/^(import\s+[^;'"]*?from\s+|import\s*)['"]([^'"]+)['"]/gm,(_,prefix,specifier)=>{
    const name=posix.join(posix.dirname(file),specifier);
    if(!specifier.startsWith('.') || !name.startsWith('src/'))throw Error('Nonlocal import in '+file);
    children.push(name);
    return prefix+JSON.stringify(name);
  });
  for(const child of children)await embed(child,[...parents,file]);
  imports[file]='data:text/javascript;base64,'+Buffer.from(code).toString('base64');
}
await embed('src/main.js');
const files=await readdir('src',{recursive:true});
const orphans=files.filter(f=>f.endsWith('.js') && !imports['src/'+f.replaceAll('\\','/')]);
if(orphans.length)throw Error('Unused source modules: '+orphans.join(', '));

const css=await readFile('style.css','utf8');
const preview=process.argv.includes('--crescent');
const page=(await readFile('index.html','utf8'))
  .replace('<body>',preview?'<body data-start="crescent">':'<body>')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="src/main.js"></script>',()=>
    '<script type="importmap">'+JSON.stringify({imports})+'</script>\n  <script type="module">import "src/main.js"</script>');
if(!page.includes('type="importmap"') || !page.includes('<style>'))throw Error('Missing HTML entry point');
await mkdir('dist',{recursive:true});
await writeFile(preview?'dist/Proof-by-Magic-Crescent.html':'dist/Proof-by-Magic.html',page);
console.log('Built '+Object.keys(imports).length+' modules, '+Buffer.byteLength(page)+' bytes');
