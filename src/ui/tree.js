import {nodes,available,proficiency} from '../content/proficiencies.js';
import {submitDraft} from '../game/spells.js';
import {lead} from '../game/story.js';

const el=id=>document.getElementById(id);

export function proofTree(s,{show,sync,save,sound}) {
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
    submit.disabled=busy;
    submit.textContent=s.proofs[selected.id]?'Update proof':'Record proof';
    result.textContent=message || (s.building?'Complete the next proofs to bind the raft.':lead(s));
    el('to-pack').hidden=!s.inventory.axe || s.building || !!s.inventory.raft;
  }

  function select(node) {
    if (busy || !available(s,node)) return;
    selected=node;
    const page=s.drafts[node.id] || s.proofs[node.id];
    statement.value=page?.statement || '';
    proof.value=page?.proof || '';
    refresh();
  }

  statement.oninput=proof.oninput=()=>{
    s.drafts[selected.id]={statement:statement.value,proof:proof.value};
    save();
  };
  submit.onclick=async()=>{
    if (busy) return;
    busy=true;
    refresh('Reading…');
    let message;
    try {
      const answer=await submitDraft(s,selected.id,statement.value,proof.value);
      if(answer.accepted) {save();sound('page');}
      message=answer.message;
      if(answer.accepted){
        const next=nodes.find(n=>available(s,n)&&!s.proofs[n.id]);
        if(s.building && next){
          busy=false;
          select(next);
          message+=' The next page is open.';
        }else message+=' '+lead(s);
      }
    } catch {
      message='Unable to check this proof. Your draft is still here.';
    } finally {
      busy=false;
      sync();
      if(!el('tree').hidden) refresh(message);
    }
  };
  return ()=>{
    if(!s.inventory.book)return;
    show('tree','Proficiency');
    select(nodes.find(n=>available(s,n)&&!s.proofs[n.id]) || nodes.filter(n=>s.proofs[n.id]).at(-1) || nodes[0]);
  };
}
