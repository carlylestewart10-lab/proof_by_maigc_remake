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
const mp=(...refs)=>({type:'mp',refs});
const master=[
  [{...intro,symbol:'→'},given(0),{...mp(1,2),symbol:'¬'},match],
  [{...intro,symbol:'¬'},given(0),{...mp(1,2),symbol:'→'},match],
  [given(0),given(1),mp(1,2),match],
  [intro,given(0),mp(1,2),match],
  [intro,intro,mp(1,2),match],
  [given(0),given(1),mp(1,2),given(2),mp(3,4),match],
  [intro,given(0),mp(1,2),given(1),mp(3,4),match],
  [intro,{type:'cases',refs:[1]},given(0),mp(2,3),match,given(1),mp(2,3),match]
];
export function lessonActions(id){
  const p=lessonFor(id);
  return p.trial?master[p.level-26]:p.level?solutions[p.level-8]:actions[lessons.indexOf(p)];
}
export function solveLesson(id){
  const p=lessonFor(id);
  return lessonActions(id).reduce((s,a)=>step(p,s,a),start(p)).lines;
}
