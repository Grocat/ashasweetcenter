'use strict';

(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const closeMenu = () => {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  };
  menuButton.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });

  const group = navigation.querySelector('.shop-navigation');
  const toggle = group.querySelector('button');
  const flyout = group.querySelector('.shop-flyout');
  const desktop = matchMedia('(min-width: 1051px)');
  const setFlyout = open => {
    flyout.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  group.addEventListener('pointerenter', event => {
    if (desktop.matches && event.pointerType === 'mouse') setFlyout(true);
  });
  group.addEventListener('pointerleave', () => {
    if (!group.contains(document.activeElement)) setFlyout(false);
  });
  group.addEventListener('focusout', event => {
    if (!group.contains(event.relatedTarget)) setFlyout(false);
  });
  group.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !flyout.hidden) {
      event.stopPropagation();
      setFlyout(false);
      toggle.focus();
    }
    if (event.key === 'ArrowDown' && event.target === group.querySelector('a')) {
      event.preventDefault();
      setFlyout(true);
      flyout.querySelector('a').focus();
    }
  });
  toggle.addEventListener('click', () => setFlyout(flyout.hidden));
})();
