// Each scene has a stable save key. The last line before the action can
// be revisited until the player commits it. Some actions open one or more pages before their result.
const up='crescent',down='underhaven';
export const voices={
  Oswald:106,Bartholomew:107,Agnes:82,Beatrice:60,Physician:98,Gravedigger:99,
  Reader:97,Adaria:'healer',Silas:61,Master:'master',You:'player'
};
export const scenes=[
  ['invitation',up,'healer','Ask Adaria about the sealed passage.',[
    ['Adaria','A master? There is one. He lives behind the carved passage in the northern cliffs. I used to take him soup. It’s been years since I last saw him.'],
    ['Adaria','The passage has been sealed for some time. A disagreement concerning the ownership of a mango, if memory serves me.'],
    ['Adaria','You should speak to the village headman. Although I believe he is currently attending a funeral.'],
    ['You','Whose funeral?']
  ],'Listen', ['Adaria','His own, rather unfortunately.\n\nFollow the flowers west. You can still catch the procession.']],
  ['funeral',up,'coffin','Follow the flowers west to Oswald’s funeral.',[
    ['Reader','We gather to lay to rest Oswald, our beloved headman. He served this village for twenty-three years. Many of us here today—'],
    ['???','Would somebody PLEASE explain to me what is going on?'],
    ['Gravedigger','He slept clean through breakfast. The doctor called it. By the time he woke up we’d paid for the procession, the flowers and a very nice lunch.'],
    ['Physician','I have been practising medicine for thirty-seven years. I think I can recognise a dead man.'],
    ['Oswald','YOU BLOODY WELL CAN’T.'],
    ['Physician','Muscular contractions. Quite common.'],
    ['You','Ask him something only a living man could answer.'],
    ['Physician','Oswald, how many fingers am I holding up?'],
    ['Oswald','Three. And if you come any nearer I shall have one of them.']
  ],'Open the coffin',['Physician','I see.\n\nWould you excuse me a moment?']],
  ['depth',up,'Oswald','Speak to Oswald beside the open coffin.',[
    ['Oswald','Who dug that grave?'],
    ['Gravedigger','I did, sir.'],
    ['Oswald','How deep did you dig?'],
    ['Gravedigger','About six feet.']
  ],'Listen',['Oswald','Oh, you magnificent idiot.\n\nThere. Hear that knocking? Take the ladder. If anybody asks, I was dead when it happened.']],
  ['hole',up,'grave','Climb down into the grave and investigate the knocking.',[
    ['Below the grave','At the foot of the ladder, the shovel is wedged between two broken floorboards. A folded letter sticks out of the gap.'],
    ['Formal complaint','This is the third time this year.\n\nKindly remove the shovel from our municipal library.']
  ],'Pull out the shovel and mend the floor',['Below the grave','You pull the shovel free. Through the gap you catch a glimpse of a man standing upside down among rows of books. Then the boards slide shut.']],
  ['explain',up,'Oswald','Climb out and ask Oswald about the library.',[
    ['Oswald','We share the island. We live in Crescent Bay. The people underneath live in Underhaven. They call themselves Crescent Bay and they call us Underhaven.'],
    ['You','How do you tell which village anybody means?'],
    ['Oswald','For clarity, I usually call them the idiots.\n\nThe master used to settle our disputes. Then he shut himself in the cliff. Eleven years since we last spoke.'],
    ['Oswald','Try the apparatus by the grave. An exceptionally sophisticated piece of sorcery.']
  ],'Take the tin cup',['You','Isn’t it just a piece of string?'],['Oswald','That’s precisely what makes it so sophisticated.']],
  ['cups',up,'grave','Tie the two ends of the string together at the grave.',[
    ['Tin cup','You draw the string tight. A teaspoon rattles against a saucer somewhere beneath your feet.'],
    ['Beatrice','Hello? Is that Oswald?'],
    ['Oswald','Unfortunately.'],
    ['Beatrice','I thought you were dead.'],
    ['Oswald','So did everybody else, apparently.']
  ],'Ask about the passage',['Beatrice','You’ll need our half of the door. Come down and ask Agnes for the old agreement. Bartholomew can get you here. His workshop is by the eastern treehouses.']],
  ['inventor',up,'inventor','Visit Bartholomew’s workshop in the east.',[
    ['Bartholomew','Ah! A visitor! Would you mind passing me that chair?'],
    ['You','How did you get up there?'],
    ['Bartholomew','A considerable achievement, actually. Getting down has proved somewhat less impressive.'],
    ['Bartholomew','I invented a spell that reverses the direction in which one falls. Nine days up here and I still haven’t worked out how to undo it.']
  ],'Offer a hand',['Bartholomew','Bring me the plumb bob and the little mirror. I want to see what the spell looks like from your end.']],
  ['weight',up,'plumb','Pick up the brass plumb bob left of the workshop.',[['Workbench','A brass weight swings on a thread. It points straight up.']],'Untie the weight',['Workbench','The weight tugs your hand towards the roof.']],
  ['mirror',up,'mirror','Collect the mirror on the right of the workshop.',[['Looking glass','In the mirror, Bartholomew is standing on the floor. Two lines of writing glint along the frame. One is trying to erase the other.']],'Read the inscription',['Looking glass','You take the mirror. Beneath the two lines, a third appears in Bartholomew’s cramped handwriting.']],
  ['release',up,'inventor','Help Bartholomew reverse his spell.',[['Bartholomew','Hold the weight beside the mirror. See that line? That’s the inverse! I wrote it on the back of the first spell.\n\nDo stand clear.']],'Reverse the spell',['Bartholomew','Thank you. I was beginning to wonder if anyone would come.\n\nHere, put these boots on. Your first crossing has to be through the hollow tree just south of here. Once you’ve done it, you can turn over wherever you have solid ground beneath your feet.']],
  ['trunk',up,'hollow','Cross through the hollow tree south of the workshop.',[['Hollow tree','You step inside the hollow wearing Bartholomew’s boots. A single root runs the length of the trunk. At one end it grows down into the soil. At the other it grows up into the very same soil.']],'Cross to Underhaven',['Underhaven','You step out of the hollow. The soles of your boots are still warm.\n\nFrom now on, press G or tap ↻ to turn over on solid ground.']],
  ['library',down,'Agnes','Find Agnes at the library in the south.',[
    ['Agnes','Were you the one who mended the ceiling? Thank you. I’ve had to move those shelves twice this year.'],
    ['You','I’m looking for the master. My father may have visited him.'],
    ['Agnes','Yes, I remember him. Polite fellow. Terrible handwriting. Borrowed three books, returned two.'],
    ['Agnes','If you’re here on his behalf, I should inform you that the outstanding fine is now sufficient to purchase a modest fishing vessel.']
  ],'Ask what he read',['Agnes','He spent days reading the old account of the passage. It’s open on my desk. If you can save any of it, please do. The moths got to it last night.']],
  ['moths',down,'folio','Preserve the writing on the library desk.',[['The account of the passage','The paper is intact. The ink is vanishing under the wings of a pale blue moth. In the margin you recognise the peculiar backward curl of your father’s handwriting.']],'Preserve the ink',['Underlined three times','“The entrance may only be opened by agreement between those who dwell above and those who dwell below.”\n\nAgnes sighs. “You’d better see Beatrice, then. We’re at war.”']],
  ['war',down,'Beatrice','Ask Beatrice at Lantern Quay about the war.',[
    ['Beatrice','Eleven years ago, a mango came up through the old road between the library and Blue Cap Terrace. It grew for a week. Then it stopped. It’s been there ever since.'],
    ['You','Why does Oswald think it belongs to him?'],
    ['Beatrice','He says it grew in his village. My mother was the one who dug it out of the ground. I was there.'],
    ['Beatrice','I have absolutely no interest in that wretched mango. What I am interested in is an admission, in writing, that it was ours.']
  ],'Ask to see it',['Beatrice','Follow the road from the library towards Blue Cap Terrace. You’ll see where my mother caught the skin with her spade.']],
  ['roots',down,'mango','Find the mango between the library and Blue Cap Terrace.',[
    ['Underhaven','The rounded tip of an enormous mango protrudes from the ground. A pale scar runs down one side and disappears into the soil.']
  ],'Brush away the soil',['Underhaven','Even a hand’s breadth below the surface, the fruit is still getting wider. Turn over here to see what lies on the other side.']],
  ['bark',up,'mango','Inspect the other half of the mango in the jungle.',[
    ['Crescent Bay','A short stem and a pair of leaves grow from the top of the fruit. Near the ground you can just make out a pale line. The moment you touch it, it fades.']
  ],'Trace the scar',['Crescent Bay','The cut from the spade continues here. You’ve been looking at opposite ends of the same mango.']],
  ['ownership',up,'Oswald','Tell Oswald what you found on the other side.',[
    ['Oswald','I remember the morning it appeared. There was a little nick in the skin. I always wondered what made it.'],
    ['You','Beatrice’s mother caught it with her spade. The bottom half is in their village. The cut runs right through to our side.'],
    ['Oswald','So it belongs to both of us.'],
    ['Oswald','I suppose I owe her a letter.']
  ],'Propose a prisoner exchange',['Oswald','When Beatrice laid claim to the mango, some of our lads stole her monkey. Her brother came over the next morning and stole our best laying hen to get even.'],['Oswald','I told Beatrice we’d give her the monkey back if she returned the hen. Trouble is, he got hold of the key to his cage last night. He’s up in the trees west of here.']],
  ['chase',up,'monkey','Catch the monkey on the low branch in the western grove.'],
  ['bait',up,'monkey','Follow the monkey to the fruit basket.',[['Fruit basket','He’s back in the tree, watching the basket. You could lay a trail of banana slices to the cage and wait for him there.']],'Lay the banana slices',['Fruit basket','You leave the last slice beside the cage. The branches rustle overhead.']],
  ['seal',up,'monkey','Approach the monkey beside the cage.',[['The ambassador','He sits down beside you to eat. Among the spoons and stolen keys is a brass seal. The same carved circle as the door in the cliff. Two fine bands of light bind it to the chain.']],'Lift the enchantment',['The master’s seal','The brass warms in your hand. The monkey pockets a spoon and climbs onto your shoulder.']],
  ['parade',down,'Beatrice','Take the monkey to Beatrice at Lantern Quay.',[['Beatrice','He remembers the cut? Then I believe you. Tell Oswald I’ll sign, provided he does too.']], 'Request the Colonel’s release',['Beatrice','You’ll find Silas and the Colonel by the two red flags.']],
  ['colonel',down,'colonel','Collect the chicken at the red flags beside Beatrice.',[['Silas','By order of the headwoman, the prisoner is hereby restored to the full enjoyment of her civil liberties, including the right to scratch, roost and—'],['Beatrice','She’s trying to climb onto his shoulder, Silas.']],'Call the peace conference',['Beatrice','Bring them both to the hollow trunk. Oswald’s waiting for us.']],
  ['treaty',down,'hollow','Meet both headmen inside the hollow trunk in the west.',[['Oswald','I won’t conduct negotiations with that woman standing on the ceiling.'],['Beatrice','You are on the ceiling, Oswald.'],['The old treaty','A line appears in both copies. “Only the village above may sign first.” Each signature disappears as soon as it is written.']],'Sign both copies together',['The peace of Crescent Bay','The ink holds. Outside, the first traders cross the trunk. Oswald and Beatrice agree to meet you at the passage.']],
  ['lower',down,'gate','Insert the master’s seal into the southern cliff door.',[['Beatrice','I haven’t stood here since he left. You can still see where he rested his walking stick.']],'Insert the seal',['The lower door','A stone wheel slides forward. You turn it until the two lower carvings glow. Somewhere above, a second wheel turns with it.']],
  ['upper',up,'gate','Turn over and align the upper wheel in the northern cliff.',[['Oswald','The lower marks are already lit. The other two are backwards. Easy now.']],'Turn the wheel in reverse',['The passage','The stone parts a finger’s breadth. Then it stops. Someone is holding it shut from the other side.']],
  ['voice',up,'gate','Listen at the opening in the stone.',[
    ['???','Go away.'],['Oswald','Master?'],['???','Particularly you, Oswald.'],
    ['You','I’m looking for my father.'],['???','What’s your name?'],['You','{name}'],['???','…'],['???','How old are you?'],
    ['You','I’ve only just come of age.'],['???','No. That can’t be right.\n\nPut your hand on the stone. If it lets you through, you may come in.']
  ],'Lay your hand on the stone',['The passage','The stone slides aside. A flight of steps leads down into the cliff.']]
];
export const revelation=[
  ['Master','Your father told me you would come.'],
  ['You','When?'],
  ['Master','Forty-seven years ago.']
];
export const order=Object.fromEntries(scenes.map(([key],i)=>[key,i]));

// Brief responses between consecutive pages. The scene's normal result
// only plays once the final page has been verified.
export const interludes={
  hole:['Below the grave','The first board knits itself together. Someone underneath taps twice on the other one.'],
  mirror:['Looking glass','The first line goes still. In the glass, the second is slowly crossing itself out.'],
  release:['Bartholomew','That’s one foot down. I’d be very grateful if you could manage the other.'],
  bark:['Crescent Bay','The line comes back under your fingertips. A few inches farther on, it disappears into the soil.'],
  seal:['The ambassador','One band snaps. The monkey holds the seal out to you, then pulls it back to inspect the other band.']
};
