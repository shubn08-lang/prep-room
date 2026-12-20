const { chromium } = require('playwright');

async function takeScreenshots() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Set viewport sizes
  const viewports = [
    { width: 1440, height: 900, label: '1440px' },
    { width: 390, height: 844, label: '390px' }
  ];
  
  const modes = ['light', 'dark'];
  
  for (const mode of modes) {
    await page.evaluate((mode) => {
      document.documentElement.className = mode === 'dark' ? 'dark' : '';
      document.documentElement.setAttribute('data-theme', mode);
    }, mode);
    
    // Wait for theme to apply
    await page.waitForTimeout(500);
    
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('http://localhost:3009', { waitUntil: 'networkidle' });
      
      // Take screenshot of the landing page
      await page.waitForSelector('#top', { timeout: 5000 });
      const screenshotDir = `baseline/${vp.label}/${mode}`;
      await require('fs').mkdirSync(screenshotDir, { recursive: true });
      await page.screenshot({ 
        path: `${screenshotDir}/landing.png`,
        fullPage: true 
      });
      console.log(`Saved: ${screenshotDir}/landing.png`);
    }
  }
  
  await browser.close();
}

takeScreenshots().catch(console.error);
