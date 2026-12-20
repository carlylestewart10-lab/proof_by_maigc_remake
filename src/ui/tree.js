import {tasks} from '../content/dialogue.js';
import {taskName} from '../game/tasks.js';
import {nodes,available,proficiency,nextPage} from '../content/proficiencies.js';
import {submitDraft} from '../game/spells.js';
import {lead} from '../game/journey.js';
import {canCraftRaft} from '../game/inventory.js';

const el=id=>document.getElementById(id);

export function proofTree(s,{show,sync,save,sound,dialog}) {
  const graph=el('graph'), statement=el('statement'), proof=el('proof');
  const submit=el('submit'), result=el('result');
  let selected, busy=false;

  // Draw edges from the same prerequisites used by the game rules.
  const edges=nodes.flatMap(node=>node.requires.map(id=>{
    const [x,y]=nodes.find(n=>n.id===id).at;
    return '<line x1="'+x+'" y1="'+y+'" x2="'+node.at[0]+'" y2="'+node.at[1]+'"/>';
  }));
  graph.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+edges.join('')+'</svg>';
  const buttons=nodes.map(node=>{
    const button=document.createElement('button');
    button.style.left=node.at[0]+'%';
    button.style.top=node.at[1]+'%';
    button.onclick=()=>select(node);
    graph.append(button);
    return button;
  });

  function refresh(message='') {
    el('panel-title').textContent='Propositional Logic · '+proficiency(s)+'%';
    nodes.forEach((node,i)=>{
      const button=buttons[i], done=Boolean(s.proofs[node.id]), open=available(s,node);
      button.disabled=busy || !open;
      button.className=done?'done':open?'open':'locked';
      button.setAttribute('aria-pressed',String(selected===node));
      button.setAttribute('aria-label','Vertex '+(i+1)+(done?', proven':open?', available':', locked'));
      button.textContent=done?'✓':'';
    });
    const recorded=selected && s.proofs[selected.id];
    const owner=recorded?recorded.villager:s.task;
    el('assignment').textContent=owner ? taskName(owner)+' · '+tasks[owner].action :
      selected?'':(s.exploring?'Speak to a villager to discover a new spell.':'The first page is sealed. Speak to Bram about his axe.');
    el('writing').hidden=!selected;
    submit.disabled=busy || !selected;
    submit.textContent=recorded?'Update proof':'Record proof';
    let hint=lead(s);
    if(!selected)hint=s.exploring?(lead(s)||'Speak to a villager.'):'Look for the woodcutter in red, west of the fire.';
    else if(!recorded)hint='Record this proof to complete the task and earn '+selected.weight+'%.';
    result.textContent=message || hint;
    el('to-pack').hidden=!canCraftRaft(s);
  }

  function select(node) {
    if (busy || (node && !available(s,node))) return;
    selected=node;
    const page=node && (s.drafts[node.id] || s.proofs[node.id]);
    statement.value=page?.statement || '';
    proof.value=page?.proof || '';
    refresh();
  }

  statement.oninput=proof.oninput=()=>{
    s.drafts[selected.id]={statement:statement.value,proof:proof.value};
    save();
  };
  submit.onclick=async()=>{
    if (busy || !selected) return;
    busy=true;
    refresh('Reading…');
    let message;
    try {
      const answer=await submitDraft(s,selected.id,statement.value,proof.value);
      if(answer.accepted) {save();sound('page');}
      message=answer.message;
      if(answer.dialog && !el('tree').hidden)dialog(answer.dialog);
    } catch {
      message='Unable to check this proof. Your draft is still here.';
    } finally {
      busy=false;
      sync();
      if(!el('tree').hidden) refresh(message);
    }
  };
  return ()=>{
    if(!s.inventory.book || busy)return;
    show('tree','Proficiency');
    select(s.task?nextPage(s):nodes.filter(n=>s.proofs[n.id]).at(-1));
  };
}
