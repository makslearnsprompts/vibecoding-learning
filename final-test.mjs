import { chromium } from 'playwright';

(async () => {
  console.log('Opening browser...');
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--disable-blink-features=AutomationControlled']
  });
  
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();
  
  const logs = [];
  const errors = [];
  
  page.on('console', msg => {
    const text = msg.text();
    logs.push(`[${msg.type()}] ${text}`);
    console.log(`Console [${msg.type()}]:`, text);
  });
  
  page.on('pageerror', error => {
    errors.push(error.toString());
    console.error('Page Error:', error);
  });
  
  console.log('Navigating to http://localhost:5173/...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  
  console.log('Waiting 5 seconds for 3D scene to load...');
  await page.waitForTimeout(5000);
  
  console.log('Taking screenshot...');
  await page.screenshot({ path: 'final-test.png', fullPage: false });
  
  // Check what's actually on the page
  const pageInfo = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const title = document.querySelector('h1')?.textContent;
    
    return {
      hasCanvas: !!canvas,
      canvasSize: canvas ? { width: canvas.width, height: canvas.height } : null,
      title: title,
      bodyBg: window.getComputedStyle(document.body).backgroundColor,
      canvasVisible: canvas ? window.getComputedStyle(canvas).display !== 'none' : false
    };
  });
  
  console.log('\n--- Page Info ---');
  console.log(JSON.stringify(pageInfo, null, 2));
  
  console.log('\n--- Console Logs ---');
  logs.forEach(log => console.log(log));
  
  console.log('\n--- Errors ---');
  if (errors.length > 0) {
    errors.forEach(err => console.error(err));
  } else {
    console.log('No errors');
  }
  
  console.log('\nScreenshot saved as final-test.png');
  console.log('Browser will stay open for 30 seconds for manual inspection...');
  await page.waitForTimeout(30000);
  
  await browser.close();
})();
