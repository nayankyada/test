const puppeteer = require('puppeteer');

const DIST = '/Users/nayankyada/Nayan/test/dist';

const state = (page) =>
  page.evaluate(() => {
    const sr = document.getElementById('react-extension-toast-root')?.shadowRoot;
    if (!sr) return { mounted: false };
    return {
      mounted: true,
      toast: !!sr.querySelector('.bottom-6'),
      interstitial: !!sr.querySelector('.inset-0.z-\\[2147483647\\]'),
      overlay: !!sr.querySelector('.z-\\[2147483646\\]'),
    };
  });

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`, '--no-first-run'],
  });

  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('https://example.com', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2500));
    console.log('fresh profile, normal site:', JSON.stringify(await state(page)));

    const sw = await browser.waitForTarget(
      (t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'),
      { timeout: 5000 }
    );
    const extId = new URL(sw.url()).host;

    const popup = await browser.newPage();
    await popup.goto(`chrome-extension://${extId}/popup.html`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 800));
    console.log(
      'popup switches:',
      await popup.$$eval('[role="switch"]', (els) => els.map((e) => e.getAttribute('aria-checked')))
    );

    // turn everything on
    const switches = await popup.$$('[role="switch"]');
    for (const s of switches) {
      await s.click();
      await new Promise((r) => setTimeout(r, 200));
    }
    await page.bringToFront();
    await new Promise((r) => setTimeout(r, 1200));
    console.log('all ON (live on normal site):', JSON.stringify(await state(page)));

    // the destination site must never get the content script
    const target = await browser.newPage();
    await target
      .goto('https://6868.play.online.qwiqgames.com/', { waitUntil: 'domcontentloaded', timeout: 30000 })
      .catch((e) => console.log('  (navigation note:', e.message.slice(0, 60), ')'));
    await new Promise((r) => setTimeout(r, 2500));
    console.log('on qwiqgames.com:', JSON.stringify(await state(target)), '| url:', target.url());

    console.log('page errors:', errors.join('; ') || '(none)');
  } finally {
    await browser.close();
  }
})();
