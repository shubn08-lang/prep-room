const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait for modal to render - try waiting for specific text
  try {
    await page.waitForSelector(':not(.hidden):has-text("Welcome back")', { timeout: 5000 });
    console.log('Welcome back text appeared');
  } catch(e) {
    console.log('Welcome back text not found after 5s');
  }

  // Try waiting for the sign in button text
  try {
    await page.waitForSelector('button:has-text("Sign in")', { timeout: 5000 });
    console.log('Sign in button appeared');
  } catch(e) {
    console.log('Sign in button not found after 5s');
  }

  // Wait a bit more
  await page.waitForTimeout(3000);

  // Check what's in the AuthBox now
  const authBox = await page.$('[class*="rounded-3xl"]');
  if (authBox) {
    const html = await authBox.innerHTML();
    console.log('\nAuthBox innerHTML:');
    console.log(html);

    // Check for inputs inside
    const innerInputs = await authBox.$$('input');
    console.log('\nInputs inside AuthBox:', innerInputs.length);
    for (let i = 0; i < innerInputs.length; i++) {
      const id = await innerInputs[i].getAttribute('id');
      const type = await innerInputs[i].getAttribute('type');
      console.log(`  Input ${i}: id="${id}", type="${type}"`);
    }
  }

  // Check all buttons again
  const buttons = await page.$$('button');
  console.log('\nAll buttons:');
  for (let i = 0; i < buttons.length; i++) {
    const text = await buttons[i].innerText();
    const visible = await buttons[i].isVisible();
    console.log(`  Button ${i}: visible=${visible}, text="${text.substring(0, 60)}"`);
  }

  await browser.close();
})();