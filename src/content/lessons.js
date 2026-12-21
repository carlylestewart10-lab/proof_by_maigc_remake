// Anonymous pages, independent of which villager requests the next proof.
// Actions describe the teaching method; the kernel still checks every line.
export const lessons=[
  {givens:['P'],goal:'P',remindMatch:true,actions:['given','match'],
    info:['The statements above the horizontal line are your assumptions. You can use them at any point in your proof.',
      'Click P to write it on the parchment. The statement below the gap is what you need to prove.',
      'When the last line of your proof matches the statement below the gap, click Match.']},
  {givens:['P','Q'],goal:'P ∧ Q',remindMatch:true,actions:['given','pair','match'],
    info:['P ∧ Q means “P and Q”. If you know both statements, you can join them into one.',
      'What a button does depends on which lines you select. Write P and then Q from the assumptions. Select those two lines in that order and press ∧.',
      'Your last line should now read P ∧ Q. Press Match to finish.']},
  {givens:['P','Q'],goal:'P ∧ Q',actions:['given','intro','switch','match'],
    info:['This time, work backwards. What would be enough to prove P ∧ Q?',
      'Select the goal P ∧ Q below the gap and press ∧. Each part now has its own tab. Prove P in one tab and Q in the other, in either order.']},
  {givens:['P ∧ Q'],goal:'Q',actions:['given','split','match'],
    info:['If you know P ∧ Q, you know each part separately.',
      'Write P ∧ Q from the assumptions. Select the line you just wrote and press ∧. This time the button gives you two facts, P and Q.']},
  {givens:['P','P → Q'],goal:'Q',actions:['given','mp','match'],
    info:['P → Q means “if P, then Q”. If you also know P, you can conclude Q.',
      'Write both assumptions. Select the two lines above the gap and press →.']},
  {givens:['P','P → Q'],goal:'Q',actions:['given','apply','match'],
    info:['You can use the same implication backwards. If P would give you Q, it is enough to prove P.',
      'Write P → Q from the assumptions. Select that line and the goal Q, then press →. What can you use to prove your new goal?']},
  {givens:[],goal:'P → (Q → Q)',guidedAssumption:'Q',actions:['intro','assume','close','match'],
    info:['To prove P → (Q → Q), suppose P is true and try to prove Q → Q. Select the goal and press →. The bracket shows where you may use P.',
      'Now work forwards. Type Q and press Assume to open a second bracket. You already have Q inside it.',
      'Select that last line and press →. This closes the inner bracket and gives you Q → Q. Each temporary assumption is available only inside its own bracket.']}
];

// Crescent Bay has two existing quests but its dedicated curriculum is
// still to come. Reuse these introductory exercises, including on old saves.
export function lessonFor(id){
  const n=Number(id.slice(1));
  return lessons[n-1]||lessons[(n-8)%2];
}
