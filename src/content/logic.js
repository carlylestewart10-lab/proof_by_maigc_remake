// Each run of pages belongs to one interaction. The viewer and adventure
// read the same problems, in the same order, starting after Greyhaven.
// A string keeps continuous guidance. An array supplies only the opening
// prompts, one per successful editor action, with no ongoing solution hints.
export const logic=[
  ['extractVenom',['P'],'P ∨ Q','either',
    'P ∨ Q means “P or Q”. It is true if at least one of the two statements is true. You already know P, so you have enough.',
    'Write P, select its line and press ∨. Type Q and choose P ∨ … to keep P on the left.'],
  ['venomWard',['Q'],'P ∨ Q','choose',
    'This time you know Q. You can work backwards by choosing which side of P ∨ Q to prove.',
    'Select the goal and press ∨. Choose Q, then write Q from the assumptions.'],

  ['hole',['P ∨ P'],'P','cases',
    'When you know that at least one side is true, but you don’t know which, you can try both possibilities. This is called proof by cases.',
    'Write P ∨ P, select that line and press ∨. Both tabs ask you to prove P. In this example each case already gives you P. Match in both tabs.'],
  ['hole',['P ∨ Q','P → R','Q → R'],'R','cases mp apply',
    'Now the cases are different. You must reach the same conclusion, R, in both. You can only use the P or Q supplied by a case inside its own bracket.',
    'Open cases on P ∨ Q. In each tab, use the relevant implication to prove R. You can work forwards or backwards, as you did in Greyhaven.'],
  ['cups',['P ∨ Q'],'Q ∨ P','cases choose',
    'You need to prove Q ∨ P, but you don’t yet know which side to choose. Find out what you have in each case first.',
    'Open cases on the written fact P ∨ Q. In each case, select the goal and press ∨ to choose the side you can prove.'],

  ['mirror',['P','¬P'],'⊥','mp',
    '¬P means “P is false”. The symbol ⊥ stands for a contradiction. If you have both P and ¬P, you have a contradiction.',
    'Write both assumptions, select the two lines above the gap and press ¬.'],
  ['mirror',['P'],'¬¬P','intro mp',
    'How can you prove that a statement is false? Suppose it is true for a moment. If that leads to a contradiction, you have proved its negation.',
    'Here the statement you want to rule out is ¬P. Select the goal ¬¬P and press ¬. The bracket gives you ¬P and asks for ⊥. Write P and use the two lines together.'],
  ['release',['P → Q','¬Q'],'¬P','intro mp',
    'To prove ¬P, suppose P is true. Then Q would follow. But you already know ¬Q.',
    'Select ¬P below the gap and press ¬. Use P and P → Q to get Q. Write ¬Q and combine it with Q.'],
  ['release',['S → T','¬T'],'¬S','intro apply mp',
    'Try the same argument with different letters. What would happen if S were true?',
    ['Open the negated goal by assuming S.','Write ¬T and use it to work backwards from ⊥.']],

  ['trunk',['P','¬P'],'Q','explode mp',
    'From a contradiction you can deduce any statement. Even Q, which has nothing to do with P. This rule is sometimes called explosion.',
    ['Select Q below the gap and press ⊥.']],
  ['moths',['P ∨ Q','¬P'],'Q','cases explode mp',
    'One of your cases is impossible. You still need to prove Q in that tab. This is where the previous rule helps.',
    ['Write P ∨ Q and open cases.','Use ⊥ in the impossible case.']],

  ['bark',['¬P','¬Q'],'¬(P ∨ Q)','intro cases mp',
    'This time you want to rule out a whole statement. Suppose P ∨ Q is true. You need to show that either possibility leads to a contradiction.',
    ['Open the negated goal.','Consider the two cases in your new assumption.']],
  ['bark',['¬P ∧ ¬Q'],'¬(P ∨ Q)','split intro cases mp',
    'You have the same information as before, now written on a single line. Can you separate it before opening the cases?',
    ['Separate the conjunction before opening cases.','Both facts will be available in either case.']],

  ['seal',['P','¬(P ∧ Q)'],'¬Q','intro pair mp',
    'You know P. You also know that P and Q cannot both be true. To show that Q is false, start by assuming Q.',
    ['Start by assuming Q.','What would contradict ¬(P ∧ Q)?']],
  ['seal',['Q','¬(P ∧ Q)'],'¬P','intro pair mp',
    'The roles have switched. Which statement must you temporarily assume this time?',
    ['Open the negated goal.','Keep P first if you join the two facts.']],
  ['treaty',['¬(P ∧ Q)'],'P → ¬Q','intro pair mp',
    'Previously you were given P. Now the implication lets you assume it. Inside that bracket, how can you prove that Q is false?',
    ['Open the implication.','How can you rule out Q?']],
  ['lower',['P','¬(P ∧ Q)'],'P ∧ ¬Q','intro pair mp',
    'A negation can be just one part of a larger goal. Prove each part separately. The first is given. The second is a problem you have solved before.',
    ['Split the goal into its two parts.']],
  ['upper',['P ∨ Q','¬(P ∧ Q)'],'(P ∧ ¬Q) ∨ (Q ∧ ¬P)','cases choose intro pair mp',
    'At least one of P and Q is true, and they cannot both be true. Show that exactly one is true.',
    ['Start with the disjunction in your assumptions.','Open cases before choosing a side of the goal.']]
].map(([task,givens,goal,method,idea,guidance],i)=>{
  const openingHints=Array.isArray(guidance)?guidance:null;
  const tip=openingHints?openingHints.join(' '):guidance;
  return {
    task,level:i+8,givens,goal,info:[idea,...(openingHints||[tip])],tip,objects:[],
    ...(openingHints?{openingHints}:{}),
    actions:['given','copy','match','switch',...method.split(' ')]
  };
});
