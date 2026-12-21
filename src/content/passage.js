// Each scene has a stable save key. The last line before the action can
// be revisited until the player commits it. No scene awards proof credit.
const up='crescent',down='underhaven';
export const voices={
  Oswald:106,Bartholomew:107,Agnes:82,Beatrice:60,Physician:98,Gravedigger:99,
  Reader:97,Adaria:'healer',Silas:61,Master:'elder',You:'player'
};
export const scenes=[
  ['invitation',up,'healer','Ask Adaria about the sealed passage.',[
    ['Adaria','A master? There is one. He lives behind the carved passage in the northern cliffs. I used to take him soup. Then one day he sent the bowl back through the stone.'],
    ['Adaria','The passage has been sealed for some time. A disagreement concerning the ownership of a mango, if memory serves me.'],
    ['Adaria','You should speak to the village headman. Although I believe he is currently attending a funeral.'],
    ['You','Whose funeral?']
  ],'Listen', ['Adaria','His own, rather unfortunately.\n\nFollow the flowers west. And do try to look sad.']],
  ['funeral',up,'coffin','Follow the flowers west to Oswald’s funeral.',[
    ['Reader','We gather to lay to rest Oswald, our beloved headman. A man of few words, who never once raised his voice in anger—'],
    ['???','Would somebody PLEASE explain to me what is going on?'],
    ['Gravedigger','He slept clean through breakfast. The doctor called it. By the time he woke up we’d paid for the procession, the flowers and a very nice lunch.'],
    ['Physician','I have been practising medicine for thirty-seven years. I think I can recognise a dead man.'],
    ['Oswald','YOU BLOODY WELL CAN’T.'],
    ['Physician','Muscular contractions. Quite common.'],
    ['You','Ask him something only a living man could answer.'],
    ['Physician','Oswald, how many fingers am I holding up?'],
    ['Oswald','Three. And if you come any nearer I shall have one of them.']
  ],'Open the coffin',['Physician','I shall amend the certificate. Under “cause of death” I’ll put “pending”.']],
  ['depth',up,'Oswald','Speak to Oswald beside the open coffin.',[
    ['Oswald','Right. Who ordered the little sandwiches? And who dug that enormous hole?'],
    ['Gravedigger','Me, sir. The hole, that is.'],
    ['Oswald','How deep did you dig?'],
    ['Gravedigger','About six feet.']
  ],'Listen',['Oswald','Oh, you magnificent idiot.\n\nThere. Hear that knocking? Take the ladder. If anybody asks, I was dead when it happened.']],
  ['hole',up,'grave','Climb down into the grave and investigate the knocking.',[
    ['Below the grave','You climb down between the roots. Beneath your feet is a beautifully polished wooden floor. Somebody has pushed a letter through a crack.'],
    ['Formal complaint','This is the third time this year.\n\nKindly remove the shovel from our municipal library.']
  ],'Pull out the shovel and mend the floor',['Below the grave','As the boards slide together, a man in spectacles looks up at you through the gap. His feet are on the ceiling. He carefully turns his newspaper over.']],
  ['explain',up,'Oswald','Climb out and ask Oswald about the library.',[
    ['Oswald','We share the island. We live in Crescent Bay. The people underneath live in Underhaven. They call themselves Crescent Bay and they call us Underhaven.'],
    ['You','How do you tell which village anybody means?'],
    ['Oswald','For clarity, I usually call them the idiots.\n\nThe master used to settle our disputes. Then he shut himself in the cliff. Eleven years since we last spoke.'],
    ['Oswald','Try the apparatus by the grave. An exceptionally sophisticated piece of sorcery.']
  ],'Take the tin cup',['You','Isn’t it just a piece of string?\n\nOswald looks genuinely hurt. “That’s precisely what makes it so sophisticated.”']],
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
  ['mirror',up,'mirror','Collect the mirror on the right of the workshop.',[['Looking glass','In the mirror, Bartholomew is standing on the floor. You’re the one in trouble.']],'Take the mirror',['Looking glass','A line of cramped handwriting runs backwards along the frame.']],
  ['release',up,'inventor','Help Bartholomew reverse his spell.',[['Bartholomew','Hold the weight beside the mirror. See that line? That’s the inverse! I wrote it on the back of the first spell.\n\nDo stand clear.']],'Reverse the spell',['Bartholomew','Oh, lovely floor. I’ve missed you.\n\nTake my boots to the hollow tree just south of here. Steady the enchantment in the trunk before you turn over. And mind the furniture.']],
  ['trunk',up,'hollow','Stabilise the boots at the hollow tree south of the workshop.',[['Hollow tree','Your heels pull in opposite directions. Inside the trunk, the roots twist together until you can no longer tell which way they grow.']],'Bring your heels together',['Hollow tree','The pulling stops. Press G or tap ↻ to turn over. Once the boots are steady you can cross from any solid ground.']],
  ['library',down,'Agnes','Find Agnes at the library in the south.',[
    ['Agnes','Please wipe your feet. I’ve just had the ceiling done. And look. Another shovel.'],
    ['You','I’m looking for the master. My father may have visited him.'],
    ['Agnes','Yes, I remember him. Polite fellow. Terrible handwriting. Borrowed three books, returned two.'],
    ['Agnes','If you’re here on his behalf, I should inform you that the outstanding fine is now sufficient to purchase a modest fishing vessel.']
  ],'Ask what he read',['Agnes','The account of the passage. Hurry. The moths are eating the words. Yesterday there were six chapters. This morning there were three and a rather fat adjective.']],
  ['moths',down,'folio','Preserve the writing on the library desk.',[['The account of the passage','The paper is intact. The ink is vanishing under the wings of a pale blue moth. In the margin you recognise the peculiar backward curl of your father’s handwriting.']],'Preserve the ink',['Underlined three times','“The entrance may only be opened by agreement between those who dwell above and those who dwell below.”\n\nAgnes sighs. “You’d better see Beatrice, then. We’re at war.”']],
  ['war',down,'Beatrice','Ask Beatrice at Lantern Quay about the war.',[
    ['Beatrice','Eleven years ago a tree bore one enormous mango. They picked it. We supplied the water. By the time we’d exchanged the first six letters it had rotted.'],
    ['You','And the casualties?'],
    ['Beatrice','A great deal of stationery. I have absolutely no interest in that wretched mango. What I am interested in is an admission, in writing, that it was ours.']
  ],'Ask to see the tree',['Beatrice','Market Hollow. Follow the old irrigation ditch. You’ll find our roots still wet.']],
  ['roots',down,'mango','Inspect the old mango roots in Market Hollow.',[['The lower tree','Two bands of bark meet in a thick seam. You scratch a small cross beside it.']],'Trace the seam',['The lower tree','The seam winds up through the island. Turn over here to find the other end.']],
  ['bark',up,'mango','Examine the matching tree near Adaria.',[['The upper tree','Your cross is there. So is a second set of growth rings. Two separate trees have grown together at the roots.']],'Make a rubbing',['The upper tree','The two patterns fit together. You take the rubbing to show Oswald.']],
  ['ownership',up,'Oswald','Show Oswald how the two trees grew together.',[['Oswald','It grew on my tree.'],['You','And hers. Look where the roots join.'],['Oswald','Well. That is a deeply unsatisfactory answer. She’ll hate it. I accept.']],'Propose a prisoner exchange',['Oswald','They’ve got our chicken. We’ve got their monkey. Or we did. He took the key to his cage and half my desk. Try the western treehouses.']],
  ['chase',up,'ambassador','Look for the escaped monkey in the western grove.',[['The empty cage','The monkey watches you from a low branch. You take one step. He vanishes over the rail with a bunch of keys.']],'Follow him',['The empty cage','A trail of peel leads east. There’s a basket of fruit under the next treehouse.']],
  ['bait',up,'basket','Take a banana from the basket under the eastern landing.',[['Fruit basket','A small hand reaches out of the leaves. The moment you turn, it disappears.']],'Leave a trail of banana slices',['Fruit basket','You hear the keys jingling back towards the empty cage.']],
  ['seal',up,'ambassador','Wait by the cage for the monkey to come back.',[['The ambassador','He sits down beside you to eat. Among the spoons and stolen keys is a brass seal. The same carved circle as the door in the cliff.']],'Lift the enchantment',['The master’s seal','The brass warms in your hand. The monkey pockets a spoon and climbs onto your shoulder.']],
  ['parade',down,'Beatrice','Take the monkey to Beatrice at Lantern Quay.',[['Beatrice','Joint ownership. How thoroughly unsatisfactory. Very well. Bring out the prisoner.']], 'Request the Colonel’s release',['Beatrice','Silas has assembled the entire guard by the little red flags. All two of him. Do go and fetch her.']],
  ['colonel',down,'colonel','Collect the chicken at the red flags beside Beatrice.',[['Silas','By order of the headwoman, the prisoner is hereby restored to the full enjoyment of her civil liberties, including the right to scratch, roost and—'],['Beatrice','She’s trying to climb onto his shoulder, Silas.']],'Call the peace conference',['Beatrice','There she goes. Now you’ve got one on each shoulder. Take them both to the hollow trunk. I’ve put chairs on both floors.']],
  ['treaty',down,'hollow','Meet both headmen inside the hollow trunk in the west.',[['Oswald','I won’t conduct negotiations with that woman standing on the ceiling.'],['Beatrice','You are on the ceiling, Oswald.'],['The old treaty','A line appears in both copies. “Only the village above may sign first.” Each signature disappears as soon as it is written.']],'Sign both copies together',['The peace of Crescent Bay','The ink holds. Outside, the first traders cross the trunk. Oswald and Beatrice agree to meet you at the passage.']],
  ['lower',down,'gate','Insert the master’s seal into the southern cliff door.',[['Beatrice','I haven’t stood here since he left. You can still see where he rested his walking stick.']],'Insert the seal',['The lower door','A stone wheel slides forward. You turn it until the two lower carvings glow. Somewhere above, a second wheel turns with it.']],
  ['upper',up,'gate','Turn over and align the upper wheel in the northern cliff.',[['Oswald','The lower marks are already lit. The other two are backwards. Easy now.']],'Turn the wheel in reverse',['The passage','The stone parts a finger’s breadth. Then it stops. Someone is holding it shut from the other side.']],
  ['voice',up,'gate','Listen at the opening in the stone.',[
    ['???','Go away.'],['Oswald','Master?'],['???','Particularly you, Oswald.'],
    ['You','I’m looking for my father.'],['???','What’s your name?'],['You','{name}'],['???','…'],['???','How old are you?'],
    ['You','I’ve only just come of age.'],['???','No. That can’t be right.\n\nPut your hand on the stone. If it lets you through, you may come in.']
  ],'Lay your hand on the stone',['Inside the cave','The jungle falls silent. An old man sits beside a dying fire. Two yellowed drawings hang behind him. One is your father. The other is unmistakably you.'],['Master','Your father told me you would come.'],['You','When?'],['Master','Forty-seven years ago.']]
];
export const order=Object.fromEntries(scenes.map(([key],i)=>[key,i]));
