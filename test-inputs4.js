const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Before clicking - check for inputs
  console.log('--- Before clicking Get started ---');
  const inputsBefore = await page.$$('input');
  console.log('Total inputs before click:', inputsBefore.length);
  for (let i = 0; i < inputsBefore.length; i++) {
    const id = await inputsBefore[i].getAttribute('id');
    const type = await inputsBefore[i].getAttribute('type');
    console.log(`  Input ${i}: id="${id}", type="${type}"`);
  }

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait a bit
  await page.waitForTimeout(2000);

  // Check inputs after
  const inputsAfter = await page.$$('input');
  console.log('Total inputs after click:', inputsAfter.length);
  for (let i = 0; i < inputsAfter.length; i++) {
    const id = await inputsAfter[i].getAttribute('id');
    const type = await inputsAfter[i].getAttribute('type');
    console.log(`  Input ${i}: id="${id}", type="${type}"`);
  }

  // Check if there's a form or modal with different class
  const forms = await page.$$('form');
  console.log('\nForms count:', forms.length);
  for (let i = 0; i < forms.length; i++) {
    const inner = await forms[i].innerHTML();
    console.log(`Form ${i}:`, inner.substring(0, 200));
  }

  // Check for any div with input-like content
  const divs = await page.$$('div');
  console.log('\nDivs count:', divs.length);
  for (let i = 0; i < Math.min(divs.length, 20); i++) {
    const className = await divs[i].getAttribute('class');
    const inner = await divs[i].innerHTML().substring(0, 100);
    console.log(`  Div ${i}: class="${className ? className.substring(0, 30) : 'none'}`, inner);
  }

  await browser.close();
})();