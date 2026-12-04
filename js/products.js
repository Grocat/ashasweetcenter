'use strict';

(() => {
  const {escape, icon, image, money, firstVariant, productUrl, collectionUrl, products,
    byCollection, collections, byProduct, query, search, setMeta, breadcrumb} = Asha;

  const variantOptions = (product, picked) => product.variants.map(variant => {
    const label = variant.name + (variant.available ? '' : ' · Sold out');
    return `<option value="${variant.id}" ${variant.id === picked.id ? 'selected' : ''}
      ${variant.available ? '' : 'disabled'}>${escape(label)}</option>`;
  }).join('');

  const card = (product, category, variant = firstVariant(product)) => {
    const url = productUrl(product.slug, category) + `&amp;variant=${variant.id}`;
    const alt = product.images[0]?.alt || product.name;
    return `<article class="product-card a-product" data-product-card="${escape(product.slug)}">
      <div class="a-product-media"><a class="product-image" href="${url}" aria-label="${escape(product.name)}">
        ${image(product.images[0], alt)}
      </a>
      ${product.best ? '<span class="product-badge">Bestseller</span>' : ''}
      <button type="button" class="icon-button product-wish" data-wish="${escape(product.slug)}"
          aria-label="Save to wishlist" aria-pressed="false">${icon('heart')}</button></div>
      <div class="product-copy">
        <h3><a href="${url}">${escape(product.name)}</a></h3>
        <div class="a-card-options">
          <strong data-card-price>${money(variant.price)}</strong>
          ${product.variants.length > 1 ? `<label><span class="sr-only">Pack size for ${escape(product.name)}</span>
              <select data-card-variant>${variantOptions(product, variant)}</select></label>`
            : variant.name !== 'Standard' ? `<span class="product-pack">${escape(variant.name)}</span>` : ''}
        </div>
        <button class="button secondary card-add" type="button" data-add-card
          ${variant.available ? '' : 'disabled'}>${variant.available ? 'Add to Cart' : 'Sold out'}</button>
      </div>
    </article>`;
  };

  const collectionCard = collection => `<article class="range-card">
    <a class="range-photo" href="${collectionUrl(collection.slug)}" aria-label="${escape(collection.name)}">
      ${image(collection.image, collection.image?.alt || collection.name)}
    </a><div class="range-copy">
      <h3><a href="${collectionUrl(collection.slug)}">${escape(collection.name)}</a></h3>
      <a class="text-link" href="${collectionUrl(collection.slug)}" aria-label="Shop ${escape(collection.name)}">
        Shop Collection ${icon('arrow-right')}
      </a>
    </div></article>`;

  const findCard = element => {
    const container = element.closest('[data-product-card]');
    const product = byProduct.get(container.dataset.productCard);
    const selected = container.querySelector('[data-card-variant]');
    const variant = selected
      ? product.variants.find(item => item.id === Number(selected.value)) || firstVariant(product)
      : firstVariant(product);
    return {container, product, variant};
  };
  document.addEventListener('change', event => {
    if (!event.target.matches('[data-card-variant]')) return;
    const {container, variant} = findCard(event.target);
    container.querySelector('[data-card-price]').textContent = money(variant.price);
    for (const link of container.querySelectorAll('a')) {
      const url = new URL(link.href);
      url.searchParams.set('variant', variant.id);
      link.href = url.href;
    }
    const add = container.querySelector('[data-add-card]');
    add.disabled = !variant.available;
    add.textContent = variant.available ? 'Add to Cart' : 'Sold out';
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-add-card]');
    if (!button) return;
    const {product, variant} = findCard(button);
    Asha.cart.add(product, variant);
  });
  Asha.cards = {card, collectionCard, variantOptions};

  const page = document.querySelector('[data-catalogue]');
  if (!page) return;

  const isCollection = page.dataset.catalogue === 'collection';
  const slug = query.get('category') || 'all';
  const showsAll = isCollection && slug === 'all';
  const collection = isCollection && byCollection.get(slug === 'gheesweets' ? 'ghee-sweets' : slug);
  const related = document.querySelector('#related-collections');
  const featured = collections.filter(item => item.featured).sort((a,b) => a.featured - b.featured);
  let catalogue = [...products].sort((a,b) => (a.best || Infinity) - (b.best || Infinity));
  if (isCollection && !showsAll) {
    if (!collection) {
      page.innerHTML = '<div class="container section"><h1>Collection unavailable</h1><p>Explore Asha’s available collections.</p><a class="button" href="./collections.html">Browse collections</a></div>';
      breadcrumb([['Collections','./collections.html'], ['Collection unavailable']]);
      return;
    }
    catalogue = collection.products.map(handle => byProduct.get(handle)).filter(Boolean);
    setMeta(collection.name, collection.description[0] || `Explore ${collection.name} from Asha Sweet Center.`);
    breadcrumb([['Collections','./collections.html'], [collection.name]]);
    page.querySelector('h1').textContent = collection.name;
    const headerPhoto = page.querySelector('.catalogue-image');
    const bannerPhoto = collection.slug === 'sweets'
      ? byProduct.get('luxurious-mysore-pak-premium-tin-box')?.images[1] || collection.image
      : collection.image;
    if (bannerPhoto) headerPhoto.innerHTML = image(bannerPhoto, '', true);
    if (collection.description.length) page.querySelector('.catalogue-intro').textContent = collection.description[0];
    else page.querySelector('.catalogue-intro').hidden = true;

    const info = document.querySelector('.collection-more');
    if (collection.description.length > 1) {
      info.querySelector('.collection-details').innerHTML = collection.description.slice(1).map(line => `<p>${escape(line)}</p>`).join('');
    } else info.querySelector('details').hidden = true;
    info.querySelector('a').href = collection.official;
    info.querySelector('a').textContent = 'View collection on the official store';
    info.hidden = false;
  }

  if (showsAll) {
    setMeta('All Products', 'Shop traditional sweets, savouries and gifts from Asha Sweet Center.');
    breadcrumb([['Collections','./collections.html'], ['All Products']]);
  }

  const categoryLinks = page.querySelector('.catalogue-links');
  if (categoryLinks) categoryLinks.innerHTML = `<a href="${collectionUrl('all')}"${!collection ? ' aria-current="page"' : ''}>All Products</a>` + featured.slice(0, 5).map(item => `<a href="${collectionUrl(item.slug)}"
      ${collection?.slug === item.slug ? 'aria-current="page"' : ''}>${escape(item.name)}</a>`).join('')
      + '<a href="./collections.html">All collections</a>';

  const members = new Set(catalogue.map(product => product.slug));
  const relatedItems = related.querySelector('.range-grid');
  const recommendations = collection
    ? [...collections].filter(item => item.slug !== collection.slug).map(item => ({
      item, overlap:item.products.filter(handle => members.has(handle)).length
    })).sort((a,b) => b.overlap - a.overlap || Number(!a.item.featured) - Number(!b.item.featured)).map(result => result.item)
    : featured;
  relatedItems.innerHTML = recommendations.slice(0,4).map(collectionCard).join('');

  const form = page.querySelector('#catalogue-filters');
  const sort = page.querySelector('#catalogue-sort');
  const term = page.querySelector('#catalogue-search');
  const count = page.querySelector('#catalogue-count');
  const grid = page.querySelector('#catalogue-grid');
  const more = page.querySelector('#catalogue-load');
  const drawer = page.querySelector('#filter-drawer');
  let filters = new FormData(form);
  const pageSize = 16;
  let limit = pageSize;
  const choices = (select, values) => {
    select.insertAdjacentHTML('beforeend', values.map(([value, label]) =>
      `<option value="${escape(value)}">${escape(label)}</option>`).join(''));
  };
  const types = new Map();
  catalogue.forEach(product => {
    if (product.type) types.set(product.type.toLowerCase().replace(/\s+/g,''), product.type.replace(/^gheesweets$/i, 'Ghee Sweets'));
  });
  choices(form.elements.type, [...types].sort((a,b) => a[1].localeCompare(b[1])));
  form.elements.type.closest('label').hidden = types.size === 0;
  const categories = new Set(catalogue.flatMap(product => product.collections));
  choices(form.elements.category, collections.filter(item => categories.has(item.slug) && item.slug !== collection?.slug)
    .sort((a,b) => a.name.localeCompare(b.name)).map(item => [item.slug, item.name]));
  form.elements.category.closest('label').hidden = form.elements.category.options.length === 1;
  const weights = [...new Set(catalogue.flatMap(product => product.variants.map(variant => variant.weight)).filter(Boolean))];
  choices(form.elements.weight, weights.sort((a,b) =>
    Number.parseFloat(a) * (a.endsWith('kg') ? 1000 : 1) - Number.parseFloat(b) * (b.endsWith('kg') ? 1000 : 1)
  ).map(weight => [weight, weight]));
  form.elements.weight.closest('label').hidden = weights.length === 0;
  const dietaryCollections = collections.filter(item => item.slug === 'sugar-free-collections' && categories.has(item.slug));
  choices(form.elements.dietary, dietaryCollections.map(item => [item.slug, item.name]));
  form.elements.dietary.closest('label').hidden = dietaryCollections.length === 0;
  if (catalogue.some(product => product.best)) choices(sort, [['best','Best Sellers']]);
  if (catalogue.some(product => product.published)) choices(sort, [['new','New Arrivals']]);
  term.value = query.get('q') || '';

  function render() {
    const [category, type, min, max, weight, availability, dietary, saved] =
      ['category','type','min','max','weight','availability','dietary','saved'].map(key => filters.get(key));
    const matches = search(term.value, catalogue).flatMap(product => {
      if ((category && !product.collections.includes(category)) ||
          (type && product.type.toLowerCase().replace(/\s+/g,'') !== type) ||
          (dietary && !product.collections.includes(dietary)) ||
          (saved && !Asha.wishlist.active(product.slug))) return [];
      const variants = product.variants.filter(variant =>
        (!min || variant.price >= Number(min)) && (!max || variant.price <= Number(max)) &&
        (!weight || variant.weight === weight) &&
        (!availability || variant.available === (availability === 'available')));
      if (!variants.length) return [];
      return [{product, variant:variants.find(variant => variant.available) || variants[0]}];
    });
    const comparators = {
      low:(a,b) => a.variant.price - b.variant.price,
      high:(a,b) => b.variant.price - a.variant.price,
      az:(a,b) => a.product.name.localeCompare(b.product.name),
      za:(a,b) => b.product.name.localeCompare(a.product.name),
      best:(a,b) => (a.product.best || Infinity) - (b.product.best || Infinity),
      new:(a,b) => b.product.published.localeCompare(a.product.published)
    };
    if (Object.hasOwn(comparators, sort.value)) matches.sort(comparators[sort.value]);
    count.textContent = `${matches.length} ${matches.length === 1 ? 'product' : 'products'}`;
    grid.innerHTML = matches.length ? matches.slice(0, limit).map(({product,variant}) =>
      card(product, collection?.slug || 'all', variant)).join('')
      : `<div class="catalogue-empty"><h2>${catalogue.length ? 'No matching products' : 'No products currently listed'}</h2>
         <p>${catalogue.length ? 'Try a different search or clear your filters.' : 'Browse the official collection for current updates.'}</p></div>`;
    more.hidden = matches.length <= limit;
    Asha.wishlist.refresh();
  }
  function refresh() { limit = pageSize; render(); }
  function apply() {
    const min = form.elements.min;
    const max = form.elements.max;
    max.setCustomValidity(min.value && max.value && Number(min.value) > Number(max.value) ? 'Enter a maximum price at least as high as the minimum.' : '');
    if (!form.reportValidity()) return;
    filters = new FormData(form);
    if (drawer.open) drawer.close();
    refresh();
  }
  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  form.addEventListener('input', () => { form.elements.max.setCustomValidity(''); });
  form.querySelector('.filter-clear').addEventListener('click', () => {
    form.reset();
    form.elements.max.setCustomValidity('');
    filters = new FormData(form);
    refresh();
  });
  page.querySelector('.filter-open').addEventListener('click', () => {
    for (const field of form.elements) {
      if (!field.name) continue;
      if (field.type === 'checkbox') field.checked = filters.has(field.name);
      else field.value = filters.get(field.name) || '';
    }
    form.elements.max.setCustomValidity('');
    drawer.querySelector('.filter-mobile-target').append(form);
    drawer.showModal();
  });
  drawer.addEventListener('close', () => {
    if (!drawer.open) page.querySelector('.filter-desktop-target').append(form);
  });
  term.addEventListener('input', refresh);
  sort.addEventListener('change', refresh);
  more.addEventListener('click', () => {
    const firstNew = limit;
    limit += pageSize;
    render();
    grid.children[firstNew]?.querySelector('.product-image')?.focus();
  });
  document.addEventListener('asha:wishlist', () => { if (filters.has('saved')) refresh(); });
  filters = new FormData(form);
  render();
})();
