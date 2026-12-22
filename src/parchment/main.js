import {start} from '../verifier/editor.js';
import {proofEditor,makeSession} from './view.js';
import {exercises} from './exercises.js';
import {trials} from '../content/master.js';
import {logic} from '../content/logic.js';
import {night} from './night.js';

const el=id=>document.getElementById(id);
const pages=[...logic,...trials];
const listOfProblems=[...exercises,...pages];
const sessions=new Map();
let problem;
const editor=proofEditor(el('editor'),{
  changed:menu,showHelp:()=>el('guide').showModal(),
  nextExercise:()=>load((listOfProblems.indexOf(problem)+1)%listOfProblems.length)
});
function menu(){
  const list=el('lesson');list.replaceChildren();
  pages.forEach(p=>list.add(new Option((sessions.get(p)?.now.done?'✓ ':'')+'Level '+p.level+' · '+p.goal,listOfProblems.indexOf(p))));
  exercises.forEach((p,i)=>list.add(new Option((sessions.get(p)?.now.done?'✓ ':'')+(i+1)+'. '+p.name,listOfProblems.indexOf(p))));
  list.add(new Option('+ New exercise…','new'));list.value=String(listOfProblems.indexOf(problem));
}
function load(i){
  problem=listOfProblems[i];
  if(!sessions.has(problem))sessions.set(problem,makeSession(problem));
  editor.open(problem,sessions.get(problem));menu();
}
el('lesson').onchange=e=>{
  if(e.target.value!=='new')return load(Number(e.target.value));
  menu();el('error').textContent='';el('custom').showModal();
};
el('create').onsubmit=e=>{
  e.preventDefault();
  const split=(id,re)=>el(id).value.split(re).map(x=>x.trim()).filter(Boolean);
  const p={name:'Custom proof',theory:el('theory').value||'logic',objects:split('names',/,/),givens:split('premises',/\n/),goal:el('target').value};
  try{start(p);}catch(error){el('error').textContent=error.message;return;}
  listOfProblems.push(p);exercises.push(p);el('custom').close();load(listOfProblems.length-1);
};
el('cancel').onclick=()=>el('custom').close();
window.addEventListener('keydown',e=>{
  if(editor.busy||el('guide').open||el('custom').open)return;
  if(e.key==='Escape')editor.clearSelection();
  if(e.target.tagName==='INPUT')return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();editor.undo(e.shiftKey);}
});
load(listOfProblems.indexOf(trials[0]));
night();
