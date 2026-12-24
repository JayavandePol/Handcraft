/* questions.mjs: what to ask, in the order of a good conversation. Not to read aloud: ask them in the words and the language of this client.
   id, group, must (a proposal cannot do without), ask, offer (answers to propose), dig (when the answer stays vague). */
export const GROUPS = { why: 'Why', people: 'For whom', work: 'What has to be made', have: 'What is there already', practical: 'Agreements' };
const q = (id, group, must, ask, offer, dig) => ({ id, group, must: !!must, ask, offer, dig });

export const CORE = [
  q('business', 'why', 1, 'What does this business sell, to whom, and where?', 'Propose it from the site or the notes, and let them correct it', 'What was the last thing they sold, and to whom?'),
  q('trigger', 'why', 1, 'Why now? What happened that made them want this?', 'The old one is embarrassing; too few enquiries; something new to sell; it is broken; somebody asked for it', 'What would happen if they did nothing for a year?'),
  q('goal', 'why', 1, 'What has to be different a year from now, and how will they notice?', 'More enquiries (from how many to how many?), better ones, fewer phone calls with the same question, a higher price, new staff', '"More customers" is not an answer yet. How many now, how many would be good?'),
  q('buyer', 'people', 1, 'Who is the best customer they have? What does that person know, fear or doubt just before they buy?', 'One real customer, described; no "men and women from 25 to 65"', 'What does that customer ask on the phone?'),
  q('action', 'people', 1, 'What should somebody do who sees this? One thing.', 'Call, book, order, ask for a quote, walk in, apply', 'If they may do only one thing, which?'),
  q('choose', 'people', 0, 'Why do people choose them and not another? Who do they lose work to?', 'Something true that a customer would like to know: speed, one price, a guarantee, who does the work', 'What did the last customer say who was pleased?'),
  q('must', 'work', 1, 'What has to be there on the first day, and what may come later?', 'Two lists. Propose both from what you heard', 'If the deadline comes and one thing is not ready, which one may be missing?'),
  q('not', 'work', 1, 'What is it not? What do they expect that they will not get, or do not want?', 'No shop, no translation, no photos, no maintenance', 'Is there something they assume is included?'),
  q('taste', 'work', 0, 'What do they like, what do they hate, and why? Two or three examples of each', 'Addresses or pictures, and the reason: calm, bold, cheap, too busy', 'What exactly about it: the colour, the photos, the tone?'),
  q('before', 'have', 0, 'Did they have something like this made before? What went well, and what not?', 'First time; good but outdated; went wrong because…', 'What should not happen again?'),
  q('material', 'have', 1, 'Who supplies the texts, the pictures and the logo, and what is ready today?', 'All there; there but old; still to be made by us; still to be made by them', 'Have you seen it? "Almost ready" is not ready'),
  q('decides', 'practical', 1, 'Who says yes in the end, and who else has an opinion?', 'The owner; two partners; a board that meets once a month', 'Does that person know about this, and will they be in the conversation?'),
  q('budget', 'practical', 1, 'What do they want to spend, about, once and per month?', 'Propose three ranges that fit the work', 'What would be too much? Did they get another quote?'),
  q('deadline', 'practical', 1, 'When does it have to be there, and what happens on that day?', 'A real date with a reason (fair, opening, season), or no date', '"As soon as possible" is not a date. What goes wrong when it is a month later?'),
  q('after', 'practical', 0, 'Who looks after it when it is finished, and what does that person dare to do?', 'They change texts themselves; we do everything; nobody thought about it yet', 'Who did that until now?'),
];

export const JOBS = {
  website: { name: 'Website or shop', ask: [
    q('pages', 'work', 1, 'Which pages are needed? Which of the pages now does somebody really use?', 'Propose a list of at most eight from their site', 'Which page would nobody miss?'),
    q('does', 'work', 1, 'What does the site have to do, besides being read?', 'Contact form, bookings, shop, login, search, newsletter, vacancies, more languages', 'How do they do that now, by hand?'),
    q('links', 'have', 1, 'What does it have to work together with?', 'Booking system, cash register, stock, accounting, mailing list, CRM', 'What is it called, and which plan do they have?'),
    q('address', 'have', 0, 'Who has the domain name, the hosting and the mail, and can they log in?', 'They do; the previous maker does; nobody knows', 'Who gets the yearly invoice for it?'),
    q('found', 'people', 0, 'How do people get there now, and what do they type into Google?', 'By name, through others, Google, Instagram, advertising', 'Are there figures, and may you see them?'),
    q('shop', 'work', 0, 'For a shop: how many products, which kinds, how do they send, pay and take back?', 'Under 20, up to 200, more; sizes and colours; pick up', 'Who puts in a new product, and how long may that take?'),
    q('languages', 'work', 0, 'Which languages, and who translates and keeps it up?', 'One is enough; a second one later', 'Which share of the customers does not speak the first one?'),
  ] },
  brand: { name: 'Brand or logo', ask: [
    q('name', 'have', 1, 'Is the name fixed? Is it registered, and is the domain name theirs?', 'Fixed; open to change; a name has to be found', 'Do people ever spell or say it wrong?'),
    q('keep', 'have', 0, 'What about the brand now do people recognise, and has to stay?', 'The colour, the sign on the van, nothing', 'What would a regular customer miss?'),
    q('places', 'work', 1, 'Where will people see it first, and where most often?', 'Van, shop front, Instagram, invoice, packaging, clothing', 'What has to be ordered soon, and is on hold because of this?'),
    q('character', 'people', 0, 'If the business were somebody at a party, who would they be? And who certainly not?', 'Pairs: loud or quiet, old or new, strict or playful, for many or for few', 'Which other business, in another trade, feels like that?'),
    q('files', 'practical', 0, 'What do they have to be able to do with it themselves?', 'Post on social media, letters in Word, have something printed', 'Which programs do they have?'),
  ] },
  print: { name: 'Print', ask: [
    q('piece', 'work', 1, 'What exactly, which size, how many, and one kind or several?', 'Card, flyer, folder, poster, sign; 100, 500, 2,500', 'What do they do with it when they have it in their hands?'),
    q('handed', 'people', 1, 'Where does somebody get it or see it, and from how far?', 'Handed over, in a rack, by post, on a wall, on a van', 'What does that person know at that moment?'),
    q('printer', 'have', 0, 'Who prints it, and who orders and pays?', 'An online printer; one nearby; we arrange it', 'Is printing in the budget or on top of it?'),
  ] },
  app: { name: 'App or custom software', ask: [
    q('job', 'work', 1, 'Which work does it take over? Walk through it once, from start to end, as it goes today', 'On paper, in Excel, in somebody’s head', 'Where does it go wrong now, and how often a week?'),
    q('users', 'people', 1, 'Who uses it, how many are they, and what may each of them see and change?', 'Staff, customers, an administrator', 'What may somebody certainly not see?'),
    q('data', 'have', 1, 'Which data goes in, where is it now, and is any of it personal or sensitive?', 'Names and addresses, health, money, children, only products', 'Who is allowed to give it to us, and does it have to move along?'),
    q('systems', 'have', 1, 'Which systems does it have to talk to, and do these have an API?', 'Accounting, calendar, stock, login of the company', 'Who can give access, and is there a test version?'),
    q('where', 'work', 0, 'On what do they use it, and is there always internet?', 'Phone on site, computer at the office, tablet in the shop', 'With gloves on, in the sun, in a hurry?'),
    q('first', 'work', 1, 'What is the smallest version somebody would use every day?', 'One user, one task, start to end', 'If it could do only one thing in a month?'),
    q('down', 'practical', 0, 'What happens when it does not work for an hour, or for a day?', 'Annoying; work stops; it costs money', 'Who is called then, also on Sunday?'),
  ] },
  content: { name: 'Texts, film or campaign', ask: [
    q('kinds', 'work', 1, 'What has to be made, how many, and where will it be seen?', 'Website texts, posts, newsletter, film, advertisement', 'Once, or every month?'),
    q('offer', 'why', 0, 'What is the offer or the news, and until when does it hold?', 'New product, season, opening, only being seen', 'Would they stop for it themselves?'),
    q('voice', 'people', 0, 'Who is talking? Is there a text or post that sounds the way they talk?', 'The owner, the company, a colleague on camera', 'Would they say it like that at the counter?'),
    q('sources', 'have', 1, 'Who knows the facts and has time for a conversation of half an hour?', 'The owner; somebody from the workshop; a customer', 'Which numbers and stories may be used?'),
    q('film', 'work', 0, 'For film: how long, with or without sound and people, and what has been filmed already?', '15 seconds without sound; a minute with somebody talking', 'Who may be recognisable, and did they agree?'),
    q('reach', 'people', 0, 'Who sees it without paying, and what is there to pay for more?', 'Followers, mailing list, budget for advertising', 'How many people opened the last one?'),
    q('approve', 'practical', 0, 'Who approves a text, and how fast?', 'The owner within two days', 'Who can stop it after it has been approved?'),
  ] },
};

/* words that sound like an answer; dig further when there is no number, example or date with them */
export const VAGUE = /\b(modern\w*|professione\w*|professional\w*|strak\w*|fris\w*|clean|sleek|uitstraling|user.?friendly|gebruiksvriendelijk\w*|benutzerfreundlich\w*|mooi\w*|nice|schön\w*|iedereen|everyone|everybody|jeder\w*|alle leeftijden|all ages|meer (?:klanten|bezoekers|omzet|bereik)|more (?:customers|visitors|sales|traffic|exposure)|mehr (?:kunden|besucher|umsatz)|naamsbekendheid|brand awareness|bekannter|z\.?s\.?m\.?|zo snel mogelijk|as soon as possible|asap|so schnell wie möglich|binnenkort|soon|bald|niet te duur|not too expensive|nicht zu teuer|redelijk\w*|reasonable|simpel\w*|simple|einfach\w*|professioneel|kwaliteit|quality|qualität|etc|enzovoort|and so on|usw)\b/iu;
export const forJobs = (jobs) => { const list = [...CORE]; for (const j of jobs) for (const x of JOBS[j]?.ask || []) list.push(x); const order = Object.keys(GROUPS); return list.map((x, i) => ({ ...x, i })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || b.must - a.must || a.i - b.i); };
