'use strict';

(() => {
  const {search, escape, productUrl, image, money, firstVariant} = Asha;
  const dialog = document.querySelector('.search-dialog');
  const input = dialog.querySelector('input[type=search]');
  const suggestions = dialog.querySelector('.search-suggestions');
  const status = dialog.querySelector('.search-status');
  document.querySelector('.search-toggle').addEventListener('click', () => {
    dialog.showModal();
    input.focus();
  });
  input.addEventListener('input', () => {
    const term = input.value.trim();
    const matches = term ? search(term).slice(0, 6) : [];
    status.textContent = term && !matches.length ? 'No products match your search.' : '';
    suggestions.innerHTML = matches.map(product =>
      `<li><a href="${productUrl(product.slug)}">${image(product.images[0], '')}
       <span>${escape(product.name)}</span><strong>${money(firstVariant(product).price)}</strong></a></li>`
    ).join('');
  });
})();
