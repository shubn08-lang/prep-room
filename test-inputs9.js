const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Click Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait for the auth modal to appear - try waiting for the form
  console.log('Waiting for auth form to appear...');

  // Try waiting for the email input with longer retries
  let emailInputFound = false;
  for (let attempt = 0; attempt < 15; attempt++) {
    await page.waitForTimeout(500); // 500ms each = 7.5s total
    const emailInput = await page.$('input[id="email"]');
    if (emailInput) {
      emailInputFound = true;
      console.log(`Email input found on attempt ${attempt + 1}`);
      break;
    }
    if (attempt % 3 === 0) console.log(`Attempt ${attempt + 1}: email input not found yet...`);
  }

  if (!emailInputFound) {
    console.log('Email input NOT found after 15 attempts (7.5s)');

    // Try waiting for the AuthBox container instead
    try {
      await page.waitForSelector('[class*="rounded-3xl"]', { timeout: 10000 });
      console.log('AuthBox container appeared');

      // Check inputs inside AuthBox
      const authBox = await page.$('[class*="rounded-3xl"]');
      if (authBox) {
        const innerInputs = await authBox.$$('input');
        console.log('Inputs inside AuthBox:', innerInputs.length);
        for (let i = 0; i < innerInputs.length; i++) {
          const id = await innerInputs[i].getAttribute('id');
          const type = await innerInputs[i].getAttribute('type');
          console.log(`  Input ${i}: id="${id}", type="${type}"`);
        }
      }
    } catch(e) {
      console.log('AuthBox container also not found:', e.message);
    }
  } else {
    console.log('Email input found! Proceeding to fill credentials...');
    await page.fill('input[id="email"]', 'test@example.com');
    await page.fill('input[id="password"]', 'testpassword');
    console.log('Filled credentials');

    // Click sign in
    await page.click('button:has-text("Sign in")');
    console.log('Clicked Sign in');

    // Wait for session
    for (let attempt = 0; attempt < 10; attempt++) {
      await page.waitForTimeout(1000);
      const stillNotLoggedIn = await page.evaluate(() => {
        return !document.querySelector('[data-section="overview"]');
      });
      if (!stillNotLoggedIn) {
        console.log('Successfully signed in after ' + (attempt + 1) + ' seconds');
        break;
      }
    }
  }

  // Final check
  const overviewSection = await page.$('[data-section="overview"]');
  console.log('Overview section after sign-in attempt:', !!overviewSection);

  await browser.close();
})();