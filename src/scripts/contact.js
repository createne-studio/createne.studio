// /contact/: tap answers, the message writes itself. Nothing leaves the page until they send it from their own email.
import { write, subject, daysTo } from '../data/brief.js';
import { EMAIL } from '../data/site.js';
import { heap } from './heap.js';
import { things } from './things.js';
import * as brand from './brand.js';

const $ = (q) => document.querySelector(q), form = $('.brief'), letter = $('.letter'), pile = heap(letter, $('.letter .things')), message = $('#message'), mail = $('#mail'), wa = $('#whatsapp');
const given = new Set(), peek = $('.peek'); let n = 0, letterSeen = false;
new IntersectionObserver(([e]) => { letterSeen = e.isIntersecting; update(); }, { rootMargin: '0px 0px -90px' }).observe(letter); peek.addEventListener('click', () => letter.scrollIntoView({ behavior: 'smooth' }));
const read = () => { const f = new FormData(form), a = Object.fromEntries(f); a.then = f.getAll('then'); a.link = a.link && brand.get()?.mine ? brand.linkFor('/your-brand/').replace(location.origin, 'https://createne.studio') : null; return a; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function update() {
  const a = read(), text = write(a); message.textContent = text; $('#subject').textContent = subject(a);
  mail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject(a))}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`; if (wa) wa.href = `https://wa.me/${wa.dataset.number}?text=${encodeURIComponent(text)}`;
  const said = ['want', 'for', 'when', 'budget', 'brand', 'more'].some((k) => a[k]) || a.then.length || a.soon || a.nobudget; $('#ghost').hidden = !!said; if (!said && !a.name) message.textContent = 'hi createne,'; peek.hidden = !said || letterSeen; const body = text.split('\n').filter((l) => l && !/^hi createne|^\(your name/.test(l)); peek.firstElementChild.textContent = body.length ? `…${body.join(' ').slice(-74)}` : '';
  const left = a.when ? daysTo(a.when, today()) : null; $('#tight').textContent = left === null ? '' : left < 0 ? "that's in the past. i'm good, but not that good." : left < 14 ? `that's ${left} ${left === 1 ? 'day' : 'days'} away. tell me anyway, i'll say honestly if it can't be done.` : `${left} days from today.`;
  // Every question you answer drops something into the pile
  for (const k of ['want', 'for', 'when', 'budget', 'brand', 'name', 'more']) if (a[k] && !given.has(k)) { given.add(k); drop(); } if (a.then.length && !given.has('then')) { given.add('then'); drop(); }
}
const drop = () => pile.add(things[n++ % things.length]);
form.addEventListener('input', (e) => {
  const f = form.elements; if (e.target === f.when && f.when.value) f.soon.checked = false; if (e.target === f.soon && f.soon.checked) f.when.value = ''; if (e.target === f.budget && f.budget.value) f.nobudget.checked = false; if (e.target === f.nobudget && f.nobudget.checked) f.budget.value = ''; update();
});
form.addEventListener('submit', (e) => e.preventDefault());
$('#copy').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(message.textContent); b.textContent = 'copied'; } catch { getSelection().selectAllChildren(message); b.textContent = 'selected, now copy'; } setTimeout(() => { b.textContent = 'copy it'; }, 1800); });

// Arrived from a service page: start with that answer
const want = { games: 'a game', viewers: '3d', sites: 'a campaign site' }[new URLSearchParams(location.search).get('want')]; if (want) form.querySelector(`[name=want][value="${want}"]`).checked = true;
form.elements.when.min = today();
if (await brand.wake() && brand.get().mine && brand.get().name) { $('#has-brand').hidden = false; $('#has-brand b').textContent = brand.get().name; form.elements.brand.value ||= brand.get().name; } else form.elements.link.checked = false;
update();
