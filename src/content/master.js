// One sequence per checkpoint. Leaving a conversation never consumes a trial.
export const meeting=[
  ['Master','Your father told me you would come.'],
  ['You','When?'],
  ['Master','Forty-seven years ago.'],
  ['You','You must be thinking of someone else. He left Greyhaven three years ago.'],
  ['Master','I know. I counted twice.'],
  ['You','Did he make it to the Zermelo Islands?'],
  ['Master','I saw him off. He said you’d want to follow him. How much sorcery do you know?'],
  ['You','I’ve worked through the whole of Propositional Logic.'],
  ['Master','The whole of it? Who taught you?'],
  ['You','I taught myself. Georg gave me my father’s old book.'],
  ['Master','May I have a look?']
];
export const ashes=[
  ['You','What did you do that for?!'],
  ['Master','It was getting cold.'],
  ['You','That was my father’s book!'],
  ['Master','Yes. How do you prove a conjunction?'],
  ['You','What?'],
  ['Master','A conjunction. P and Q.'],
  ['You','You prove P and you prove Q. Now get it out of the fire!'],
  ['Master','You remembered that well enough. How do you prove ¬P?'],
  ['You','I’d assume P and show that it leads to a contradiction.'],
  ['Master','And how would you prove P → ⊥?'],
  ['You','I’d assume P and… hang on. That’s what I just said.'],
  ['Master','Well, let’s see. I’ll give you ¬P. Can you prove P → ⊥?']
];
export const discovery=[
  ['You','It’s the same proof both ways. I just swapped the signs.'],
  ['Master','Two sides of the same coin. When you write ¬P, you’re saying that P leads to falsehood.'],
  ['You','So I could have written P → ⊥ all along?'],
  ['Master','Yes. In fact, I think you’ll find you can manage the rest of these using → wherever you’d normally use ¬.']
];
export const ending=[
  ['You','Why bother with the sign at all?'],
  ['Master','You’re welcome to write it all out. I pay for the ink, though, so I’d rather you didn’t.'],
  ['Master','There’s no harm in a shorter name. The danger is forgetting what it stands for.'],
  ['You','Is that what happened to my father?'],
  ['Master','I don’t know. The last I saw of him, he was standing in the stern, waving his hat at me.'],
  ['You','Did you ever hear from him again?'],
  ['Master','No. But something washed ashore the following winter.'],
  ['Master','And before you ask, no, I’m not going to burn this one.']
];
export const farewell=[
  ['Master','You’re ready to cross the Falla-Sea. There’s a ship leaving Underhaven soon.'],
  ['Master','Give your father my regards. You can leave out the bit about the fire.']
];
export const trials=[
  [['¬P'],'P → ⊥','Open the goal with →. Use ¬ on P and ¬P to derive ⊥.'],
  [['P → ⊥'],'¬P','Open the goal with ¬. Use → on P and P → ⊥.'],
  [['P','¬P'],'⊥','Write both assumptions. Select the two lines and press → to derive ⊥.'],
  [['P'],'¬¬P','Select the goal and press → to assume ¬P. Use it with P, just as you did on the last page.'],
  [[], 'P → ¬¬P'],
  [['P','P → Q','¬Q'],'⊥'],
  [['P → Q','¬Q'],'¬P'],
  [['¬P','¬Q'],'¬(P ∨ Q)']
].map(([givens,goal,hint=''],i)=>({
  id:'p'+(26+i),level:26+i,trial:true,givens,goal,objects:[],
  info:hint?[hint]:[],tip:hint,freeMethods:true,
  distinguishNegation:i<2,hideNegationButton:i>=2,
  actions:['given','copy','match','intro','mp','apply',...(i===7?['cases','choose','either','switch']:[])]
}));
