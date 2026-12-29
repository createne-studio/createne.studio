// A link to a spot on the same page should also close the menu.
const menu = document.getElementById('menu');
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) menu.hidePopover?.(); });
