const { chromium } = require('playwright');
const fs = require('fs');

// Read TEST_EMAIL and TEST_PASSWORD from .env.local
const envPath = '.env.local';
let testEmail = '';
let testPassword = '';

try {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const envLines = envContent.split('\n');
  for (const line of envLines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('TEST_EMAIL=')) {
      testEmail = trimmed.substring('TEST_EMAIL='.length);
    } else if (trimmed.startsWith('TEST_PASSWORD=')) {
      testPassword = trimmed.substring('TEST_PASSWORD='.length);
    }
  }
} catch (e) {
  console.error('ERROR: Could not read .env.local file');
  process.exit(1);
}

if (!testEmail || !testPassword) {
  console.error('ERROR: TEST_EMAIL and TEST_PASSWORD not found in .env.local');
  process.exit(1);
}

console.log(`Using test email: ${testEmail}`);

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Step 1: Navigate to the app
  await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });
  console.log('Navigated to app');

  // Check if already signed in
  const isLoggedIn = await page.evaluate(() => {
    return !!document.querySelector('[data-section="overview"]');
  });
  console.log('Already logged in:', isLoggedIn);

  if (!isLoggedIn) {
    // Step 2: Click "Get started"
    await page.click(':not(.hidden):has-text("Get started")');
    console.log('Clicked Get started');

    // Wait for modal
    await page.waitForTimeout(1000);

    // Try sign up first, then sign in
    try {
      // Try sign up via Supabase
      await page.evaluate(async () => {
        if (typeof supabase !== 'undefined') {
          console.log('Attempting sign up...');
          const { error } = await supabase.auth.signUp({
            email: 'verve.test@gmail.com',
            password: '123456'
          });
          if (error) {
            console.error('Sign up error:', error.message);
            // Try sign in anyway - account might already exist
            await page.evaluate(async () => {
              if (typeof supabase !== 'undefined') {
                const { error: signInError } = await supabase.auth.signInWithPassword({
                  email: 'verve.test@gmail.com',
                  password: '123456'
                });
                if (signInError) {
                  console.error('Sign in error:', signInError.message);
                } else {
                  console.log('Sign in successful');
                }
              }
            });
          } else {
            console.log('Sign up successful - now signing in');
            // After sign up, sign in
            await page.evaluate(async () => {
              if (typeof supabase !== 'undefined') {
                const { error: signInError } = await supabase.auth.signInWithPassword({
                  email: 'verve.test@gmail.com',
                  password: '123456'
                });
                if (signInError) {
                  console.error('Sign in error after sign up:', signInError.message);
                } else {
                  console.log('Sign in after sign up successful');
                }
              }
            });
          }
        }
      });
    } catch (e) {
      console.error('Error during sign up attempt:', e.message);
    }

    // Wait for session to establish
    console.log('Waiting for session to establish...');
    for (let attempt = 0; attempt < 60; attempt++) {
      await page.waitForTimeout(500);
      const stillNotLoggedIn = await page.evaluate(() => {
        return !document.querySelector('[data-section="overview"]');
      });
      if (!stillNotLoggedIn) {
        console.log('Successfully signed in after ' + (attempt + 1) + ' seconds');
        break;
      }
      if (attempt % 10 === 0) console.log(`Still waiting... attempt ${attempt + 1} (${(attempt * 0.5 + 0.5).toFixed(1)}s)`);
    }
  }

  // Check if signed in now
  const isLoggedIn2 = await page.evaluate(() => {
    return !!document.querySelector('[data-section="overview"]');
  });
  console.log('Logged in after sign-in attempt:', isLoggedIn2);

  if (isLoggedIn2) {
    // Save authenticated session
    await context.storageState({ path: '.auth-state.json' });
    console.log('Authentication state saved to .auth-state.json');

    // Define the 8 pages to capture
    const pagesToCapture = [
      { name: 'Overview', selector: '[data-section="overview"]' },
      { name: 'Interview', selector: '[data-section="interview"]' },
      { name: 'Team', selector: '[data-section="team"]' },
      { name: 'Progress', selector: '[data-section="progress"]' },
      { name: 'History', selector: '[data-section="history"]' },
      { name: 'Resume', selector: '[data-section="resume"]' },
      { name: 'Vision', selector: '[data-section="vision"]' },
      { name: 'Cover Letter', selector: '[data-section="cover-letter"]' }
    ];

    const viewports = [
      { width: 1440, height: 900, label: '1440px' },
      { width: 390, height: 844, label: '390px' }
    ];

    const modes = ['light', 'dark'];

    // Track findings for PROGRESS.md audit
    const findings = {};

    for (const mode of modes) {
      findings[mode] = {};

      await page.evaluate((mode) => {
        if (mode === 'dark') {
          document.documentElement.classList.add('dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          document.documentElement.setAttribute('data-theme', 'light');
        }
      }, mode);
      await page.waitForTimeout(500);

      for (const vp of viewports) {
        await page.setViewportSize({ width: vp.width, height: vp.height });

        for (const pageDef of pagesToCapture) {
          const dir = `baseline/${vp.label}/${mode}/${pageDef.name}`;
          await fs.mkdirSync(dir, { recursive: true });

          await page.waitForSelector(pageDef.selector, { timeout: 10000 });
          await page.waitForTimeout(500);

          await page.screenshot({
            path: `${dir}/screenshot.png`,
            fullPage: true
          });
          console.log(`Saved: ${dir}/screenshot.png`);

          // Audit the page
          const pageFindings = await page.evaluate((pageName) => {
            const issues = [];

            const hasScrollbar = document.documentElement.scrollWidth > document.documentElement.clientWidth;
            if (hasScrollbar) {
              issues.push(`HORIZONTAL SCROLLBAR at ${pageName} (${mode}/${vp.label})`);
            }

            const hasSkeleton = document.querySelectorAll('[class*="skeleton"], [class*="loading"]').length > 0;
            if (!hasSkeleton) {
              issues.push(`Missing loading skeleton at ${pageName} (${mode}/${vp.label})`);
            }

            const hasEmpty = document.querySelectorAll('[class*="empty"], [class*="no-data"]').length > 0;

            const hasError = document.querySelectorAll('[role="alert"], .text-danger, .text-error').length > 0;

            const elements = document.querySelectorAll('p, h1, h2, h3, span, div');
            let contrastIssues = 0;
            elements.forEach(el => {
              const computed = window.getComputedStyle(el);
              const color = computed.color;
              const bg = computed.backgroundColor;
              if (bg && bg.includes('6,10,18') && color && color.includes('white')) {
                const opacity = parseFloat(color.match(/[\d.]+/)[0]);
                if (opacity < 0.5) {
                  contrastIssues++;
                }
              }
            });
            if (contrastIssues > 0) {
              issues.push(`Low contrast text at ${pageName} (${mode}/${vp.label}) - ${contrastIssues} elements`);
            }

            return issues;
          }, pageDef.name);

          findings[mode][pageDef.name] = {
            ...(findings[mode][pageDef.name] || {}),
            [vp.label]: pageFindings
          };
        }
      }
    }

    // Write audit summary to PROGRESS.md
    const progressPath = './PROGRESS.md';
    let progressContent = fs.readFileSync(progressPath, 'utf-8');
    const auditSection = `\n## Captured Pages Audit - ${new Date().toLocaleDateString()}\n\n` +
      `Credentials used: ${testEmail} (password not stored)\n\n` +
      Object.entries(findings).reduce((acc, [mode, pages]) => {
        acc += `\n### ${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode\n`;
        for (const [vp, pageResults] of Object.entries(pages)) {
          acc += `\n#### ${vp}\n`;
          for (const [pageName, issues] of Object.entries(pageResults)) {
            acc += `\n${pageName}:\n`;
            if (issues.length === 0) {
              acc += '- No issues found\n';
            } else {
              issues.forEach(issue => {
                acc += `- ${issue}\n`;
              });
            }
          }
        }
        return acc;
      }, '');

    fs.writeFileSync(progressPath, progressContent + auditSection);
    console.log(`Audit appended to ${progressPath}`);

    await browser.close();
    console.log('Done!');
  } else {
    console.error('Failed to sign in. Aborting.');
    await browser.close();
    process.exit(1);
  }
})().catch(err => {
  console.error('Script failed:', err);
  process.exit(1);
});