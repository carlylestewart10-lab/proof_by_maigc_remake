// One sequence per checkpoint. Leaving a conversation never consumes a trial.
export const meeting=[
  ['Master','Your father told me you would come.'],
  ['You','When?'],
  ['Master','Forty-seven years ago.'],
  ['You','You must be thinking of someone else. He left Greyhaven three years ago.'],
  ['Master','I know. I’ve counted twice. You’re welcome to check the leg of my chair.'],
  ['You','Did he make it to the Zermelo Islands?'],
  ['Master','I saw him off. He said you’d want to follow him. How much sorcery do you know?'],
  ['You','I’ve worked through the whole of Propositional Logic. Georg gave me this primer.'],
  ['Master','Red leather. A burn on the spine, just there. Your father used to read it in bed by candlelight.'],
  ['You','He drew that little star on the cover, didn’t he?'],
  ['Master','He did. May I see it?']
];
export const ashes=[
  ['You','What did you do that for?!'],
  ['Master','It was getting cold.'],
  ['You','That was my father’s book!'],
  ['Master','Yes. How do you prove a conjunction?'],
  ['You','What?'],
  ['Master','A conjunction. P and Q.'],
  ['You','You prove P and you prove Q. Now get it out of the fire!'],
  ['Master','Well, that’s the first chapter accounted for.'],
  ['You','You could have just asked me to close it.'],
  ['Master','I tried that with your father. He kept a finger in the page.'],
  ['Master','Come over to the desk. I’d like to see how much of the last chapter survived.']
];
export const lesson=[
  ['Master','There’s a little drawing of a cow on the last page. Do you remember it?'],
  ['You','The one with five legs?'],
  ['Master','That fifth one was meant to be a tail. Now, suppose I told you there was a cow in this room.'],
  ['You','There isn’t.'],
  ['Master','How do you know?'],
  ['You','If there were, I’d see it. I can see the whole room and there’s no cow.'],
  ['Master','You allowed me my cow for a moment. Then you showed me that it led to a contradiction.'],
  ['Master','Here. See if you can put that argument on paper.']
];
export const gift=[
  ['You','Each statement implies the other. They’re equivalent.'],
  ['Master','Equivalent? Have a look through this.'],
  ['Master','Your father left this with me. He said to give it to you if you ever came this far.'],
  ['You','He knew I’d come?'],
  ['Master','He hoped you wouldn’t.']
];
export const ending=[
  ['Master','What did you need the sign ¬ for?'],
  ['You','Nothing. I could use an implication every time. Why bother with the sign at all?'],
  ['Master','You’re welcome to write it all out. I pay for the ink, though, so I’d rather you didn’t.'],
  ['Master','There’s no harm in a shorter name. The danger is forgetting what it stands for.'],
  ['You','Is that what happened to my father?'],
  ['Master','On the Falla-sea, a mark on a chart can mean something quite different from what it meant when you left harbour. Take the lens. Read every mark through it.'],
  ['You','Did you ever hear from him again?'],
  ['Master','No. But something washed ashore the following winter.'],
  ['Master','And before you ask, no, I’m not going to burn this one.']
];
export const trials=[
  [['¬P'],'P → ⊥','Assume P and use ¬P to derive a contradiction.'],
  [['P → ⊥'],'¬P','Now prove the converse. Open the negated goal and use the implication.'],
  [['¬P'],'P → ⊥','Turn the lens on. What changed above the gap?'],
  [['P → ⊥'],'¬P','Try the reverse with the lens.'],
  [['P','¬P'],'⊥',''],
  [['P'],'¬¬P',''],
  [['P → Q','¬Q'],'¬P',''],
  [['¬P','¬Q'],'¬(P ∨ Q)','']
].map(([givens,goal,hint],i)=>({
  id:'p'+(26+i),level:26+i,trial:true,givens,goal,objects:[],
  info:hint?[hint]:['Use implication in place of negation.'],
  openingHints:hint?[hint]:[],tip:hint,freeMethods:true,
  bracket:i<2,lens:i>=2,requireLens:i===2,
  actions:['given','copy','match','intro','mp','apply',...(i===7?['cases','choose','either','switch']:[])]
}));
export const afterTrial=[
  [['Master','Now turn the parchment over. Can you go the other way?']],
  null,
  [['You','I only had to copy the assumption.'],['Master','Very good. Do you think you could manage that again?']],
  [['You','They’re the very same statement!'],['Master','Exactly. We write ¬P as a short way of writing P → ⊥. The lens has simply unfolded the definition.']],
  [['Master','Keep the lens close. There’s a second sign hidden inside the first on this page.']],
  [['Master','Do you remember freeing Bartholomew? Try his spell again.']],
  [['Master','One last page. This one bears a mark from the skin of a mango.']],
  null
];
