'use strict';

window.Asha = (() => {
  const products = window.ASHA_PRODUCT;
  const collections = window.ASHA_COLLECTION;
  const byProduct = new Map(products.map(product => [product.slug, product]));
  const byCollection = new Map(collections.map(collection => [collection.slug, collection]));
  const query = new URLSearchParams(location.search);
  const currency = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:2, minimumFractionDigits:0});
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const icon = name => `<i class="fa-solid fa-${name}" aria-hidden="true"></i>`;
  const productUrl = (slug, category) => './product-detail.html?product=' + encodeURIComponent(slug)
    + (category ? '&amp;category=' + encodeURIComponent(category) : '');
  const collectionUrl = slug => './collection-detail.html?category=' + encodeURIComponent(slug);
  const image = (photo, alt, eager = false) => photo ? `<img src="${escape(photo.src)}" alt="${escape(alt ?? photo.alt)}" width="${photo.width}" height="${photo.height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : '';
  const firstVariant = product => product.variants.find(variant => variant.available) || product.variants[0];
  const money = price => currency.format(price);
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem('asha-' + key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem('asha-' + key, JSON.stringify(value)); }
    catch { /* The current page remains usable with storage disabled. */ }
  };
  const words = value => value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const search = (value, source = products) => {
    const tokens = words(value);
    if (!tokens.length) return source;
    const phrase = tokens.join(' ');
    return source.flatMap(product => {
      const haystack = [
        product.name, product.type,
        ...product.collections.map(slug => byCollection.get(slug)?.name)
      ].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
      if (!tokens.every(token => haystack.includes(token))) return [];
      const name = words(product.name).join(' ');
      const score = name === phrase ? 3 : name.includes(phrase) ? 2 : tokens.every(token => name.includes(token)) ? 1 : 0;
      return [{product, score}];
    }).sort((a,b) => b.score - a.score).map(result => result.product);
  };
  const setMeta = (title, description) => {
    document.title = title + ' | Asha Sweet Center';
    if (description) document.querySelector('meta[name="description"]').content = description.slice(0, 155);
  };
  const breadcrumb = items => {
    const crumb = document.querySelector('.asha-breadcrumb ol');
    if (crumb) crumb.innerHTML = [['Home','./index.html'], ...items].map(([item, url]) => url
      ? `<li><a href="${url}">${escape(item)}</a></li>`
      : `<li aria-current="page">${escape(item)}</li>`).join('');
  };
  let toastTimer;
  const toast = message => {
    const element = document.querySelector('#shop-toast');
    window.clearTimeout(toastTimer);
    element.textContent = message;
    element.classList.add('visible');
    toastTimer = window.setTimeout(() => element.classList.remove('visible'), 2600);
  };
  const setupDialog = dialog => {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  };

  document.querySelectorAll('dialog').forEach(setupDialog);

  return {products, collections, byProduct, byCollection, query, escape, icon, productUrl, collectionUrl,
    image, money, firstVariant, read, write, search, setMeta, breadcrumb, toast, setupDialog};
})();
