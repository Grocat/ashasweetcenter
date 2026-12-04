'use strict';

(() => {
  const {read, write, toast} = Asha;
  let saved = read('wishlist', []);
  saved = new Set(Array.isArray(saved) ? saved : []);
  const active = slug => saved.has(slug);
  const refresh = () => {
    document.querySelectorAll('[data-wish]').forEach(button => {
      const pressed = active(button.dataset.wish);
      button.setAttribute('aria-pressed', String(pressed));
      button.setAttribute('aria-label', pressed ? 'Remove from wishlist' : 'Save to wishlist');
      button.title = pressed ? 'Remove from wishlist' : 'Save to wishlist';
    });
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-wish]');
    if (!button) return;
    const slug = button.dataset.wish;
    if (saved.delete(slug)) toast('Removed from your wishlist.');
    else {
      saved.add(slug);
      toast('Saved to your wishlist.');
    }
    write('wishlist', [...saved]);
    refresh();
    document.dispatchEvent(new Event('asha:wishlist'));
  });
  window.addEventListener('storage', event => {
    if (event.key !== 'asha-wishlist') return;
    const values = read('wishlist', []);
    saved = new Set(Array.isArray(values) ? values : []);
    refresh();
    document.dispatchEvent(new Event('asha:wishlist'));
  });
  Asha.wishlist = {active, refresh};
})();
