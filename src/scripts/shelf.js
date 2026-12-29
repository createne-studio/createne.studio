// /services/3d-product-viewers/: the visitor's label on a can, a bottle, a box and a bubble tea.
import * as brand from './brand.js';
import { tub as flatTub } from './tub.js';
import { stand, shadeFor } from './stand.js';

const $ = (q) => document.querySelector(q), canvas = $('#shelf'), button = $('#open');
const verbs = { can: ['open it', 'close it'], bottle: ['take the cap off', 'put the cap back'], box: ['open it', 'close it'], boba: ['poke the straw in', 'take it out'] };
let shelf = null, flat = null;
function dress() { const l = brand.look(); if (!l) return; $('.stagebox').style.setProperty('--case', shadeFor(l)); shelf?.dress(l); flat?.dress(l); }
brand.bar($('.brandbar')); brand.onChange(dress);
document.querySelectorAll('[name=pack]').forEach((r) => r.addEventListener('change', () => { shelf?.show(r.value); button.textContent = verbs[r.value][0]; }));
document.querySelectorAll('[name=finish]').forEach((r) => r.addEventListener('change', () => shelf?.finish(r.value)));
button.addEventListener('click', () => { if (shelf) button.textContent = verbs[shelf.pack][shelf.toggle()]; });
stand(canvas).then((s) => { shelf = s; dress(); }).catch((why) => { console.warn('3d is off:', why.message); flat = flatTub(canvas); dress(); button.hidden = true; document.querySelectorAll('.only3d').forEach((el) => { el.hidden = true; }); $('#sorry').hidden = false; });
if (!(await brand.wake())) brand.set(brand.PRETEND[0], { keep: false });
