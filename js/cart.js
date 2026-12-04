'use strict';

(() => {
  const {byProduct, read, write, escape, money, image, icon, productUrl, toast} = Asha;
  const store = 'https://ashasweetcenter.com';
  const drawer = document.getElementById('shopping-cart');
  const content = drawer.querySelector('.cart-content');
  const count = document.querySelector('.cart-count');
  const cartButton = document.querySelector('.cart-toggle');
  const official = drawer.querySelector('.official-purchase');
  const resolve = item => {
    const product = byProduct.get(item.slug);
    const variant = product?.variants.find(option => option.id === item.variant);
    return {product, variant};
  };
  const load = () => {
    const data = read('cart', []);
    return Array.isArray(data) ? data.filter(item => item && Number.isInteger(item.quantity) &&
      item.quantity > 0 && item.quantity <= 99 && resolve(item).variant?.available) : [];
  };
  let items = load();
  const render = () => {
    let subtotal = 0;
    let total = 0;
    content.innerHTML = items.length ? items.map((item, index) => {
      const {product, variant} = resolve(item);
      const entry = product.images.find(i => i.id === variant.image) || product.images[0];
      const label = variant.weight || variant.name;
      subtotal += variant.price * item.quantity;
      total += item.quantity;
      return `<article class="cart-item">
        <a href="${productUrl(product.slug)}">${image(entry, product.name)}</a>
        <div><h3><a href="${productUrl(product.slug)}">${escape(product.name)}</a></h3>
          <p>${escape(label)} · ${money(variant.price)} each</p>
          <div class="cart-item-actions"><div class="quantity-control">
          <button type="button" data-cart-index="${index}" data-quantity="-1" aria-label="Decrease quantity" ${item.quantity === 1 ? 'disabled' : ''}>${icon('minus')}</button>
          <span aria-label="Quantity">${item.quantity}</span>
          <button type="button" data-cart-index="${index}" data-quantity="1" aria-label="Increase quantity" ${item.quantity === 99 ? 'disabled' : ''}>${icon('plus')}</button></div>
          <button type="button" class="cart-remove" data-cart-index="${index}">Remove</button></div>
        </div><strong>${money(variant.price * item.quantity)}</strong>
      </article>`;
    }).join('') : `<div class="cart-empty">${icon('bag-shopping')}<h3>Your bag is empty</h3><p>Explore Asha’s sweets, savouries and gifts.</p></div>`;
    count.textContent = total;
    count.hidden = total === 0;
    cartButton.setAttribute('aria-label', `Open Asha shopping bag, ${total} ${total === 1 ? 'item' : 'items'}`);
    drawer.querySelector('.cart-subtotal strong').textContent = money(subtotal);
    official.href = items.length
      ? store + '/cart/' + items.map(item => `${item.variant}:${item.quantity}`).join(',') + '?storefront=true'
      : store + '/collections/all';
  };
  const show = () => {
    if (!drawer.open) drawer.showModal();
  };
  const commit = () => {
    write('cart', items);
    render();
  };
  cartButton.addEventListener('click', event => {
    event.preventDefault();
    show();
  });
  content.addEventListener('click', event => {
    const button = event.target.closest('[data-cart-index]');
    if (!button) return;
    const index = Number(button.dataset.cartIndex);
    if (button.dataset.quantity) items[index].quantity += Number(button.dataset.quantity);
    else items.splice(index, 1);
    commit();
    const next = content.querySelector(`[data-cart-index="${index}"][data-quantity="${button.dataset.quantity}"]:not(:disabled)`);
    (next || content.querySelector('[data-cart-index]:not(:disabled)') || drawer.querySelector('.dialog-close button')).focus();
  });
  drawer.querySelector('.cart-continue').addEventListener('click', () => drawer.close());
  window.addEventListener('storage', event => {
    if (event.key === 'asha-cart') { items = load(); render(); }
  });
  Asha.cart = {add(product, variant, quantity = 1) {
    if (!variant.available) return;
    const found = items.find(item => item.slug === product.slug && item.variant === variant.id);
    if (found) found.quantity = Math.min(99, found.quantity + quantity);
    else items.push({slug:product.slug, variant:variant.id, quantity});
    commit();
    toast('Added to your shopping bag.');
    show();
  }};
  render();
})();
