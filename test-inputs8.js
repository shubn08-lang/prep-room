const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });  // headless: false to see what happens
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait progressively longer
  for (let waitSecs = 1; waitSecs <= 10; waitSecs++) {
    console.log(`\nWaiting ${waitSecs}s...`);
    await page.waitForTimeout(waitSecs * 1000);

    // Check inputs
    const inputs = await page.$$('input');
    console.log(`Total inputs: ${inputs.length}`);

    // Check auth box
    const authBox = await page.$('[class*="rounded-3xl"]');
    if (authBox) {
      const innerInputs = await authBox.$$('input');
      console.log(`Inputs inside AuthBox: ${innerInputs.length}`);
      for (let i = 0; i < innerInputs.length; i++) {
        const id = await innerInputs[i].getAttribute('id');
        console.log(`  Input ${i}: id="${id}"`);
      }
    }

    // Check for data-section
    const overviewSection = await page.$('[data-section="overview"]');
    console.log(`Overview section: ${!!overviewSection}`);
  }

  await browser.close();
})();