const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait longer for modal to fully render
  console.log('Waiting 5s for modal...');
  await page.waitForTimeout(5000);

  // Try to find inputs
  const inputs = await page.$$('input');
  console.log('Total inputs after 5s:', inputs.length);
  for (let i = 0; i < inputs.length; i++) {
    const id = await inputs[i].getAttribute('id');
    const type = await inputs[i].getAttribute('type');
    const visible = await inputs[i].isVisible();
    console.log(`Input ${i}: id="${id}", type="${type}", visible=${visible}`);
  }

  // Try specific selectors
  const emailInput = await page.$('input[id="email"]');
  console.log('\ninput[id="email"] found after 5s:', !!emailInput);

  const pwInput = await page.$('input[id="password"]');
  console.log('input[id="password"] found after 5s:', !!pwInput);

  // Also try type selectors
  const emailTypeInputs = await page.$$('input[type="email"]');
  console.log('\ninputs with type="email" after 5s:', emailTypeInputs.length);
  for (let i = 0; i < emailTypeInputs.length; i++) {
    const id = await emailTypeInputs[i].getAttribute('id');
    const visible = await emailTypeInputs[i].isVisible();
    console.log(`  type="email" ${i}: id="${id}", visible=${visible}`);
  }

  const pwTypeInputs = await page.$$('input[type="password"]');
  console.log('\ninputs with type="password" after 5s:', pwTypeInputs.length);
  for (let i = 0; i < pwTypeInputs.length; i++) {
    const id = await pwTypeInputs[i].getAttribute('id');
    const visible = await pwTypeInputs[i].isVisible();
    console.log(`  type="password" ${i}: id="${id}", visible=${visible}`);
  }

  // Check for any div with rounded-3xl
  const authBoxes = await page.$$('[class*="rounded-3xl"]');
  console.log('\nAuth boxes (rounded-3xl) count:', authBoxes.length);
  for (let i = 0; i < authBoxes.length; i++) {
    const visible = await authBoxes[i].isVisible();
    const text = await authBoxes[i].innerText();
    console.log(`  AuthBox ${i}: visible=${visible}, text starts with:`, text.substring(0, 80));
  }

  await browser.close();
})();