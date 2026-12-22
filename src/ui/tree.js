import {trialAvailable} from '../game/master.js';
import {trials} from '../content/master.js';
import {hasLogic,nodes,available,proficiency,nextPage} from '../content/proficiencies.js';
import {lessonFor} from '../content/lessons.js';
import {submitDraft,skipDraft,STORY_SKIP_ENABLED} from '../game/spells.js';
import {lead} from '../game/journey.js';
import {canCraftRaft} from '../game/inventory.js';
import {proofEditor,makeSession} from '../parchment/view.js';
import {verify} from '../verifier/kernel.js';

const el=id=>document.getElementById(id);

export function proofTree(s,{show,sync,save,sound,dialog}){
  const graph=el('graph');
  let selected,session,busy=false;
  const edges=nodes.flatMap(node=>node.requires.map(id=>{
    const [x,y]=nodes.find(n=>n.id===id).at;
    return '<line x1="'+x+'" y1="'+y+'" x2="'+node.at[0]+'" y2="'+node.at[1]+'"/>';
  }));
  graph.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+edges.join('')+'</svg>';
  const buttons=nodes.map((node,i)=>{
    const button=document.createElement('button');
    button.style.left=node.at[0]+'%';button.style.top=node.at[1]+'%';
    button.onclick=()=>select(node);
    graph.append(button);
    return button;
  });

  const editor=proofEditor(el('editor'),{
    autoSelectGivens:false,showHelp:info,
    changed(data){
      s.drafts[selected.id]={actions:structuredClone(data.actions)};
      save();
    },
    completed:complete
  });

  function tree(){
    if(!hasLogic(s)||busy)return;
    editor.cancelMotion();
    show('tree','Propositional Logic · '+proficiency(s)+'%');
    nodes.forEach((node,i)=>{
      const button=buttons[i],done=Boolean(s.proofs[node.id]),open=available(s,node);
      button.disabled=!open;
      button.className=done?'done':open?'open':'locked';
      button.setAttribute('aria-label','Vertex '+(i+1)+(done?', proven':open?', available':', locked'));
      button.textContent=done?'✓':'';
    });
    const extra=el('trials');
    extra.replaceChildren();
    for(const trial of trials){
      if(!trialAvailable(s,trial))continue;
      const button=document.createElement('button');
      button.textContent=trial.level+(s.proofs[trial.id]?' ✓':'');
      button.onclick=()=>select(trial);extra.append(button);
    }
    extra.hidden=!extra.children.length;
    el('result').textContent=lead(s);
    el('to-pack').hidden=!canCraftRaft(s);
  }

  function select(node){
    if(!node||busy)return;
    const unlocked=node.trial?trialAvailable(s,node):available(s,node);
    if(!unlocked)return;
    selected=node;
    const lesson=lessonFor(node.id),draft=s.drafts[node.id],record=s.proofs[node.id];
    try{
      if(Array.isArray(draft?.actions))session=makeSession(lesson,draft.actions);
      else if(Array.isArray(record?.proof)&&verify(lesson,record.proof).accepted)
        session={now:{lines:structuredClone(record.proof),pending:[],goal:null,done:true},past:[],future:[],actions:[]};
      else session=makeSession(lesson);
    }catch{session=makeSession(lesson);}
    if(node.trial)begin();else info();
  }

  function skipButtons(){
    for(const id of ['skip-info-proof','skip-scroll-proof'])
      el(id).hidden=!STORY_SKIP_ENABLED||!!s.proofs[selected.id];
  }

  function info(){
    if(!selected)return;
    const lesson=lessonFor(selected.id);
    show('proof-info','Page '+selected.id.slice(1));
    skipButtons();
    const body=el('lesson-copy');
    body.replaceChildren();
    for(const text of lesson.info){
      const p=document.createElement('p');p.textContent=text;body.append(p);
    }
    el('begin-proof').textContent=session.now.lines.length||session.now.pending.length?'Return to proof':'Begin';
  }
  function begin(){
    if(!selected||busy)return;
    show('scroll','Page '+selected.id.slice(1));
    skipButtons();
    const problem=lessonFor(selected.id);
    editor.open(problem,session);
    // A completed draft may have been saved just before the reward was recorded.
    if(session.now.done&&s.drafts[selected.id]?.actions)complete(session.now);
  }

  async function complete(snapshot,skip=false){
    if(busy||!selected||skip&&(editor.busy||!STORY_SKIP_ENABLED||s.proofs[selected.id]))return;
    busy=true;
    const node=selected;
    el('editor').inert=true;
    try{
      const answer=await (skip?skipDraft(s,node.id):submitDraft(s,node.id,snapshot.lines));
      if(answer.accepted){save();sound('page');}
      sync();
      if((!el('scroll').hidden||!el('proof-info').hidden)&&selected===node){
        if(answer.dialog?.trial){
          busy=false;
          select(answer.dialog.trial);
        }else if(answer.dialog)dialog(answer.dialog);
        else if(skip&&answer.accepted){busy=false;tree();}
        else editor.message(answer.message,!answer.accepted);
      }
    }catch{
      if(!el('scroll').hidden)editor.message('Unable to check this proof. Your draft is still here.',true);
    }finally{busy=false;el('editor').inert=false;}
  }
  for(const id of ['skip-info-proof','skip-scroll-proof'])el(id).onclick=()=>complete(null,true);
  el('begin-proof').onclick=begin;
  el('proof-tree-back').onclick=tree;
  el('info-tree-back').onclick=tree;
  window.addEventListener('keydown',e=>{
    if(el('scroll').hidden||editor.busy||busy||e.target.tagName==='INPUT')return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();editor.undo(e.shiftKey);}
  });
  return {tree,select,active:()=>select(nextPage(s)),leave:()=>editor.cancelMotion()};
}
