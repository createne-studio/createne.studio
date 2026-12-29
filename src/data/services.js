// Words for the three service pages.
// TODO(ariff): fill in the prices, for example 'from RM 3,000'. While one is null, the page says to ask.
export const prices = { games: null, viewers: null, sites: null };

export const services = [
  {
    id: 'games', guide: ['branded games in malaysia', '/guides/branded-game-malaysia/'], href: '/services/branded-games/', label: 'games', name: 'branded games',
    title: 'Branded games for campaigns in Malaysia and Singapore | createne', description: 'Short one-thumb games with your brand in them, for campaigns in Malaysia and Singapore. No app. See one with your own name on it before you ask for a price.',
    included: ['one game, made for your brand', 'your colours, logo and words inside it', 'a win screen with your voucher, form or shop link', 'a link that dares a friend to beat their score', 'sound, and a button to turn it off', 'opens from a link or a qr code, no app', 'runs on a mid-range android, not only the new iphone', 'a count of plays, finishes and wins'],
    bring: ['the prize', 'the ads that send people to it'],
    steps: [['tell me the job.', 'fill a shop, launch a drink, keep a queue busy. one job.'], ['play the rough version.', "it'll be ugly. we're only checking whether it's fun."], ['fix what isn\'t fun.', 'this is the step people skip. we won\'t.'], ['put the brand in.', 'your colours, your logo, your words, your voucher.'], ['go live.', "i stay close while it's running, in case something breaks."]],
    questions: [['do people need an app?', 'no. it opens in the browser from a link, an ad or a qr code.'], ['can it collect names and emails?', "yes, if you need them. i'd ask after they win, not before they play, and only for things you'll use."], ['can we use one of your three games?', 'yes. tangkap, tarik and chope can all wear your brand. a new game takes longer, because i have to find the fun first.'], ['can it have our mascot in it?', "yes, if it's yours. send me the artwork."]],
  },
  {
    id: 'viewers', guide: ['do you need a 3d viewer?', '/guides/3d-product-viewer-online-shop/'], href: '/services/3d-product-viewers/', label: '3d', name: '3d product viewers',
    title: '3D product viewers for online shops | createne', description: 'Let people turn, open and recolour your product on your own page. Put your label on a can, a bottle, a box or a bubble tea and try it now.',
    included: ['one product, built in 3d from your photos', 'turn it, open it, change its colour', 'the choices you sell: flavour, size, finish', 'sits inside your own page or shop', "a still picture for phones that can't show 3d", 'loads after the rest of the page, so nobody waits', 'pictures of it from any side, for your posts'],
    bring: ['photos of every side', 'the label file, and the size in cm'],
    steps: [['send me the product.', 'photos of every side, the label file and the size in cm. or the product itself.'], ['check the grey one.', 'no colours yet. we only look at the shape.'], ['dress it.', 'label, colours, and how shiny it is.'], ['try it on your page.', 'on phones first, because that\'s where most people will see it.'], ['go live.', 'new flavour next month? we change the label, not the whole thing.']],
    questions: [['do you need our 3d file?', 'it helps, but no. photos and a ruler are enough for most packaging.'], ['will it slow our page down?', "it loads last, and only when it's needed. the tub on this site has no model file at all."], ['does it work inside shopee or lazada?', 'no. a listing there takes pictures, video and words, not something you can play with. it works on your own site.'], ['what shouldn\'t be in 3d?', 'food, fur and fabric. a good photo still wins there, and i\'ll tell you so.']],
  },
  {
    id: 'sites', guide: ['the 2027 campaign calendar', '/guides/campaign-calendar-2027/'], href: '/services/campaign-sites/', label: 'campaign sites', name: 'campaign sites',
    title: 'Campaign microsites for Raya, CNY, Deepavali and launches | createne', description: 'One page for one campaign, with something to do on it. Pick a date and see what the page could be. For brands in Malaysia and Singapore.',
    included: ['one page, designed and built for one date', 'one thing to do on it: a game, a quiz, a drawing', 'a countdown that knows what day it is', 'a win screen: voucher, directions or sign-up', 'the picture and words people see on whatsapp', 'words in english, malay or both', 'an ending: when the campaign stops, the page says so'],
    bring: ['the offer, and its rules', 'the ads and the photos'],
    steps: [['tell me the date.', 'and the offer, and the one thing you want people to do.'], ['play one idea.', 'one rough page you can touch, not ten slides.'], ['agree on the words.', 'the headline, the offer and the small print. boring, and it saves everyone later.'], ['build and break it.', 'i try to win the voucher twice, so your customers can\'t.'], ['go live, then stop.', 'it opens before the date and closes itself after it.']],
    questions: [['how early should we start?', 'earlier than feels normal. festive ads start weeks before the day, and the page has to be ready before the ads.'], ['where does it live?', "on your own domain if you can, so people know it's you. it can also have its own address."], ['can we use it again next year?', 'yes. change the date, the offer and the colours, and it goes back to work.'], ['do we need a game on it?', 'no. it needs one thing to do. sometimes that\'s a game, sometimes it\'s one good button.']],
  },
];
export const service = (id) => services.find((s) => s.id === id);

// The same facts, in the form search engines read.
export const about = (s) => [
  { '@type': 'Service', name: s.name, serviceType: s.name, description: s.description, url: `https://createne.studio${s.href}`, provider: { '@id': 'https://createne.studio/#studio' }, areaServed: ['Malaysia', 'Singapore'] },
  { '@type': 'FAQPage', mainEntity: s.questions.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];
