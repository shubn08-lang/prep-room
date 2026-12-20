const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait a bit
  await page.waitForTimeout(2000);

  // Try to find inputs
  const inputs = await page.$$('input');
  console.log('Total inputs:', inputs.length);
  for (let i = 0; i < inputs.length; i++) {
    const id = await inputs[i].getAttribute('id');
    const type = await inputs[i].getAttribute('type');
    const visible = await inputs[i].isVisible();
    console.log(`Input ${i}: id="${id}", type="${type}", visible=${visible}`);
  }

  // Try specific selectors
  const emailInput = await page.$('input[id="email"]');
  console.log('\ninput[id="email"] found:', !!emailInput);

  const pwInput = await page.$('input[id="password"]');
  console.log('input[id="password"] found:', !!pwInput);

  // Also try type selectors
  const emailTypeInputs = await page.$$('input[type="email"]');
  console.log('\ninputs with type="email":', emailTypeInputs.length);
  for (let i = 0; i < emailTypeInputs.length; i++) {
    const id = await emailTypeInputs[i].getAttribute('id');
    const visible = await emailTypeInputs[i].isVisible();
    console.log(`  type="email" ${i}: id="${id}", visible=${visible}`);
  }

  const pwTypeInputs = await page.$$('input[type="password"]');
  console.log('\ninputs with type="password":', pwTypeInputs.length);
  for (let i = 0; i < pwTypeInputs.length; i++) {
    const id = await pwTypeInputs[i].getAttribute('id');
    const visible = await pwTypeInputs[i].isVisible();
    console.log(`  type="password" ${i}: id="${id}", visible=${visible}`);
  }

  await browser.close();
})();