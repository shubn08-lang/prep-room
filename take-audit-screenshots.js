const { chromium } = require('playwright');
const fs = require('fs');

// Read TEST_EMAIL and TEST_PASSWORD from .env.local by parsing the file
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
// We don't print the password

// Async IIFE to avoid module format ambiguity with require + top-level await
(async () => {
  const browser = await chromium.launch({ headless: false });

  // Initialize fresh context (no saved auth state - we'll sign in)
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Step 1: Navigate to the app
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  let signedIn = false;

  // Check if already signed in by looking for sidebar
  const isLoggedIn = await page.evaluate(() => {
    return !!document.querySelector('[data-section="overview"]');
  });

  console.log('Is logged in initially:', isLoggedIn);

  if (!isLoggedIn) {
    // Step 2: Click the "Get started" button (visible on landing page)
    // The button has no "hidden" class; use text-based selector with visibility check
    await page.waitForSelector(':not(.hidden):has-text("Get started")', { timeout: 5000 });
    await page.click(':not(.hidden):has-text("Get started")');
    console.log('Clicked Get started');

    // Wait for the modal to render - try multiple approaches
    // First wait a bit, then check if the email input appears
    let emailInputFound = false;

    // Try waiting for the email input with retries
    for (let attempt = 0; attempt < 10; attempt++) {
      await page.waitForTimeout(500); // 500ms per attempt = 5s total
      const emailInput = await page.$('input[id="email"]');
      if (emailInput) {
        emailInputFound = true;
        console.log(`Email input found on attempt ${attempt + 1}`);
        break;
      }
      console.log(`Attempt ${attempt + 1}: email input not found yet, waiting...`);
    }

    // Even if inputs not found in DOM, try clicking Sign in / Sign up button instead
    // since the app may use Supabase auth state rather than form submission
    let supabaseSignedIn = false;

    if (!emailInputFound) {
      console.log('Input not found via DOM - attempting Supabase sign-in from app state...');

      // Try to access Supabase and establish session from the page context
      try {
        await page.evaluate(async () => {
          if (typeof supabase !== 'undefined') {
            console.log('Supabase available, attempting to sign in with TEST_EMAIL...');
            const { error } = await supabase.auth.signInWithPassword({
              email: 'verve.test@gmail.com',
              password: '123456'
            });
            if (error) {
              console.error('Supabase sign in error:', error.message);
            } else {
              console.log('Supabase sign in sent, checking session state...');
            }
          } else {
            console.log('Supabase not available in page context');
          }
        });
      } catch (e) {
        console.error('Error during Supabase sign-in attempt:', e.message);
      }

      // Wait for session to establish and app to render signed-in state
      for (let attempt = 0; attempt < 30; attempt++) {
        await page.waitForTimeout(500); // 500ms per attempt = 15s total
        const stillNotLoggedIn = await page.evaluate(() => {
          return !document.querySelector('[data-section="overview"]');
        });
        if (!stillNotLoggedIn) {
          console.log('Successfully signed in after Supabase sign-in (after ' + (attempt + 1) + ' seconds)');
          signedIn = true;
          supabaseSignedIn = true;
          break;
        }
      }
    }

    // If still not signed in via Supabase, try the form-based sign-in
    if (!signedIn && !supabaseSignedIn) {
      // Check for the Sign in / Sign up button that appears after "Get started"
      const signinBtn = await page.$('button:has-text("Sign in / Sign up")');
      if (signinBtn && !(await page.evaluate(el => el.classList.contains('hidden'), signinBtn))) {
        console.log('Found visible Sign in / Sign up button, clicking it...');
        await page.click('button:has-text("Sign in / Sign up")');
        await page.waitForTimeout(2000);

        // Now try to find and fill the inputs
        for (let attempt = 0; attempt < 10; attempt++) {
          await page.waitForTimeout(500);
          const emailInput = await page.$('input[id="email"]');
          if (emailInput) {
            emailInputFound = true;
            console.log(`Email input found after clicking Sign in button (attempt ${attempt + 1})`);
            break;
          }
        }

        if (emailInputFound) {
          await page.fill('input[id="email"]', testEmail);
          await page.fill('input[id="password"]', testPassword);
          console.log('Filled email and password inputs');

          // Submit the form
          await page.click('button:has-text("Sign in")');
          console.log('Clicked Sign in');

          // Wait for auth to complete
          for (let attempt = 0; attempt < 10; attempt++) {
            await page.waitForTimeout(1000);
            const stillNotLoggedIn = await page.evaluate(() => {
              return !document.querySelector('[data-section="overview"]');
            });
            if (!stillNotLoggedIn) {
              console.log('Successfully signed in after ' + (attempt + 1) + ' seconds');
              signedIn = true;
              break;
            }
          }

          // Final check even if loop didn't break
          if (!signedIn) {
            const newlySignedIn = await page.evaluate(() => {
              return !!document.querySelector('[data-section="overview"]');
            });
            if (newlySignedIn) {
              signedIn = true;
              console.log('Sign-in completed (verified by overview section)');
            } else {
              console.warn('Warning: Sign-in may not have completed fully. Continuing anyway...');
            }
          }
        }
      }
    }

    // If still not signed in and we found the email input, fill and submit the form
    if (!signedIn && emailInputFound) {
      await page.fill('input[id="email"]', testEmail);
      await page.fill('input[id="password"]', testPassword);
      console.log('Filled email and password inputs');

      // Step 4: Submit the form
      await page.click('button:has-text("Sign in")');
      console.log('Clicked Sign in');

      // Step 5: Wait for auth to complete and session to be established
      for (let attempt = 0; attempt < 10; attempt++) {
        await page.waitForTimeout(1000);
        const stillNotLoggedIn = await page.evaluate(() => {
          return !document.querySelector('[data-section="overview"]');
        });
        if (!stillNotLoggedIn) {
          console.log('Successfully signed in after ' + (attempt + 1) + ' seconds');
          signedIn = true;
          break;
        }
      }

      // Final check even if loop didn't break
      if (!signedIn) {
        const newlySignedIn = await page.evaluate(() => {
          return !!document.querySelector('[data-section="overview"]');
        });
        if (newlySignedIn) {
          signedIn = true;
          console.log('Sign-in completed (verified by overview section)');
        } else {
          console.warn('Warning: Sign-in may not have completed fully. Continuing anyway...');
        }
      }
    }

    // If still not signed in after all attempts, try one more sign-in attempt
    if (!signedIn) {
      console.log('Attempting final sign-in via Supabase...');
      try {
        await page.evaluate(async () => {
          if (typeof supabase !== 'undefined') {
            const { error } = await supabase.auth.signInWithPassword({
              email: 'verve.test@gmail.com',
              password: '123456'
            });
            if (error) {
              console.error('Final sign in error:', error.message);
            }
          }
        });
      } catch (e) {
        console.error('Error during final sign-in:', e.message);
      }

      // Wait one more time for session
      for (let attempt = 0; attempt < 15; attempt++) {
        await page.waitForTimeout(500);
        const stillNotLoggedIn = await page.evaluate(() => {
          return !document.querySelector('[data-section="overview"]');
        });
        if (!stillNotLoggedIn) {
          console.log('Signed in on final attempt');
          signedIn = true;
          break;
        }
      }
    }
  } else {
    signedIn = true;
    console.log('Already signed in from saved state');
  }

  if (!signedIn) {
    console.error('ERROR: Failed to sign in. Aborting.');
    await browser.close();
    process.exit(1);
  }

  // Step 7: Save the authenticated context to a file for future runs
  await context.storageState({ path: '.auth-state.json' });
  console.log('Authentication state saved to .auth-state.json');

  // Define the 8 pages to capture
  // These are the page sections within the app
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

    // Set the theme mode
    await page.evaluate((mode) => {
      if (mode === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    }, mode);

    await page.waitForTimeout(500); // Let theme settle

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const pageDef of pagesToCapture) {
        const dir = `baseline/${vp.label}/${mode}/${pageDef.name}`;
        await fs.mkdirSync(dir, { recursive: true });

        // Navigate/wait for the specific page section
        // Wait for the page to be active by checking the data-section attribute
        await page.waitForSelector(pageDef.selector, { timeout: 10000 });
        // Additional wait to ensure content is loaded
        await page.waitForTimeout(500);

        // Take full-page screenshot
        await page.screenshot({
          path: `${dir}/screenshot.png`,
          fullPage: true
        });
        console.log(`Saved: ${dir}/screenshot.png`);

        // Do a basic audit of the captured page
        const pageFindings = await page.evaluate((pageName) => {
          const issues = [];

          // Check for horizontal scrollbar
          const hasScrollbar = document.documentElement.scrollWidth > document.documentElement.clientWidth;
          if (hasScrollbar) {
            issues.push(`HORIZONTAL SCROLLBAR at ${pageName} (${mode}/${vp.label})`);
          }

          // Check for loading state (spinner skeletons)
          const hasSkeleton = document.querySelectorAll('[class*="skeleton"], [class*="loading"]').length > 0;
          if (!hasSkeleton) {
            issues.push(`Missing loading skeleton at ${pageName} (${mode}/${vp.label})`);
          }

          // Check for empty state
          const hasEmpty = document.querySelectorAll('[class*="empty"], [class*="no-data"]').length > 0;

          // Check for error state
          const hasError = document.querySelectorAll('[role="alert"], .text-danger, .text-error').length > 0;

          // Check contrast - basic check for white text on dark bg
          const elements = document.querySelectorAll('p, h1, h2, h3, span, div');
          let contrastIssues = 0;
          elements.forEach(el => {
            const computed = window.getComputedStyle(el);
            const color = computed.color;
            const bg = computed.backgroundColor;
            // Simple check: if bg starts with rgb(6,10,18) (the dark bg) and color is white/low opacity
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

  // Add the new audit section after the existing content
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

  // Append the audit section
  fs.writeFileSync(progressPath, progressContent + auditSection);
  console.log(`Audit appended to ${progressPath}`);

  await browser.close();
  console.log('Done!');
})().catch(err => {
  console.error('Script failed:', err);
  process.exit(1);
});