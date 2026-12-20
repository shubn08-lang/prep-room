const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait 3s
  await page.waitForTimeout(3000);

  // Get the AuthBox inner HTML
  const authBox = await page.$('[class*="rounded-3xl"]');
  if (authBox) {
    const html = await authBox.innerHTML();
    console.log('AuthBox innerHTML:');
    console.log(html);
  } else {
    console.log('No rounded-3xl element found');
  }

  // Also check the full body HTML for any input elements
  const bodyHtml = await page.innerHTML('body');
  const inputMatches = bodyHtml.match(/<input[^>]*>/gi);
  console.log('\nAll input tags in body:', inputMatches ? inputMatches.length : 0);
  if (inputMatches) {
    inputMatches.forEach((m, i) => {
      console.log(`  ${i}: ${m.substring(0, 100)}`);
    });
  }

  await browser.close();
})();