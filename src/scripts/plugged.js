// Which colour the machine runs on. Feed it your brand once and every page after that stays in your colour.
import { onTop, onTopSmall } from '../games/kit.js';
export const VOLT = '#baf300';
const root = document.documentElement.style;
export let color = VOLT;
export function plug(next) {
  if (location.pathname.startsWith('/tub')) return; // the tub page runs on its own flavour
  color = next || VOLT; root.setProperty('--main', color); root.setProperty('--on', onTop(color)); root.setProperty('--on-small', onTopSmall(color));
  document.dispatchEvent(new CustomEvent('plugged', { detail: color }));
}
try { const kept = JSON.parse(sessionStorage.getItem('my-brand') || 'null'); if (/^#[0-9a-f]{6}$/i.test(kept?.color) && document.querySelector('.hero') === null) plug(kept.color); } catch { /* private window: volt it is */ }
