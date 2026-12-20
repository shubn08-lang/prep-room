const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait for modal to render
  await page.waitForTimeout(3000);

  // Check buttons after click
  const buttonsAfter = await page.$$('button');
  console.log('Total buttons after click:', buttonsAfter.length);
  for (let i = 0; i < buttonsAfter.length; i++) {
    const text = await buttonsAfter[i].innerText();
    const visible = await buttonsAfter[i].isVisible();
    console.log(`  Button ${i}: visible=${visible}, text="${text.substring(0, 60)}"`);
  }

  // Check inputs after click
  const inputsAfter = await page.$$('input');
  console.log('\nTotal inputs after click:', inputsAfter.length);
  for (let i = 0; i < inputsAfter.length; i++) {
    const id = await inputsAfter[i].getAttribute('id');
    const type = await inputsAfter[i].getAttribute('type');
    const visible = inputsAfter[i].isVisible();
    console.log(`  Input ${i}: id="${id}", type="${type}", visible=${visible}`);
  }

  // Check for any form
  const forms = await page.$$('form');
  console.log('\nForms count:', forms.length);

  // Check for data-section
  const overviewSection = await page.$('[data-section="overview"]');
  console.log('Overview section after click:', !!overviewSection);

  await browser.close();
})();