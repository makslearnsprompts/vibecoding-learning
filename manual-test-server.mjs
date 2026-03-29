#!/usr/bin/env node

/**
 * Manual Test Instructions for Solar System App
 * Run this and follow the instructions in your actual browser
 */

import { createServer } from 'http';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const html = `<!DOCTYPE html>
<html>
<head>
  <title>Solar System Manual Test</title>
  <style>
    body {
      font-family: 'Inter', monospace;
      background: #1a1a2e;
      color: #e0e0e0;
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 1400px;
      margin: 0 auto;
    }
    h1 { color: #88ccff; }
    h2 { color: #cc88ff; margin-top: 32px; }
    .checklist {
      background: #0f1621;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }
    .checklist label {
      display: block;
      padding: 8px;
      cursor: pointer;
      user-select: none;
    }
    .checklist input[type="checkbox"] {
      margin-right: 12px;
      transform: scale(1.2);
    }
    iframe {
      width: 100%;
      height: 800px;
      border: 3px solid #88ccff;
      border-radius: 8px;
      background: #000;
      margin: 20px 0;
    }
    .status {
      padding: 12px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
    }
    .success { background: #2d5016; color: #7fcc48; }
    .fail { background: #5a1616; color: #ff6b6b; }
    code {
      background: #0a0a14;
      padding: 2px 6px;
      border-radius: 4px;
    }
    button {
      background: #88ccff;
      color: #000;
      border: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      margin: 8px;
    }
    button:hover { background: #aaddff; }
    #console-output {
      background: #0a0a14;
      padding: 16px;
      border-radius: 8px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      max-height: 300px;
      overflow-y: auto;
      margin: 20px 0;
    }
    .log-entry {
      padding: 4px 0;
      border-bottom: 1px solid #222;
    }
    .error { color: #ff6b6b; }
    .warning { color: #ffb347; }
    .info { color: #88ccff; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🌌 Solar System Manual Test Page</h1>
    
    <div class="status fail" id="status">
      ⏳ Waiting for test results...
    </div>

    <h2>📋 Visual Checklist</h2>
    <div class="checklist">
      <p><strong>Check the following in the iframe below:</strong></p>
      <label><input type="checkbox" id="check1"> Dark black background visible</label>
      <label><input type="checkbox" id="check2"> Animated star field visible (thousands of white dots)</label>
      <label><input type="checkbox" id="check3"> Large glowing yellow/orange SUN in the center</label>
      <label><input type="checkbox" id="check4"> Multiple PLANETS visible at different distances</label>
      <label><input type="checkbox" id="check5"> Planets have realistic textures (not just solid colors)</label>
      <label><input type="checkbox" id="check6"> Orbital rings/paths visible around sun</label>
      <label><input type="checkbox" id="check7"> "AI Academy" title in top-left corner</label>
      <label><input type="checkbox" id="check8"> Instructions text below title</label>
      <label><input type="checkbox" id="check9"> Can hover over planets (they scale up slightly)</label>
      <label><input type="checkbox" id="check10"> Clicking a planet shows detail panel on right side</label>
      <label><input type="checkbox" id="check11"> Pressing Escape closes the detail panel</label>
      <label><input type="checkbox" id="check12"> Bloom/glow effects visible on the sun</label>
    </div>

    <button onclick="checkResults()">✅ Evaluate Results</button>
    <button onclick="openInNewTab()">🔗 Open in New Tab</button>
    <button onclick="checkConsole()">🔍 Check Console</button>

    <h2>🖼️ Live Application</h2>
    <iframe src="http://localhost:5173" id="testFrame"></iframe>

    <h2>📊 Console Output</h2>
    <div id="console-output">
      <p style="opacity: 0.5;">Monitoring console messages...</p>
    </div>

    <div id="results"></div>
  </div>

  <script>
    let consoleMessages = [];

    // Intercept console messages
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    function addToConsoleOutput(type, ...args) {
      const message = args.join(' ');
      consoleMessages.push({ type, message, time: new Date().toLocaleTimeString() });
      updateConsoleDisplay();
    }

    console.log = function(...args) {
      addToConsoleOutput('info', ...args);
      originalLog.apply(console, args);
    };

    console.warn = function(...args) {
      addToConsoleOutput('warning', ...args);
      originalWarn.apply(console, args);
    };

    console.error = function(...args) {
      addToConsoleOutput('error', ...args);
      originalError.apply(console, args);
    };

    function updateConsoleDisplay() {
      const output = document.getElementById('console-output');
      if (consoleMessages.length === 0) {
        output.innerHTML = '<p style="opacity: 0.5;">No console messages yet...</p>';
        return;
      }
      
      output.innerHTML = consoleMessages.map(msg => 
        \`<div class="log-entry \${msg.type}">[\${msg.time}] [\${msg.type}] \${escapeHtml(msg.message)}</div>\`
      ).join('');
      output.scrollTop = output.scrollHeight;
    }

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    function checkResults() {
      const checkboxes = document.querySelectorAll('.checklist input[type="checkbox"]');
      const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
      const total = checkboxes.length;
      const percentage = Math.round((checked / total) * 100);

      const results = document.getElementById('results');
      const status = document.getElementById('status');

      if (percentage >= 80) {
        status.className = 'status success';
        status.innerHTML = '✅ PASS: Solar System is rendering correctly! (' + checked + '/' + total + ' checks passed)';
        results.innerHTML = '<div class="status success"><strong>Result:</strong> The 3D scene is working as expected. The application is functioning correctly!</div>';
      } else if (percentage >= 30) {
        status.className = 'status fail';
        status.innerHTML = '⚠️ PARTIAL: Some elements working (' + checked + '/' + total + ' checks passed)';
        results.innerHTML = '<div class="status fail"><strong>Result:</strong> Some visual elements are missing. Check console for errors.</div>';
      } else {
        status.className = 'status fail';
        status.innerHTML = '❌ FAIL: Scene not rendering (' + checked + '/' + total + ' checks passed)';
        results.innerHTML = '<div class="status fail"><strong>Result:</strong> The 3D scene is not rendering. This indicates a WebGL context issue or texture loading problem.</div>';
      }
    }

    function openInNewTab() {
      window.open('http://localhost:5173', '_blank');
    }

    function checkConsole() {
      const hasErrors = consoleMessages.some(m => m.type === 'error');
      const hasContextLost = consoleMessages.some(m => m.message.includes('Context Lost'));
      
      if (hasContextLost) {
        alert('⚠️ WebGL Context Lost detected! This is the root cause of rendering issues.');
      } else if (hasErrors) {
        alert('⚠️ Errors found in console. Check the console output section.');
      } else {
        alert('✅ No critical errors detected in console.');
      }
    }

    // Monitor iframe for context lost
    window.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'console') {
        addToConsoleOutput(event.data.level, event.data.message);
      }
    });

    // Auto-check after 10 seconds
    setTimeout(() => {
      console.log('🔍 Auto-checking after 10 seconds...');
      const iframe = document.getElementById('testFrame');
      console.log('Iframe loaded:', iframe.contentWindow ? 'yes' : 'no');
    }, 10000);
  </script>
</body>
</html>`;

const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
});

const PORT = 3456;
server.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  🌌 Solar System Manual Test Server Started              ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  console.log('📍 Open this URL in your browser:');
  console.log(`   \x1b[36mhttp://localhost:${PORT}\x1b[0m\n`);
  console.log('📋 Instructions:');
  console.log('   1. The page will load with an embedded iframe of your Solar System');
  console.log('   2. Wait 10 seconds for textures to load');
  console.log('   3. Check each item in the visual checklist');
  console.log('   4. Click "Evaluate Results" to see if the app passes');
  console.log('   5. Check console output for any errors\n');
  console.log('🎯 Expected Result:');
  console.log('   - You should see a dark space scene with stars');
  console.log('   - A large glowing sun in the center');
  console.log('   - Multiple textured planets orbiting around it');
  console.log('   - Smooth animations and interactive elements\n');
  console.log('❌ If you only see a blank/gray screen with "AI Academy" text:');
  console.log('   - This indicates WebGL context loss');
  console.log('   - Check the Console Output section on the test page\n');
  console.log('Press Ctrl+C to stop the server\n');
});

process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down test server...');
  server.close();
  process.exit(0);
});
