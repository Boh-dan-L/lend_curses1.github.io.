/*
  УСІ ПОСИЛАННЯ МІНЯЮТЬСЯ ТУТ.
  Після того як визначиш точні URL для курсів — просто заміни значення нижче.
*/
const LINKS = {
  consultation: 'https://bogdancourse.pro/consultation/',
  knee: 'https://bogdan92.pro/',
  foot: 'https://bogdancourse.pro/foot/',
  neck: 'https://bogdancourse.pro/neck/',
  back: 'https://secure.wayforpay.com/payment/saad85c75bb73',
  telegram: 'https://t.me/Bogdanrehab',
  instagram: 'https://www.instagram.com/bogdan.rehab',
  facebook: 'https://www.facebook.com/Bogdan.rehab'
};

document.querySelectorAll('[data-link]').forEach((el) => {
  const key = el.dataset.link;
  if (LINKS[key]) el.href = LINKS[key];
});

document.getElementById('year').textContent = new Date().getFullYear();

// Dedicated Hub analytics-only GTM, loaded only after explicit consent.
const hubContainer = 'GTM-NCN3L5S7';
const choiceKey = 'rehab-hub-analytics-v1';
const notice = document.querySelector('[data-analytics-notice]');
const settings = document.querySelector('[data-analytics-settings]');
let enabled = false;

const channels = Object.freeze({
  ig: 'instagram',
  instagram: 'instagram',
  tiktok: 'tiktok'
});
function cleanPageLocation(input) {
  const incoming = new URL(input);
  const clean = new URL('/hub/', incoming.origin);
  const channel = Object.hasOwn(channels, incoming.searchParams.get('utm_source'))
    ? channels[incoming.searchParams.get('utm_source')] : '';
  if (channel && incoming.searchParams.get('utm_medium') === 'social') {
    clean.searchParams.set('utm_source', channel);
    clean.searchParams.set('utm_medium', 'social');
    clean.searchParams.set('utm_campaign', 'bio');
    clean.searchParams.set('utm_content', 'link_in_bio');
  }
  return clean.href;
}
function queue() {
  window.dataLayer.push(arguments);
}
function startMeasurement(containerId) {
  if (enabled || !/^GTM-[A-Z0-9]{5,12}$/.test(containerId)) return;
  enabled = true;
  window.dataLayer = window.dataLayer || [];
  queue('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
  window.dataLayer.push({event: 'hub_ready', hub_location: cleanPageLocation(window.location.href)});
  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'strict-origin';
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + containerId;
  document.head.append(tag);
}
function remember(value) {
  try { localStorage.setItem(choiceKey, value); } catch (_) { /* Choice applies in this tab only. */ }
}
let choice;
try { choice = localStorage.getItem(choiceKey); } catch (_) { /* Default is off. */ }
if (notice && settings && /^GTM-[A-Z0-9]{5,12}$/.test(hubContainer)) {
  const root = document.documentElement;
  let openedFromSettings = false;
  function setNoticeVisibility(visible) {
    notice.hidden = !visible;
    if (root?.style) {
      root.style.setProperty('--analytics-clearance', visible
        ? 'calc(' + Math.ceil(notice.getBoundingClientRect().height) + 'px + max(12px, env(safe-area-inset-bottom, 0px)) + 10px)'
        : '0px');
    }
  }
  function dismissNotice() {
    setNoticeVisibility(false);
    const nextFocus = openedFromSettings ? settings : document.querySelector('h1');
    openedFromSettings = false;
    nextFocus?.focus({preventScroll: true});
  }
  settings.hidden = false;
  setNoticeVisibility(choice !== 'yes' && choice !== 'no');
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => { if (!notice.hidden) setNoticeVisibility(true); }).observe(notice);
  }
  if (choice === 'yes') startMeasurement(hubContainer);
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    setNoticeVisibility(true);
    notice.querySelector('button').focus({preventScroll: true});
  });
  notice.querySelector('[data-analytics-allow]').addEventListener('click', () => {
    remember('yes');
    startMeasurement(hubContainer);
    dismissNotice();
  });
  notice.querySelector('[data-analytics-deny]').addEventListener('click', () => {
    remember('no');
    if (enabled) {
      enabled = false;
      queue('consent', 'update', {analytics_storage: 'denied'});
      window.location.reload();
    } else {
      dismissNotice();
    }
  });
}
const routeIds = Object.freeze({consultation:'01', knee:'02', foot:'03', neck:'04', back:'05', telegram:'06'});
document.addEventListener('click', (event) => {
  const id = event.target.closest('[data-link]')?.dataset.link;
  if (!enabled || !Object.hasOwn(routeIds, id)) return;
  window.dataLayer.push({event:'bio_link_click', route_id:routeIds[id]});
});
