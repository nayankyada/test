const puppeteer = require('puppeteer');

const DIST = '/Users/nayankyada/Nayan/test/dist';

const pageState = (page) =>
  page.evaluate(() => {
    const sr = document.getElementById('react-extension-toast-root')?.shadowRoot;
    if (!sr) return { shadow: false };
    const toast = sr.querySelector('.bottom-6');
    const interstitial = sr.querySelector('.inset-0');
    return {
      shadow: true,
      toast: toast ? getComputedStyle(toast).opacity : null,
      interstitial: interstitial ? getComputedStyle(interstitial).opacity : null,
      skipLabel: interstitial?.querySelector('button')?.textContent ?? null,
      scrollLocked: document.body.style.overflow === 'hidden',
    };
  });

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
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

    await page.goto('https://example.com', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('initial:', JSON.stringify(await pageState(page)));

    // wait out skip countdown, then click Skip
    await new Promise((r) => setTimeout(r, 3000));
    console.log('after countdown:', JSON.stringify(await pageState(page)));
    await page.evaluate(() => {
      const sr = document.getElementById('react-extension-toast-root').shadowRoot;
      sr.querySelector('.inset-0 button').click();
    });
    await new Promise((r) => setTimeout(r, 500));
    console.log('after skip click:', JSON.stringify(await pageState(page)));

    const swTarget = await browser.waitForTarget(
      (t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'),
      { timeout: 5000 }
    );
    const extId = new URL(swTarget.url()).host;

    const popup = await browser.newPage();
    const popupErrors = [];
    popup.on('pageerror', (e) => popupErrors.push('pageerror: ' + e.message));
    await popup.goto(`chrome-extension://${extId}/popup.html`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 800));

    const switches = await popup.$$('[role="switch"]');
    console.log('popup switches:', switches.length, '| popup errors:', popupErrors.join('; ') || '(none)');

    // toggle interstitial (2nd switch) off, reload the test page: no interstitial expected
    await switches[1].click();
    await new Promise((r) => setTimeout(r, 500));
    await page.bringToFront();
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));
    console.log('interstitial OFF, after reload:', JSON.stringify(await pageState(page)));

    // toggle toast (1st switch) off too: nothing should render
    await popup.bringToFront();
    const switches2 = await popup.$$('[role="switch"]');
    await switches2[0].click();
    await new Promise((r) => setTimeout(r, 500));
    await page.bringToFront();
    await new Promise((r) => setTimeout(r, 500));
    console.log('both OFF (live):', JSON.stringify(await pageState(page)));

    console.log('page errors:', errors.join('\n') || '(none)');
  } finally {
    await browser.close();
  }
})();
