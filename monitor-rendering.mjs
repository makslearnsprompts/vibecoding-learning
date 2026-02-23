import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function monitorRendering() {
  console.log('🌌 Monitoring Solar System Rendering Over Time\n');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--use-angle=metal',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  
  const page = await context.newPage();
  
  const logs = [];
  const errors = [];
  const webglErrors = [];
  
  page.on('console', msg => {
    const text = msg.text();
    logs.push({ time: Date.now(), type: msg.type(), text });
    if (text.toLowerCase().includes('webgl') || 
        text.toLowerCase().includes('context') ||
        text.toLowerCase().includes('three')) {
      console.log(`  [${msg.type()}] ${text}`);
    }
  });
  
  page.on('pageerror', err => {
    errors.push({ time: Date.now(), error: err.toString() });
    console.log(`  [ERROR] ${err.toString()}`);
  });
  
  try {
    const startTime = Date.now();
    
    console.log('📍 Navigating to http://localhost:5173/...');
    await page.goto('http://localhost:5173/', { 
      waitUntil: 'domcontentloaded', 
      timeout: 10000 
    });
    
    console.log('⏳ Waiting 3 seconds for initial load...\n');
    await page.waitForTimeout(3000);
    
    // Take first screenshot
    console.log('📸 Screenshot 1: After 3 seconds');
    await page.screenshot({ 
      path: join(__dirname, 'monitor-3sec.png'),
      fullPage: false 
    });
    
    // Check WebGL status
    const status1 = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return { error: 'No canvas' };
      
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return { error: 'No WebGL context' };
      
      return {
        isContextLost: gl.isContextLost(),
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        hasWebGL: true,
      };
    });
    
    console.log('  Status:', JSON.stringify(status1));
    console.log('  Time elapsed:', Date.now() - startTime, 'ms\n');
    
    // Wait another 5 seconds
    console.log('⏳ Waiting 5 more seconds (total 8 seconds)...\n');
    await page.waitForTimeout(5000);
    
    // Take second screenshot
    console.log('📸 Screenshot 2: After 8 seconds');
    await page.screenshot({ 
      path: join(__dirname, 'monitor-8sec.png'),
      fullPage: false 
    });
    
    // Check WebGL status again
    const status2 = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return { error: 'No canvas' };
      
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return { error: 'No WebGL context' };
      
      return {
        isContextLost: gl.isContextLost(),
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        hasWebGL: true,
      };
    });
    
    console.log('  Status:', JSON.stringify(status2));
    console.log('  Time elapsed:', Date.now() - startTime, 'ms\n');
    
    // Check if context was lost between measurements
    if (!status1.isContextLost && status2.isContextLost) {
      console.log('⚠️  CONTEXT LOST between 3s and 8s!\n');
    } else if (status1.isContextLost && status2.isContextLost) {
      console.log('⚠️  CONTEXT WAS ALREADY LOST at 3s\n');
    } else {
      console.log('✅ WebGL context remained stable\n');
    }
    
    // Wait a bit more and take final screenshot
    console.log('⏳ Waiting 5 more seconds (total 13 seconds)...\n');
    await page.waitForTimeout(5000);
    
    console.log('📸 Screenshot 3: After 13 seconds');
    await page.screenshot({ 
      path: join(__dirname, 'monitor-13sec.png'),
      fullPage: false 
    });
    
    const status3 = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const gl = canvas?.getContext('webgl2') || canvas?.getContext('webgl');
      return {
        isContextLost: gl?.isContextLost() ?? true,
      };
    });
    
    console.log('  Status:', JSON.stringify(status3));
    console.log('  Time elapsed:', Date.now() - startTime, 'ms\n');
    
    // Get detailed console logs
    const webglLogs = logs.filter(log => 
      log.text.toLowerCase().includes('webgl') || 
      log.text.toLowerCase().includes('context') ||
      log.text.toLowerCase().includes('three')
    );
    
    console.log('📝 WebGL/Three.js Related Console Messages:');
    if (webglLogs.length > 0) {
      webglLogs.forEach(log => {
        const timeOffset = log.time - startTime;
        console.log(`  [${timeOffset}ms] [${log.type}] ${log.text}`);
      });
    } else {
      console.log('  (none)');
    }
    
    console.log('\n❌ JavaScript Errors:');
    if (errors.length > 0) {
      errors.forEach(err => {
        const timeOffset = err.time - startTime;
        console.log(`  [${timeOffset}ms] ${err.error}`);
      });
    } else {
      console.log('  ✅ No errors detected');
    }
    
    console.log('\n✅ Screenshots saved:');
    console.log('  - monitor-3sec.png');
    console.log('  - monitor-8sec.png');
    console.log('  - monitor-13sec.png');
    
    console.log('\n⏸️  Browser staying open for 10 seconds for manual inspection...');
    await page.waitForTimeout(10000);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    await page.screenshot({ path: join(__dirname, 'monitor-error.png') });
  } finally {
    await browser.close();
    console.log('\n👋 Browser closed.');
  }
}

monitorRendering();
