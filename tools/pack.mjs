// Embed the native module graph for offline play. Source files use static,
// relative imports. Check each reachable module once in dependency order.
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {posix} from 'node:path';

let imports;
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
const reachable=new Set();
await mkdir('dist',{recursive:true});
const gatePreview=process.argv.includes('--master');
const cavePreview=process.argv.includes('--cave');
const story=cavePreview||process.argv.includes('--story');
const preview=gatePreview?'crescent':cavePreview?'cave':story?'crescent':process.argv.includes('--underhaven')?'underhaven':process.argv.includes('--crescent')?'crescent':null;
for(const [entry,html,cssFile,out] of [
  ['src/main.js','index.html','style.css',gatePreview?'Proof-by-Magic-Master':cavePreview?'Proof-by-Magic-Masters-Cave':story?'Proof-by-Magic-Underhaven-Story':preview?'Proof-by-Magic-'+(preview==='underhaven'?'Underhaven':'Crescent'):'Proof-by-Magic'],
  ['src/grove.js','grove.html','grove.css','Proof-by-Magic-Groves'],
  ['src/parchment/main.js','parchment.html','parchment.css','Proof-Parchment']
]){
  imports={};
  await embed(entry);
  for(const name of Object.keys(imports))reachable.add(name);
  const css=await readFile(cssFile,'utf8');
  const paper=await readFile('paper.css','utf8');
  const editorStyle=await readFile('proof-editor.css','utf8');
  const page=(await readFile(html,'utf8'))
    .replace('<body>',preview&&html==='index.html'?'<body data-start="'+preview+'"'+(gatePreview?' data-story="gate"':story?' data-story="yes"':'')+'>':'<body>')
    .replace(`<link rel="stylesheet" href="${cssFile}">`,()=>'<style>'+css+'</style>')
    .replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+paper+'</style>')
    .replace('<link rel="stylesheet" href="proof-editor.css">',()=>'<style>'+editorStyle+'</style>')
    .replace(`<script type="module" src="${entry}"></script>`,()=>
      '<script type="importmap">'+JSON.stringify({imports})+'</script>\n  <script type="module">import "'+entry+'"</script>');
  if(!page.includes('type="importmap"') || !page.includes('<style>'))throw Error('Missing HTML entry point');
  await writeFile('dist/'+out+'.html',page);
  console.log(out+' — '+Object.keys(imports).length+' modules, '+Buffer.byteLength(page)+' bytes');
}
const files=await readdir('src',{recursive:true});
const orphans=files.filter(f=>f.endsWith('.js') && !reachable.has('src/'+f.replaceAll('\\','/')));
if(orphans.length)throw Error('Unused source modules: '+orphans.join(', '));
