// Keep these keys stable when editing the text: the save remembers which
// lines the player has heard, independently of who said them or their order.
// Ordinary villagers draw from this single pool, not from quest dialogue.
export const islandChatter={
  // Family and home
  hammock:'My sister made me a hammock for my birthday. Very thoughtful of her, except she made it exactly her own height. My feet have nowhere to go.',
  letter:'I wrote my brother a letter a month ago. There’s no one going where he lives, but I liked writing it all the same.',
  grandmother:'My grandmother could identify every bird in the jungle just by its call. I can identify the one that wakes me up. I won’t tell you what I call it.',
  wedding:'Someone in the village is planning a wedding. I’ve been told to keep it a secret, which would be easier if I knew who was getting married.',
  aunt:'My aunt has a remedy for homesickness. She says you should make a little of the place you miss wherever you are. I think there’s something in that.',
  brothers:'My two brothers were born on the same day and have been disagreeing about who’s older ever since.',
  childhood:'When I was little, I thought every family lived in the same tree. It took me a surprisingly long time to notice the other houses.',
  inheritance:'I inherited a rather ugly wooden bowl. Apparently it’s been in the family for generations. Now it’s my duty not to like it.',
  visitor:'My cousin came to stay for two nights. That was six weeks ago. I’ve begun to charge rent in coconuts.',
  goodnight:'There’s a certain hour here when the whole jungle goes quiet. My mother used to say that was when all the creatures were listening to their children breathe.',

  // Work, crafts and the elevated village
  knots:'You can tell a good rope-maker by how furious they look when someone ties a perfectly good rope in a stupid knot.',
  carpenter:'The carpenter says timber has a grain for a reason. I told him mine had three reasons and none of them wanted to be straight.',
  basket:'I made a basket without a handle once. It turned out beautifully, and I spent the rest of the afternoon trying to carry it.',
  rail:'People talk about the great sorcerers, but the person who put a handrail on that bridge has my everlasting gratitude.',
  tools:'There is no sound quite like dropping a tool from a treehouse. First the silence, then the awful little clatter far below.',
  stool:'I’m making a stool. So far I’ve made a small table with very ambitious legs.',
  ladder:'The best time to climb a wet ladder is when you have absolutely nowhere you need to be. Then you’re free not to climb it.',
  bridge:'I can mend a hundred feet of rope bridge, but the lid on my own cooking pot has been broken all year.',
  weaving:'My weaving looks better from a distance. Unfortunately, most things look worse when you’re the one who has to live with them.',
  roofRain:'After every heavy rain I discover a new hole in my roof. I’m beginning to regard it as a sort of calendar.',

  // Wildlife
  monkeys:'A monkey stole my supper yesterday. It inspected every piece of it as though I’d insulted its cooking.',
  banana:'Never peel a banana where a monkey can see you. It considers the matter settled the moment you start.',
  footprints:'Found little muddy footprints all over my floor this morning. I was halfway through blaming a monkey before I looked at my own feet.',
  bird:'There’s a bird that mimics the sound of my door creaking. I’ve caught myself answering it twice.',
  lizard:'A lizard has been living under my window for weeks. I’ve named it Judge, on account of the way it watches me work.',
  ants:'The ants found the sugar before I did. They’ve organised the whole affair rather better than I could have.',
  butterfly:'A butterfly landed on my hand the day I received some bad news. I don’t think it meant anything. But I was glad of the company.',
  frogs:'The frogs get quite a chorus going after the rain. There’s always one that joins in late.',
  feathers:'I found a beautiful feather and wore it all day. A bird followed me for half the morning. I’m not entirely sure it was admiration.',
  snakeTracks:'I used to mistake snake trails for loose lengths of rope. Never twice in the same afternoon.',

  // Neighbours and village gossip
  dispute:'The neighbours have been quarrelling over a boundary between their gardens. The plants, characteristically, refuse to take sides.',
  bowl:'I lent someone my best bowl. I’m not going to say who, but if you see an unusually fine bowl, please admire it with some restraint.',
  singer:'There’s a fellow here who insists he has a beautiful singing voice. He’s very fortunate that the jungle supplies so much competing noise.',
  debt:'Somebody owes me seven coconuts. I’ve forgotten why, but I’m absolutely sure about the number.',
  secrets:'If you want to keep something secret on this island, tell it to the sea. Don’t tell it to someone who promises they won’t tell the sea.',
  haircut:'Someone cut my hair yesterday. I said a little shorter. There’s a dreadful difference between what I said and what they heard.',
  neighborRoof:'I offered to help a neighbour with a leaky roof and they offered me a bucket. We had very different ideas of helping.',
  meeting:'The village held a little meeting to decide what to do about meetings. We agreed to meet again next week.',
  stubborn:'I know someone who’s still cross about a game of stones we played fifteen years ago. To be fair, I did cheat.',
  laundry:'One of the advantages of living among trees is that you can hang your laundry just about anywhere. One of the disadvantages is everybody else can too.',

  // The horizon and other places
  voyage:'There are mornings when I feel like getting into a boat and seeing how far I can go. By midday I usually remember how much I dislike being wet.',
  driftwood:'I found a piece of wood washed ashore with somebody’s initials on it. I wonder whether they’re still out there, somewhere, looking for what it came from.',
  sailor:'My grandfather said he’d been to the end of the world. He was a fisherman, so I’d put it somewhere a little beyond the next island.',
  strangeStars:'An old sailor once told me the stars looked different far to the south. I’d like to find out for myself one day.',
  shore:'It’s always strange watching a boat arrive. Everybody on it has a life that was happening somewhere else before you saw them.',
  tide:'The tide went out with my sandals once. I’ve forgiven it, but I no longer leave valuables on the beach.',
  mainland:'I met a traveller who complained that our village wasn’t marked on any of his maps. I told him it seemed to be doing quite well without his permission.',
  return:'A friend sailed away years ago. Whenever a new boat lands, I still find myself glancing over to see who it is.',
  stories:'Soren can tell you what a boat costs to repair, Ilya can tell you what a fish costs to cook, and Tala can tell you why both of them are wrong.',
  seaWind:'Once you’ve been away from this island for a while, you miss the smell of the sea just before a storm.',

  // Magic, local folklore and Adaria
  charm:'I bought a little charm against bad luck. I lost it on the way home. I’m still trying to decide whether it worked.',
  teaLeaves:'I asked Adaria to read my tea leaves. She said I’d made the tea too weak and that, apparently, was a prediction in itself.',
  remedies:'Adaria always tells people that worrying makes things worse. It’s good advice, though I worry quite a lot about what she means by it.',
  lantern:'Some claim that an old sorcerer could light a whole village with a single spell. I’d settle for lighting a fire without getting smoke in my eyes.',
  spellBook:'Someone left an old book alone in the rain. The ink ran, and afterwards everybody argued about whether it was a spell or a shopping list.',
  oldTale:'My uncle used to say the jungle was older than the sea. When I asked him how he knew, he said the sea had told him.',
  healerGift:'I brought Adaria some flowers once. She thanked me for bringing her a conversation. I haven’t been sure what to bring her since.',
  cliffSongs:'Sometimes the wind passing through the rocks sounds like somebody humming. There are people here who refuse to walk past when that happens.',
  wisdom:'I like a good prophecy as much as the next person, but I wish they’d make a few that turn out nicely before the end of the day.',
  apprentice:'I tried learning a little sorcery when I was younger. The part I enjoyed most, I’m afraid, was shutting the book afterwards.',

  // Seasons, rain and jungle life
  rainfall:'When it rains hard enough, you can’t hear your own footsteps. You start to feel as though you’re walking somewhere you shouldn’t disturb.',
  sunbeam:'There’s a lovely patch of sunlight in the jungle some mornings. I’ve never managed to find it at the same time twice.',
  moss:'Everything you leave alone for long enough turns green around here. Even a perfectly innocent pair of shoes.',
  mist:'Before the morning mist lifts, the treetops look like islands in a white sea. Makes you wonder what the birds make of us.',
  hotDay:'I’ve discovered a useful thing about very hot afternoons. If you sit still for long enough, most of your problems become tomorrow’s problems.',
  thunder:'One night the thunder went on for so long that nobody bothered counting the seconds between it and the lightning any more.',
  roots:'There is hardly a corner of this island untouched by roots. They’ll find a crack in anything, given patience and rain.',
  shade:'Visitors tend to complain about how dark the jungle is. The rest of us appreciate not being roasted alive.',
  drySeason:'At the start of the dry season I always wish for rain. By the time it comes, I seem to have forgotten what rain is like.',
  nightSounds:'If you wake up and hear a sound you’ve never heard before, try to remember it. There are people here who’ll spend the whole next day arguing about what it was.',

  // Food and little domestic disasters
  soup:'My soup is very good when it’s not burnt. It’s a pity I can never remember what I did differently on the successful occasions.',
  bread:'Have you noticed that the person who bakes the bread is seldom the person who gets the first piece?',
  mango:'I ate a mango so ripe this morning that I had to wash my elbows afterwards.',
  spice:'I borrowed some spice from a neighbour. Whatever it was, we’ve been considerably more respectful of it since.',
  cooking:'I like cooking for other people. It means if the meal turns out badly there are several of us to blame.',
  salt:'My favourite recipes all start with someone saying a little salt and end with someone walking down to the sea.',
  fruit:'When I was young I could eat fruit straight off a tree without thinking about where a monkey had been. I envy that child.',
  plate:'There was a crack in my plate, so I told myself it was a good excuse not to wash it. It seems the flies agreed.',
  breakfast:'I don’t like making breakfast on an empty stomach. Nobody’s explained how I’m supposed to get around that.',
  feast:'At a village feast, always sit near the quiet people. They’re the only ones who notice when a serving bowl goes by.',

  // Small memories and hopes
  name:'I used to hate my name. Then someone I loved said it in a certain way, and I decided I quite liked it.',
  riverStone:'I’ve kept a smooth stone from the shore since I was a child. I don’t think I’d recognise it if I found it again among all the others.',
  stranger:'Strange, how you can meet someone in a place like this and find yourself thinking of them years after they’ve gone.',
  lullaby:'I remember the tune of an old lullaby, but none of its words. Sometimes I make up new ones to see how they sound.',
  house:'When I built my first little home, I wanted it to be the finest in the village. These days I’m pleased when it stays dry.',
  grief:'Some things don’t grow easier with time, but you learn to make room for other things around them.',
  gift:'The best gift I ever got was a day when someone took all my work off my hands and told me to go for a walk.',
  fear:'Everyone here seems brave when you watch them from below. Go up a ladder with them in a storm and you’ll discover how ordinary we all are.',
  memory:'The older I get, the less often I’m sure whether something happened to me or whether someone told me about it.',
  elsewhere:'Sometimes I think I ought to live somewhere else. But I’d still have to take myself with me, and that’s the part I’m not so sure about.',

  // Passing remarks and individual peculiarities
  quiet:'Forgive me if I’m a little quiet today. I’ve been saving my opinions for something that’s worth having them about.',
  counting:'I count the steps when I climb a ladder. The trouble starts when someone asks me a question halfway up.',
  hat:'I don’t trust a hat that doesn’t look a little foolish in the rain.',
  afternoon:'I had such great plans for this afternoon. Then I sat down in the shade, and they quietly went away.',
  questions:'I’m rather fond of people who ask questions. It’s the ones who already know all the answers that wear me out.',
  dream:'I woke up from a dream in which I was late for something very important. Been enjoying my freedom from whatever it was all morning.',
  merchant:'I once traded a fine knife for three rather disappointing jars. The fellow said they contained a surprise. They did, I suppose.',
  nameTree:'If you see a tree you don’t know the name of, you can always give it one. Just don’t expect anyone else to agree.',
  walk:'I was on my way somewhere when I stopped to enjoy the view. I’ve forgotten where I was going, but I suspect it can wait.',
  oddDay:'You look as though you’ve had an interesting day. I won’t ask. It’s good to have a few stories of your own.'
};
