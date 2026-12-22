// One sequence per checkpoint. Leaving a conversation never consumes a trial.
export const meeting=[
  ['Master','Your father told me you would come.'],
  ['You','When?'],
  ['Master','Forty-seven years ago.'],
  ['You','You must be thinking of someone else. He left Greyhaven three years ago.'],
  ['Master','I know. I counted the winters here. I used to cut a mark in the leg of that chair.'],
  ['You','Did he make it to the Zermelo Islands?'],
  ['Master','I saw him off. He made me promise to teach you before I let you follow him. How far have you got?'],
  ['You','I’ve worked through the whole of Propositional Logic. Georg gave me this primer.'],
  ['Master','Red leather. A burn on the spine, just there. Your father used to read it in bed by candlelight.'],
  ['You','He drew that little star on the cover, didn’t he?'],
  ['Master','He did. May I see it?']
];
export const ashes=[
  ['You','What have you done?!'],
  ['You','He wrote in the margins. I haven’t even read all of it!'],
  ['Master','I know. I’m sorry.'],
  ['You','Then get it out!'],
  ['Master','On our first crossing, your father went overboard trying to save a book. When I pulled him out, he was still holding it.'],
  ['Master','He asked me to teach you to let go of it here, while the only thing at stake was paper.'],
  ['You','It wasn’t just paper. You could have asked me.'],
  ['Master','Yes. I should have.'],
  ['Master','Take as long as you need. I’ll be at the desk.']
];
export const lesson=[
  ['Master','There’s a little drawing of a cow on the last page. Do you remember it?'],
  ['You','The one with five legs?'],
  ['Master','He never could draw. Suppose I told you there was a cow in this room.'],
  ['You','There isn’t.'],
  ['Master','How do you know?'],
  ['You','If there were, I’d see it. I can see the whole room and there’s no cow.'],
  ['Master','You allowed me my cow for a moment. Then you showed me that it led to a contradiction.'],
  ['Master','That’s what I want you to write down. From memory.']
];
export const gift=[
  ['You','Each statement implies the other. They’re equivalent.'],
  ['Master','Yes. But look a little closer.'],
  ['Master','Your father left this with me. He said to give it to you if you ever came this far.'],
  ['You','He knew I’d come?'],
  ['Master','He hoped you wouldn’t.']
];
export const ending=[
  ['Master','What did you need the sign ¬ for?'],
  ['You','Nothing. I could use an implication every time. Why bother with the sign at all?'],
  ['Master','Try writing out the last page of that primer in full. You’ll be grateful for every inch of ink he saved you.'],
  ['Master','There’s no harm in a shorter name. The danger is forgetting what it stands for.'],
  ['You','Is that what happened to my father?'],
  ['Master','On the Falla-sea, a mark on a chart can mean something quite different from what it meant when you left harbour. Take the lens. Read every mark through it.'],
  ['You','Did you ever hear from him again?'],
  ['Master','No. But something washed ashore the following winter.'],
  ['Master','I wanted you to see the first one burn before I showed you this.']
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
  [['You','I only had to copy the assumption.'],['Master','Look at the other one.']],
  [['You','They’re the very same statement!'],['Master','Exactly. We write ¬P as a short way of writing P → ⊥. The lens has simply unfolded the definition.']],
  [['Master','Keep the lens close. There’s a second sign hidden inside the first on this page.']],
  [['Master','Do you remember freeing Bartholomew? Try his spell again.']],
  [['Master','One last page. This one bears a mark from the skin of a mango.']],
  null
];
