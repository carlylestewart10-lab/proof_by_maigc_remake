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
  early:'Lookin’ for work? Ain’t got any. Lookin’ for Georg? He’s over by the fire.',
  lend:`Right. Here y’are.

Good timber up northwest. Two trees oughta do ya. Get yerself some fibre off them reeds down by the shore. Bind the logs good an’ tight.

An’ mind, I lent ya one axe. I want it back in one piece.`
};

export const tasks={
  woodcutter:{
    action:'Steady the blade',
    ask:`Me axe? What d’you want with me axe?

…

A raft, eh? Well, let’s see ya do the first spell in that book o’ urs. Keeps the blade from slippin’, so Georg says.

Don’t hold much with spells meself. Still, it’s me who’ll have to tell yer ma how ya lost a foot.`,
    done:'The blade holds steady. Speak to Bram to collect the axe.'
  },
  farmer:{
    action:'Mend the fence',
    ask:'See that gap by the barley? I’ve tied those rails together three times this week. Can’t you put a spell on them or something?',
    done:'Well, look at that. Go on, then, you little devils. Let’s see you get through there now.'
  },
  fisher:{
    action:'Check Edric’s tale',
    ask:'Last summer I hauled up a cod so big, I had to row her home in two trips. Took me the better part of a tide, it did.\n\nNow Georg swears ye can’t land one fish twice. Ye’ve got his book, haven’t ye? Go on, prove him wrong.',
    done:'“Provided the fish was cut in half.” Aye, well… no call to read that last bit out to Georg.'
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
    'Keep that edge outta the dirt, will ya? Took me all mornin’ to sharpen it.',
    'Good axe’ll last ya a lifetime. Had that one forty years. Six new handles an’ two new heads.',
    'Still here, are ya? Trees won’t fell themselves.'
  ],
  farmer:[
    'Don’t let those damned chickens near my barley.',
    'I don’t have enough barley for my family of 5 AND 6 chickens, you know.',
    'Six months I spend growing the stuff, and they can eat the lot in an afternoon.',
    'If you see Otto, tell him I want my basket back. He knows which one.',
    'I’d be a wealthy woman if I had a copper for every time I’ve had to mend that fence.'
  ],
  fisher:[
    'Ever clapped eyes on a sea serpent, lad? Nay, I reckoned as much. Few as see one live to tell of it.\n\nI’ve seen twelve.',
    'East o’ here, on a moonlit night, ye’ll see lights swimmin’ down below the keel.\n\n“Stars,” says Georg. “Reflected in the water.” Well, lad, when’d ye last see a star give chase to a herring?'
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
  fisher:'Ye mean to put to sea on THAT?\n\n…\n\nAye, she’ll do. I’ve sailed worse.',
  weaver:'So you’re really leaving?\n\n…\n\nIf you ever come across a place where the trees have blue leaves, would you bring me one?\n\nI read about such a place once, when I was little. I’ve always wondered whether it was real.'
};
