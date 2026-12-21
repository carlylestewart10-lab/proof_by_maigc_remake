// Anonymous pages, independent of which villager requests the next proof.
// Actions describe the teaching method; the kernel still checks every line.
export const lessons=[
  {givens:['P'],goal:'P',actions:['given','match'],
    info:['The statements above the horizontal line are your assumptions. You can use them at any point in your proof.',
      'Click P to write it on the parchment. The statement below the gap is what you need to prove.',
      'When the last line of your proof matches the statement below the gap, click Match.']},
  {givens:['P','Q'],goal:'P ∧ Q',actions:['given','pair','match'],
    info:['The symbol ∧ means “and”. If you know that P is true and Q is true, you can conclude that P ∧ Q is true.',
      'Click P and then Q in the assumptions above the line. Select the two statements you have just written, in that order, and press ∧.',
      'Click Match when your conclusion agrees with the statement below the gap.']},
  {givens:['P','Q'],goal:'P ∧ Q',actions:['given','intro','switch','match'],
    info:['You can also work backwards from the statement you want to prove. To prove P ∧ Q, it is enough to prove P and Q separately.',
      'Press ∧ with no fact selected to split the goal into two parts. In each part, write the relevant assumption and press Match.',
      'You can switch between the two parts by clicking their tabs.']},
  {givens:['P','P → Q'],goal:'Q',actions:['given','mp','match'],
    info:['The symbol → means “implies”. P → Q says that if P is true, then Q is true.',
      'Write both assumptions on the parchment. Select P and P → Q and press → to conclude Q.',
      'Finish the proof by pressing Match.']},
  {givens:['P','P → Q'],goal:'Q',actions:['given','apply','match'],
    info:['An implication can also help you work backwards. If you know P → Q and want to prove Q, it is enough to prove P.',
      'Write P → Q on the parchment, select that line and the goal Q, then press →. Your new goal is P.',
      'Write P from the assumptions and press Match. The implication will give you Q.']},
  {givens:['P ∧ Q'],goal:'Q',actions:['given','split','match'],
    info:['If P ∧ Q is true, both P and Q are true separately.',
      'Write P ∧ Q on the parchment, select it and press ∧. This gives you P and Q on separate lines.',
      'Press Match when the last line agrees with the goal.']},
  {givens:[],goal:'P → P',actions:['intro','match'],
    info:['To prove an implication, you may temporarily assume the statement on its left and try to prove the statement on its right.',
      'Press → to open a bracket. The assumption P appears inside it, and the new goal is P.',
      'Press Match. The bracket closes and P → P follows. The temporary assumption can only be used inside its bracket.']}
];

// Crescent Bay has two existing quests but its dedicated curriculum is
// still to come. Reuse these introductory exercises, including on old saves.
export function lessonFor(id){
  const n=Number(id.slice(1));
  return lessons[n-1]||lessons[(n-8)%2];
}
