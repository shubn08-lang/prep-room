const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Before clicking - check for elements
  console.log('--- Before clicking Get started ---');

  // Check for any button with "Get started"
  const getStartedBtn = await page.$(':not(.hidden):has-text("Get started")');
  console.log('Get started button found:', !!getStartedBtn);

  // Check for any button with "Sign in"
  const signInBtn = await page.$('button:has-text("Sign in")');
  console.log('Sign in button found:', !!signInBtn);

  // Check for sidebar elements
  const overviewSection = await page.$('[data-section="overview"]');
  console.log('Overview section found:', !!overviewSection);

  // Check body structure
  const bodyClasses = await page.evaluate(() => document.body.className);
  console.log('Body classes:', bodyClasses);

  // Check for auth modal / form elements in initial render
  const allElements = await page.$$('*');
  console.log('Total elements on page:', allElements.length);

  // Look for form or input related classes
  const inputs = await page.$$('input');
  console.log('Total inputs before click:', inputs.length);

  // Check for button elements
  const buttons = await page.$$('button');
  console.log('Total buttons before click:', buttons.length);
  for (let i = 0; i < buttons.length; i++) {
    const text = await buttons[i].innerText();
    console.log(`  Button ${i}: "${text.substring(0, 50)}"`);
  }

  await browser.close();
})();