import {solutions} from './bay-proofs.js';
import {lessons,lessonFor} from '../src/content/lessons.js';
import {start,step} from '../src/verifier/editor.js';
const given=index=>({type:'given',index});
const intro={type:'intro'},match={type:'match'};
const actions=[
  [given(0),match],
  [given(0),given(1),{type:'pair',refs:[1,2]},match],
  [intro,given(0),match,given(1),match],
  [given(0),{type:'split',refs:[1]},match],
  [given(0),given(1),{type:'mp',refs:[1,2]},match],
  [given(1),{type:'apply',refs:[1]},given(0),match],
  [intro,given(0),{type:'pair',refs:[1,2]},match]
];
export function solveLesson(id){
  const p=lessonFor(id);
  const moves=p.level?solutions[p.level-8]:actions[lessons.indexOf(p)];
  return moves.reduce((s,a)=>step(p,s,a),start(p)).lines;
}
