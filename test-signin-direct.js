const { chromium } = require('playwright');
const fs = require('fs');

// Read credentials from .env.local
const envContent = fs.readFileSync('.env.local', 'utf-8');
let testEmail = '';
let testPassword = '';

for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (trimmed.startsWith('TEST_EMAIL=')) {
    testEmail = trimmed.substring('TEST_EMAIL='.length);
  } else if (trimmed.startsWith('TEST_PASSWORD=')) {
    testPassword = trimmed.substring('TEST_PASSWORD='.length);
  }
}

console.log('Email:', testEmail);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Navigate and wait for session state
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });

  // Check initial state
  const ready = await page.evaluate(() => {
    // Check if ready state exists in the page
    return window.__READY__ || document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('Initial ready state:', ready);

  // Check for session
  const hasSession = await page.evaluate(() => {
    // Look for session indicators
    return document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('Initial has overview section:', hasSession);

  // Try clicking Get started
  await page.click(':not(.hidden):has-text("Get started")');
  console.log('Clicked Get started');

  // Wait for potential auth modal
  await page.waitForTimeout(3000);

  // Check again
  const ready2 = await page.evaluate(() => {
    return window.__READY__ || document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('After click ready state:', ready2);

  const hasSection2 = await page.evaluate(() => {
    return document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('After click has overview section:', hasSection2);

  // Check if supabase is available first
  await page.evaluate(() => {
    console.log('window.supabase:', window.supabase ? 'available' : 'NOT available');
    console.log('window.__READY__:', window.__READY__);
  });

  // Try to use Supabase auth directly via eval
  await page.evaluate(async (params) => {
    const { email, password } = params;
    if (window.supabase) {
      console.log('Supabase client available, signing in...');
      const { data, error } = await window.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });
      if (error) {
        console.error('Sign in error:', error.message);
      } else {
        console.log('Sign in successful, session:', data.session ? 'yes' : 'no');
        // Trigger a check for the overview section
        const section = document.querySelector('[data-section="overview"]');
        console.log('Overview section after sign in:', section ? 'found' : 'not found');
      }
    } else {
      console.log('No window.supabase available');
    }
  }, { email: testEmail, password: testPassword });

  // Wait a bit for state to update
  await page.waitForTimeout(5000);

  // Check final state
  const ready3 = await page.evaluate(() => {
    return window.__READY__ || document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('Final ready state:', ready3);

  const hasSection3 = await page.evaluate(() => {
    return document.querySelector('[data-section="overview"]') !== null;
  });
  console.log('Final has overview section:', hasSection3);

  // List all data-section attributes
  const sections = await page.$$eval('[data-section]', elements =>
    elements.map(el => el.getAttribute('data-section'))
  );
  console.log('All data-section values:', sections);

  await browser.close();
})();