// Placeholder trees. Each parent is a local node ID. The value used by the
// HUD can stay full while the learned set records genuine submissions.
export const fullBars = true;
function placeholder(id,name,names) {
  const nodes=names.map((title,i)=>({
    id:id+i, title, weight:[10,25,25,40][i],
    requires:[[],[id+0],[id+0],[id+1,id+2]][i],
    statement:''
  }));
  return {id,name,nodes};
}
export const fields=[
  placeholder('sun','Sunlight',['Kindle','Radiance','Ember','Daybreak']),
  placeholder('tide','Tide',['Ripple','Mist','Current','Cascade']),
  placeholder('moon','Moonlight',['Glimmer','Veil','Echo','Nightfall'])
];

export function proficiency(field,proofs,override=fullBars) {
  const weight=nodes=>nodes.reduce((n,a)=>n+a.weight,0);
  const total=weight(field.nodes);
  return override?100:total ? Math.round(weight(field.nodes.filter(n=>proofs[n.id]))*100/total):0;
}
