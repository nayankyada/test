const puppeteer = require('puppeteer');

const DIST = '/Users/nayankyada/Nayan/test/dist';

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    args: [
      `--disable-extensions-except=${DIST}`,
      `--load-extension=${DIST}`,
      '--no-first-run',
    ],
  });

  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push('console: ' + m.text());
    });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

    await page.goto('https://example.com', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2500));

    const state = await page.evaluate(() => {
      const host = document.getElementById('react-extension-toast-root');
      if (!host) return { host: false };
      const sr = host.shadowRoot;
      if (!sr) return { host: true, shadow: false };
      const toast = sr.querySelector('div[style]');
      return {
        host: true,
        shadow: true,
        styleTagLength: sr.querySelector('style')?.textContent.length || 0,
        toastHTML: sr.innerHTML.replace(/<style>[\s\S]*?<\/style>/, '<style>…</style>').slice(0, 800),
        toastVisible: toast ? getComputedStyle(toast).opacity : 'no toast div',
      };
    });
    console.log('=== PAGE STATE ===');
    console.log(JSON.stringify(state, null, 2));
    console.log('=== PAGE ERRORS ===');
    console.log(errors.join('\n') || '(none)');

    // find extension id via service worker target
    const swTarget = await browser.waitForTarget(
      (t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'),
      { timeout: 5000 }
    ).catch(() => null);
    if (!swTarget) {
      console.log('NO SERVICE WORKER TARGET FOUND');
      return;
    }
    const extId = new URL(swTarget.url()).host;
    console.log('extension id:', extId);

    // open popup page and click the toggle
    const popup = await browser.newPage();
    const popupErrors = [];
    popup.on('console', (m) => { if (m.type() === 'error') popupErrors.push('console: ' + m.text()); });
    popup.on('pageerror', (e) => popupErrors.push('pageerror: ' + e.message));
    await popup.goto(`chrome-extension://${extId}/popup.html`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1000));

    const popupState = await popup.evaluate(() => ({
      hasSwitch: !!document.querySelector('[role="switch"]'),
      checked: document.querySelector('[role="switch"]')?.getAttribute('aria-checked'),
      bodyHTML: document.body.innerHTML.slice(0, 500),
    }));
    console.log('=== POPUP STATE ===');
    console.log(JSON.stringify(popupState, null, 2));
    console.log('=== POPUP ERRORS ===');
    console.log(popupErrors.join('\n') || '(none)');

    if (popupState.hasSwitch) {
      await popup.click('[role="switch"]'); // toggle OFF
      await new Promise((r) => setTimeout(r, 1000));
      const afterOff = await page.evaluate(() => {
        const sr = document.getElementById('react-extension-toast-root')?.shadowRoot;
        return { toastPresent: !!sr?.querySelector('div[style]') };
      });
      console.log('after toggle OFF, toast on page:', JSON.stringify(afterOff));

      await popup.click('[role="switch"]'); // toggle back ON
      await page.bringToFront();
      await new Promise((r) => setTimeout(r, 1500));
      const afterOn = await page.evaluate(() => {
        const sr = document.getElementById('react-extension-toast-root')?.shadowRoot;
        const toast = sr?.querySelector('div[style]');
        return { toastPresent: !!toast, opacity: toast ? getComputedStyle(toast).opacity : null };
      });
      console.log('after toggle ON, toast on page:', JSON.stringify(afterOn));
    }
  } finally {
    await browser.close();
  }
})();
