// Where each piece lives. Loaded only when somebody is about to look at it.
const files = import.meta.glob('../gallery/{bunga,buka,claw,batik,roti}.js');
export const load = (id) => files[`../gallery/${id.split('-')[0]}.js`]();
export const shady = (id) => ['claw', 'roti'].includes(id);
export const fonts = () => Promise.all(['8px Silkscreen', '700 40px "Gabarito Variable"', '40px "Bagel Fat One"'].map((f) => document.fonts?.load(f).catch(() => {})));
