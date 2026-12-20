// Character voices and errands. The next theorem is independent of the speaker.
export const intro={
  title:'The Zermelo Islands',
  text:`Over three years ago, your father left on an expedition to the Zermelo Islands. He was the most skilled sorcerer in Greyhaven, but he never returned. When he left, you were too young to learn sorcery, but now you are of age, and the village needs you to find him.

To reach the Zermelo Islands, you need to cross the treacherous Falla-sea, but only the most advanced sorcerers can survive this journey. Speak to the village Elder, Georg, to get started. You have lots to learn!`,
  note:'Look for Georg beside the fire pit.'
};

export const greeting=name=>`Ahh, young ${name || 'one'}, you wish to learn the art of sorcery? Your father was truly gifted. If you’ve inherited but a piece of his talent, you should be a quick study.

I myself have dabbled over the years, but I could never quite master Propositional Logic. You can have my old book to get you started, but if you really want to cross the great Falla-sea, you will need to learn from a master.`;

export const directions=`Now, if memory serves me right, there lives a rather accomplished sorcerer on one of the neighbouring islands. I haven’t seen the fellow in some thirty years, mind you.

You’ll need to build yourself a raft. Speak to Bram, the woodcutter. He should be able to lend you an axe.`;

export const bram={
  early:'If you’re looking for work, I haven’t got any. If you’re looking for Georg, he’s over by the fire.',
  lend:`Right then. Here you are.

There’s plenty of good timber in the forest to the northwest. Two trees ought to do it. You’ll want some fibre to bind the logs together as well. The reeds along the shore should do nicely.

And I expect that axe back in one piece.`
};

export const tasks={
  woodcutter:{
    action:'Steady the blade',
    ask:`My axe? And what exactly do you intend to do with my axe?

…

A raft, eh? I suppose you could borrow it. But you’ll have to learn the first spell in that book of yours before I let you anywhere near it. Keeps the blade from slipping, apparently.

I don’t much care for sorcery myself, but I’d rather not have to explain to your mother how you lost a foot.`,
    done:'The blade holds steady. Speak to Bram to collect the axe.'
  },
  farmer:{
    action:'Mend the fence',
    ask:'See that gap by the barley? I’ve tied those rails together three times this week. Can’t you put a spell on them or something?',
    done:'Well, look at that. Go on, then, you little devils. Let’s see you get through there now.'
  },
  fisher:{
    action:'Check Edric’s tale',
    ask:'Caught a fish so large last summer that I had to row back to shore twice to bring it all in.\n\nGeorg says that’s impossible. Would you mind proving a man can bring one fish ashore in two trips?',
    done:'“Provided the fish was cut in half.” Yes, well, I’d leave that bit out when you tell Georg.'
  },
  herder:{
    action:'Secure the latch',
    ask:'Buttercup’s learnt to lift the latch with her tongue. Can you fix it so it only opens if you lift it and turn it at the same time?',
    done:'Oh, she’s cross. Look at her. She’s going to spend the whole afternoon working that one out.'
  },
  cook:{
    action:'Keep the pot from boiling over',
    ask:'I need to step away for just a moment. Could you make the pot lift its own lid whenever the broth starts to boil?\n\nI’ve got a loaf to deliver.',
    done:'Excellent. If anyone asks, it’s an old family recipe. The bit with the lid, too.'
  },
  weaver:{
    action:'Bind the loose threads',
    ask:'The ends keep slipping out of this braid. Would you bind them for me? It’s for a little girl who wants a skipping rope longer than her brother’s.',
    done:'There. Six inches longer. I’ll be seeing her brother tomorrow, I expect.'
  },
  elder:{
    action:'Check Georg’s notes',
    ask:'I’ve written “obvious” beside this line. Would you mind filling in the missing step? I should very much like to know what I meant.',
    done:'Ah! Of course. Pass me the pen, would you? I’m going to cross out “obvious”.'
  }
};

export const chatter={
  elder:[
    'How are you getting on with that book of mine? I spent the better part of a winter on the third page.',
    'Your father once tried to explain to me why, if something is false, anything follows from it. We were up until sunrise.',
    'I do hope you haven’t been paying too much attention to my notes in the margins. Some of them are quite wrong.'
  ],
  woodcutter:[
    'Mind you don’t strike a rock with that thing. Took me all morning to sharpen it.',
    'A good axe will last you a lifetime. I’ve had that one for forty years. Replaced the handle six times and the head twice.',
    'You’re still here? I thought you had trees to chop.'
  ],
  farmer:[
    'Don’t let those damned chickens near my barley.',
    'I don’t have enough barley for my family of 5 AND 6 chickens, you know.',
    'Six months I spend growing the stuff, and they can eat the lot in an afternoon.',
    'If you see Otto, tell him I want my basket back. He knows which one.',
    'I’d be a wealthy woman if I had a copper for every time I’ve had to mend that fence.'
  ],
  fisher:[
    'Ever seen a sea serpent, lad? Course you haven’t. Most men who see one don’t live to tell the tale.\n\nI’ve seen twelve.',
    'There’s something peculiar about the water east of here. Some nights, when the moon’s out, you can see lights moving about beneath the surface.\n\nGeorg says it’s the reflection of the stars. Well, I’ve yet to see a star chase a fish.'
  ],
  herder:[
    'That’s Buttercup, and the brown one’s called Duchess. Don’t stand behind Duchess.',
    'People think cows are stupid, but Buttercup knows her own name, knows when it’s time to be milked, and knows how to open the gate.\n\nThat’s more than I can say for my brother.',
    'Did you hear that Otto’s been courting Nell? He took her a loaf of bread yesterday.\n\nShe gave it to the chickens.'
  ],
  cook:[
    'A pinch of salt, a handful of wild herbs, and just the slightest hint of garlic.\n\n…\n\nSorry, were you saying something?',
    'I could have been cooking for kings, you know. Instead, here I am, surrounded by people who think boiling a potato constitutes a meal.',
    'Do you happen to know whether Nell likes mushrooms?',
    'Mara’s been asking after her basket again, hasn’t she?\n\nTell her I haven’t seen it.'
  ],
  weaver:[
    'If Otto asks, I’m terribly allergic to mushrooms.',
    'Everyone always wants to know how long it takes to weave a blanket. Nobody ever asks how long it takes to make the thread.',
    'I used to sit on the rocks over there and count the ships passing by. Sometimes I’d see as many as five in a single day.\n\nThese days I’m lucky if I see one in a month.'
  ]
};

export const reactions={
  farmer:'I saw that.',
  herder:'Oh, you’ve made a friend now. She’ll be expecting that every time she sees you.',
  fisher:'You’re going out to sea on THAT?\n\n…\n\nWell, I suppose I’ve sailed on worse.',
  weaver:'So you’re really leaving?\n\n…\n\nIf you ever come across a place where the trees have blue leaves, would you bring me one?\n\nI read about such a place once, when I was little. I’ve always wondered whether it was real.'
};
