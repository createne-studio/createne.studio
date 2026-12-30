// The questions on /contact/, and how the answers turn into a message.
export const questions = [
  { id: 'want', ask: 'what do you want?', options: [['a game', 'a game'], ['3d', 'something in 3d'], ['a campaign site', 'a campaign site'], ['a website', 'a website'], ['an ad or a video', 'an ad or a video'], ['not sure yet', 'something, but we\'re not sure what yet']] },
  { id: 'for', ask: "what's it for?", options: [['a launch', 'a launch'], ['raya', 'hari raya'], ['chinese new year', 'chinese new year'], ['deepavali', 'deepavali'], ['an event', 'an event'], ['our shops', 'getting people into our shops'], ['just for fun', 'no reason except that it\'s fun']] },
  { id: 'then', ask: 'and after they play with it?', options: [['visit a shop', 'visit a shop'], ['buy online', 'buy online'], ['sign up', 'sign up'], ['tell a friend', 'tell a friend'], ['remember us', 'remember us']], many: true },
];
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export const longDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'][m - 1]} ${y}`; };
export const daysTo = (iso, today) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);

// a: { want, for, then: [], when, soon, budget, brand, name, more, link }
export function write(a) {
  const pick = (id, label) => questions.find((q) => q.id === id).options.find((o) => o[0] === label)?.[1], out = ['hi createne,', ''], first = [];
  const who = a.brand?.trim(), want = a.want && pick('want', a.want), why = a.for && pick('for', a.for);
  if (want) first.push(`${who ? `we're ${who}, and we'd` : "we'd"} like ${want}${why ? `, for ${why}` : ''}.`); else if (who || why) first.push(`${who ? `we're ${who}` : 'hello'}${why ? `${who ? ', and' : '.'} we have something coming up: ${why}` : ''}.`);
  if (a.then?.length) first.push(`after people play with it, we want them to ${list(a.then.map((t) => pick('then', t)))}.`);
  if (first.length) out.push(first.join(' '), '');
  const facts = [];
  if (a.when) facts.push(`it has to be live by ${longDate(a.when)}.`); else if (a.soon) facts.push("there's no date yet.");
  if (a.budget?.trim()) facts.push(`our budget is about ${a.budget.trim()}.`); else if (a.nobudget) facts.push("we don't have a budget yet, so tell us what's sensible.");
  if (facts.length) out.push(facts.join(' '), '');
  if (a.more?.trim()) out.push(a.more.trim(), '');
  if (a.link) out.push(`here's one of your games with our brand in it: ${a.link}`, '');
  out.push(a.name?.trim() || '(your name)'); return out.join('\n');
}
export const subject = (a) => `${a.want && a.want !== 'not sure yet' ? { 'a game': 'a game', '3d': 'something in 3d', 'a campaign site': 'a campaign site', 'a website': 'a website', 'an ad or a video': 'an ad or a video' }[a.want] : 'an idea'}${a.brand?.trim() ? ` for ${a.brand.trim()}` : ''}`;
