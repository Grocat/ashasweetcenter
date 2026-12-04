'use strict';

(() => {
  const view = document.querySelector('[data-product-detail]');
  if (!view) return;
  const {query, byProduct, byCollection, escape, image, icon, money, collectionUrl, firstVariant,
    setMeta, breadcrumb, products} = Asha;
  const product = byProduct.get(query.get('product'));
  if (!product) {
    breadcrumb([['Shop All','./products.html'], ['Product unavailable']]);
    view.innerHTML = '<section class="container section"><h1>Product unavailable</h1><p>Browse Asha’s current catalogue.</p><a class="button" href="./products.html">Shop All</a></section>';
    return;
  }
  const requested = query.get('category');
  const primary = ['sweets','namkeen','dry-fruits','gifting','cookies','instant-ready-mix']
    .find(slug => product.collections.includes(slug));
  const selectedCategory = product.collections.includes(requested) ? requested : primary || product.collections[0];
  const cameFromAll = requested === 'all';
  const review = window.ASHA_REVIEWS?.[product.slug];
  const reviewCount = review?.count ? `${review.count} ${review.count === 1 ? 'review' : 'reviews'}` : '';
  const collection = byCollection.get(selectedCategory);
  let variant = product.variants.find(option => option.id === Number(query.get('variant'))) || firstVariant(product);
  const detailLabels = {
    ingredients:'Ingredients', nutrition:'Nutritional information', allergens:'Allergen information',
    shelfLife:'Shelf life', storage:'Storage instructions'
  };
  let galleryIndex = Math.max(0, product.images.findIndex(photo => photo.id === variant.image));
  const getPhoto = () => product.images[galleryIndex];
  const galleryImage = photo => image(photo, photo?.alt || product.name, true);
  const productDescription = product.description.length
    ? `<details open><summary>About ${escape(product.name)}</summary><div>${product.description.map(line => `<p>${escape(line)}</p>`).join('')}</div></details>` : '';
  const details = Object.entries(detailLabels).filter(([key]) => product.details[key])
    .map(([key, title]) => `<details><summary>${title}</summary><div><p>${escape(product.details[key])}</p></div></details>`).join('');
  setMeta(product.name, product.description[0] || `Shop ${product.name} from Asha Sweet Center.`);
  breadcrumb([
    cameFromAll || !collection ? ['All Products',collectionUrl('all')] : [collection.name,collectionUrl(collection.slug)],
    [product.name]
  ]);
  view.innerHTML = `<div class="container pdp-layout">
  <section class="pdp-gallery" aria-label="Product photographs">
    ${product.images.length > 1 ? `<div class="pdp-thumbs" aria-label="Choose a photo">
      ${product.images.map((photo,index) => `<button type="button" aria-label="Show image ${index + 1}"
      data-photo="${index}" aria-pressed="${index === galleryIndex}">${image(photo,'')}</button>`).join('')}
    </div>` : ''}
    ${getPhoto() ? `<button type="button" class="pdp-main-photo" aria-label="Enlarge product image">
      <span class="pdp-image">${galleryImage(getPhoto())}</span><span class="pdp-zoom">${icon('magnifying-glass-plus')}</span>
    </button>` : ''}
  </section>
  <section class="pdp-purchase" aria-labelledby="product-name">
    <div class="pdp-kicker">
    ${collection ? `<a class="eyebrow" href="${collectionUrl(collection.slug)}">${escape(collection.name)}</a>` : ''}
    <p class="pdp-stock" id="pdp-stock" role="status"></p>
    </div>
    <h1 id="product-name">${escape(product.name)}</h1>
    ${reviewCount ? `<a class="pdp-rating" href="#customer-reviews">
      <span aria-hidden="true">★</span> <strong>${review.average.toFixed(2)}</strong>
      <span class="sr-only">out of 5,</span> ${reviewCount}</a>` : ''}
    <div class="pdp-price"><strong data-pdp-price></strong>${product.best ? '<span class="pdp-tag">Bestseller</span>' : ''}</div>
    ${product.details.shelfLife ? `<p class="pdp-shelf"><strong>Shelf life</strong> ${escape(product.details.shelfLife)}</p>` : ''}
    <div class="pdp-selection">
    ${product.variants.length > 1 || variant.name !== 'Standard'
      ? `<label>Pack size<select id="pdp-variant">${Asha.cards.variantOptions(product, variant)}</select></label>` : ''}
    </div>
    <div class="pdp-actions">
      <div class="pdp-quantity"><span class="field-label">Quantity</span><div class="quantity-control">
      <button type="button" data-step="-1" aria-label="Decrease quantity">${icon('minus')}</button>
      <input aria-label="Quantity" type="number" value="1" min="1" max="99" inputmode="numeric" id="pdp-quantity">
      <button type="button" data-step="1" aria-label="Increase quantity">${icon('plus')}</button>
    </div></div>
      <button type="button" class="button" data-pdp-add>Add to Cart</button>
      <button type="button" class="icon-button pdp-wish" data-wish="${escape(product.slug)}" aria-label="Save to wishlist" aria-pressed="false">${icon('heart')}</button>
    </div>
    <a class="button pdp-buy-now" data-pdp-buy href="${escape(product.official)}">Buy Now ${icon('arrow-right')}</a>
    <div class="pdp-assurance">
      <a href="https://ashasweetcenter.com/pages/shipping-policy">${icon('truck-fast')} Shipping</a>
      <a href="https://ashasweetcenter.com/pages/contact">${icon('headset')} Support</a>
      <a href="${escape(product.official)}">${icon('lock')} Official Store</a>
    </div>
    <section class="pdp-accordions" aria-label="Product information">
    ${productDescription}${details}
    <details><summary>Shipping information</summary><div><p>Check delivery availability and timing with Asha’s official store.</p>
      <a class="text-link" href="https://ashasweetcenter.com/pages/shipping-policy">Read the shipping policy</a></div></details>
    </section>
  </section></div>
  <div class="pdp-mobile-buy" hidden>
    <div><strong>${escape(product.name)}</strong><span data-pdp-mobile></span></div>
    <button type="button" class="button" data-pdp-add>Add to Cart</button>
  </div>
  <dialog id="gallery-dialog" aria-label="Full-screen product image">
    <form class="dialog-close" method="dialog"><button class="icon-button" aria-label="Close image">${icon('xmark')}</button></form>
    <div class="gallery-full-photo"></div>
    ${product.images.length > 1 ? `<div class="gallery-controls"><button class="icon-button" type="button" data-gallery-step="-1" aria-label="Previous image">${icon('chevron-left')}</button>
      <span aria-live="polite" class="gallery-position"></span><button class="icon-button" type="button" data-gallery-step="1" aria-label="Next image">${icon('chevron-right')}</button></div>` : ''}
  </dialog>`;

  const related = document.querySelector('.pdp-related');
  const matches = products.filter(item => item.slug !== product.slug);
  const similarities = item => item.collections.reduce((score, slug) => score +
    (product.collections.includes(slug) ? (slug === selectedCategory ? 3 : 1) : 0), 0);
  matches.sort((a,b) => similarities(b) - similarities(a) || Number(firstVariant(b).available) - Number(firstVariant(a).available));
  related.querySelector('.product-grid').innerHTML = matches.filter(item => similarities(item)).slice(0,4)
    .map(item => Asha.cards.card(item, item.collections.includes(selectedCategory) ? selectedCategory : undefined)).join('');
  related.hidden = !related.querySelector('.product-card');
  document.querySelector('.pdp-heritage').hidden = false;
  renderReviews();

  function renderReviews() {
    const section = document.querySelector('#customer-reviews');
    const stars = `<span class="review-stars" aria-hidden="true">★★★★★<span style="width:${(review?.average || 0) * 20}%">★★★★★</span></span>`;
    const reviewUrl = `${escape(product.official)}#judgeme_product_reviews`;
    const breakdown = review?.distribution && reviewCount ? `<ol class="review-breakdown" aria-label="Ratings by star">
      ${review.distribution.map((count, index) => `<li><span>${5 - index} <span aria-hidden="true">★</span><span class="sr-only"> stars</span></span>
      <meter min="0" max="${review.count}" value="${count}" aria-label="${5 - index} star rating count"></meter><span>${count}</span></li>`).join('')}
    </ol>` : '';
    const summary = reviewCount
      ? `<strong>${review.average.toFixed(2)} out of 5</strong><p>Based on ${reviewCount}</p>`
      : `<p>${review ? 'Be the first to review this product.' : 'Check the official store for customer reviews.'}</p>`;
    section.querySelector('.review-panel').innerHTML = `
      <div class="review-summary">${stars}${summary}</div>
      ${breakdown}
      <div class="review-links">
        <a class="button" href="${reviewUrl}">Write a Review</a>
        ${reviewCount ? `<a class="text-link" href="${reviewUrl}">Read Customer Reviews ${icon('arrow-right')}</a>` : ''}
      </div>
      ${review?.excerpt ? `<figure class="review-excerpt">
        <figcaption><span aria-label="${review.excerpt.score} out of 5 stars">${'★'.repeat(review.excerpt.score)}</span> <span>From a review on Asha’s store</span></figcaption>
        <blockquote>“${escape(review.excerpt.text)}”</blockquote>
      </figure>` : ''}`;
    section.hidden = false;
  }

  const quantity = view.querySelector('#pdp-quantity');
  const pick = view.querySelector('#pdp-variant');
  const buy = view.querySelector('[data-pdp-buy]');
  const gallery = view.querySelector('#gallery-dialog');
  const mobileBar = view.querySelector('.pdp-mobile-buy');
  const mainAdd = view.querySelector('.pdp-actions [data-pdp-add]');
  const footer = document.querySelector('footer');
  const qty = () => Math.min(99, Math.max(1, Math.trunc(Number(quantity.value) || 1)));
  const updateQuantity = () => { quantity.value = qty(); update(); };
  function update() {
    view.querySelector('[data-pdp-price]').textContent = money(variant.price);
    view.querySelector('[data-pdp-mobile]').textContent = [variant.weight || (variant.name === 'Standard' ? '' : variant.name), money(variant.price)].filter(Boolean).join(' · ');
    view.querySelector('#pdp-stock').textContent = variant.available ? 'In stock' : 'Sold out';
    view.querySelectorAll('[data-pdp-add]').forEach(button => {
      button.disabled = !variant.available;
      button.textContent = variant.available ? 'Add to Cart' : 'Sold out';
    });
    view.querySelector('[data-step="-1"]').disabled = qty() <= 1;
    view.querySelector('[data-step="1"]').disabled = qty() >= 99;
    buy.hidden = !variant.available;
    buy.href = `https://ashasweetcenter.com/cart/${variant.id}:${qty()}?storefront=true`;
  }
  const showPhoto = index => {
    galleryIndex = index;
    view.querySelector('.pdp-image').innerHTML = galleryImage(getPhoto());
    view.querySelectorAll('[data-photo]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.photo) === index)));
    gallery.querySelector('.gallery-full-photo').innerHTML = galleryImage(getPhoto());
    const position = gallery.querySelector('.gallery-position');
    if (position) position.textContent = `${index + 1} of ${product.images.length}`;
  };
  pick?.addEventListener('change', () => {
    variant = product.variants.find(option => option.id === Number(pick.value));
    const photo = product.images.findIndex(entry => entry.id === variant.image);
    if (photo >= 0) showPhoto(photo);
    update();
  });
  quantity.addEventListener('input', update);
  quantity.addEventListener('change', updateQuantity);
  view.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
    quantity.value = qty() + Number(button.dataset.step);
    updateQuantity();
  }));
  view.querySelectorAll('[data-pdp-add]').forEach(button => button.addEventListener('click', () => Asha.cart.add(product, variant, qty())));
  view.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => showPhoto(Number(button.dataset.photo))));
  view.querySelector('.pdp-main-photo')?.addEventListener('click', () => { showPhoto(galleryIndex); gallery.showModal(); });
  const next = amount => showPhoto((galleryIndex + amount + product.images.length) % product.images.length);
  gallery.querySelectorAll('[data-gallery-step]').forEach(button => button.addEventListener('click', () => next(Number(button.dataset.galleryStep))));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') next(-1);
    if (event.key === 'ArrowRight') next(1);
  });
  Asha.setupDialog(gallery);
  function toggleMobileBar() {
    const bounds = mainAdd.getBoundingClientRect();
    mobileBar.hidden = bounds.bottom > document.querySelector('.site-header').getBoundingClientRect().bottom ||
      footer.getBoundingClientRect().top < innerHeight + 80;
  }
  addEventListener('scroll', toggleMobileBar, {passive:true});
  addEventListener('resize', toggleMobileBar);
  toggleMobileBar();
  update();
  Asha.wishlist.refresh();
})();
