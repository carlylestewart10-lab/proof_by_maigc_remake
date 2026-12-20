// Crescent Bay's voices and proof offers. No game rules live in this file.
export const boatmen={
  Soren:{
    first:'You crossed the strait on that raft? Hah! My brother wouldn’t risk taking a boat that size out of the bay.\n\nA sorcerer, you say? I mend boats, young one. The only magic I know is keeping water out of them.',
    again:'If you see a loose plank washed up somewhere, leave it for me. I have a boat to patch and a brother who thinks wood grows on boats.',
    lead:'Ask the folk inland. They spend half their lives talking about spells I can’t pronounce.'
  },
  Ilya:{
    first:'Hello, stranger. Have you eaten? I’d offer you some of my fish, but my husband took them all to market before I woke.\n\nYou’re looking for a sorcerer? Oh, I haven’t been up to the village in weeks.',
    again:'I swear my husband could sell the tide if somebody offered him enough copper.',
    lead:'Follow the track into the jungle. Someone in the village will know more than I do.'
  },
  Tala:{
    first:'Don’t tell Soren I borrowed his paddle. He’ll go on about it for the rest of the week.\n\nA master of sorcery? What do you want with one of those?',
    again:'I gave Soren his paddle back. He claimed it was the wrong one. They all look the same to me.',
    lead:'You won’t find any masters down here. Try the village in the jungle. Just mind where you put your feet.'
  }
};

export const islandChatter=[
  'I promised my sister I’d help fix her roof. If you happen to see her, I’ve been terribly busy.',
  'My boy has learnt to climb these ladders faster than I can. I’m beginning to think I should have taught him something else first.',
  'You’re from across the water, are you? My grandmother used to say there was a village over there. I never quite believed her.',
  'My neighbour hangs his washing on the bridge. Last week I walked into a pair of his trousers.',
  'If you hear someone singing later, that’s my uncle. He has never learnt the second verse of anything.',
  'I’ve been looking for my basket all morning. If it’s where I left it, I’d rather not know.',
  'I used to be afraid of heights. Then my mother put me to work repairing the bridges. It was a very long summer.',
  'I tried making tea for Adaria once. She thanked the kettle and sent me home.'
];

export const aidLine='Oh dear! I don’t suppose you’ve got a snake venom protection spell on you? No? You’d best get to Adaria, our village healer. She’s in the clearing farther inland. She’ll know what to do.';

export const bayTasks={
  extractVenom:{
    speaker:'healer',action:'Extract the poison',
    ask:'Ah. There you are. The leaves have been muttering about a visitor all morning. I thought they meant a lizard.\n\nLet me see your eyes. Mm. One is telling me something the other won’t admit. That venom has no business being in you. Open your book, dear. We shall persuade it to leave.',
    done:'Much better. Your eyes have stopped arguing with one another.\n\nBut we’ve merely shown the venom the door. Now we must teach it not to come in again.'
  },
  venomWard:{
    speaker:'healer',action:'Cast the protection spell',
    ask:'A snake will bite what it does not understand. Let us give it something rather difficult to understand, shall we?\n\nCast this protective spell, and the venom will no longer find a home in you.',
    done:'There. Even the snakes will have to learn some manners now.\n\nWhat’s that? A master of sorcery? Ah, the old man in the cliffs. He lives in a cave beyond the carved stone passage. He lets very few people through. You will need to become a considerably better sorcerer before that door will listen to you.'
  }
};
export const healerChatter=[
  'The moon was very rude to me last night. I shall have to speak to it when it comes round again.',
  'A little advice, dear. Never argue with a dream before breakfast.',
  'The old man in the cave dislikes visitors. I suspect he dislikes the absence of visitors even more.'
];
export const healerAfterChatter=[
  ...healerChatter,
  'I dreamt last night that I was a mushroom. I haven’t entirely ruled it out.',
  'A frog looked at me this morning as though it knew something I didn’t. Naturally, I’ve been trying to avoid it.'
];
export const healerFarewell='Well, dear, the silence and I have an appointment. If you wouldn’t mind leaving us to it.';
