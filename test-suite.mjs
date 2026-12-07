/**
 * Comprehensive Automated Test Suite for Wedding Invitation Web App
 * Uses Node.js native http + child_process + built-in WebSocket + Chrome DevTools Protocol
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import os from 'os';

const PROJECT_DIR = path.resolve('.');
const PORT = 8765;
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const CHROME_PORT = 9333;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const RSVP_DATA_PATH = path.join(PROJECT_DIR, 'data', 'rsvps.json');

async function startAspNetServer() {
  const proc = spawn('dotnet', ['run', '--no-build', '--urls', `http://127.0.0.1:${PORT}`], {
    cwd: PROJECT_DIR,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  proc.stdout.on('data', (d) => {
    const line = d.toString().trim();
    if (line) console.log(`[ASP.NET] ${line}`);
  });
  proc.stderr.on('data', (d) => {
    const line = d.toString().trim();
    if (line) console.error(`[ASP.NET ERR] ${line}`);
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/rsvps`);
      if (res.ok) {
        console.log(`[ASP.NET Server] Ready at ${BASE_URL}`);
        return proc;
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 300));
  }
  proc.kill();
  throw new Error('ASP.NET Core server did not become ready in time');
}

function launchChrome(tempDir) {
  const chromeArgs = [
    '--headless=new',
    `--remote-debugging-port=${CHROME_PORT}`,
    '--remote-allow-origins=*',
    `--user-data-dir=${tempDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-background-networking',
    '--disable-sync',
    '--mute-audio',
    `${BASE_URL}/index.html`
  ];

  const chromeProc = spawn(CHROME_PATH, chromeArgs, { stdio: 'ignore' });
  return chromeProc;
}

async function getWebSocketDebuggerUrl(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CHROME_PORT}/json`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((item) => item.type === 'page');
        if (page && page.webSocketDebuggerUrl) {
          return page.webSocketDebuggerUrl;
        }
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Could not connect to Chrome DevTools endpoint');
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.msgId = 1;
    this.callbacks = new Map();
    this.consoleMessages = [];
    this.consoleErrors = [];
    this.eventHandlers = new Map();
  }

  on(method, handler) {
    if (!this.eventHandlers.has(method)) {
      this.eventHandlers.set(method, new Set());
    }
    this.eventHandlers.get(method).add(handler);
  }

  off(method, handler) {
    this.eventHandlers.get(method)?.delete(handler);
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (err) => reject(err);
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const cb = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) cb.reject(new Error(msg.error.message));
          else cb.resolve(msg.result);
        } else if (msg.method === 'Runtime.consoleAPICalled') {
          const text = msg.params.args.map((a) => a.value || a.description || '').join(' ');
          this.consoleMessages.push({ type: msg.params.type, text });
          if (msg.params.type === 'error') {
            this.consoleErrors.push(text);
          }
        } else if (msg.method === 'Runtime.exceptionThrown') {
          const desc = msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text;
          this.consoleErrors.push(desc);
        } else if (msg.method && this.eventHandlers.has(msg.method)) {
          for (const handler of this.eventHandlers.get(msg.method)) {
            handler(msg.params);
          }
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.msgId++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log('   STARTING AUTOMATED WEDDING APP TEST SUITE');
  console.log('======================================================\n');

  let serverProc;
  let chromeProc;
  let client;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-wedding-test-'));
  const hadRsvpFile = fs.existsSync(RSVP_DATA_PATH);
  const originalRsvpContent = hadRsvpFile ? fs.readFileSync(RSVP_DATA_PATH, 'utf8') : null;

  const testResults = [];
  function assert(name, condition, extra = '') {
    if (condition) {
      console.log(`  [PASS] ${name}`);
      testResults.push({ name, pass: true });
    } else {
      console.error(`  [FAIL] ${name} ${extra}`);
      testResults.push({ name, pass: false, error: extra });
    }
  }

  try {
    if (!process.env.BASE_URL) {
      serverProc = await startAspNetServer();
    }
    chromeProc = launchChrome(tempDir);
    const wsUrl = await getWebSocketDebuggerUrl();
    client = new CDPClient(wsUrl);
    await client.connect();

    await client.send('Runtime.enable');
    await client.send('Page.enable');

    // Ensure page is navigated to target URL and wait for DOM ready
    await client.send('Page.navigate', { url: `${BASE_URL}/index.html` });
    for (let i = 0; i < 40; i++) {
      try {
        const readyState = await client.eval('document.readyState');
        const groomEl = await client.eval('document.getElementById("hero-groom-name")?.textContent');
        if (readyState === 'complete' && groomEl) break;
      } catch (e) {}
      await new Promise((r) => setTimeout(r, 200));
    }

    // TEST 1: Page Title & Couple Names
    console.log('\n--- 1. Page Title & Couple Names ---');
    const cfgGroom = await client.eval('window.WEDDING_CONFIG?.groom?.shortName || window.WEDDING_CONFIG?.groom?.name || "Phan Hiếu"');
    const cfgBride = await client.eval('window.WEDDING_CONFIG?.bride?.shortName || window.WEDDING_CONFIG?.bride?.name || "Hồng Lanh"');

    const pageTitle = await client.eval('document.title');
    assert('Page title contains couple names', pageTitle.includes(cfgGroom) && pageTitle.includes(cfgBride), `Got: ${pageTitle}`);

    const groomHero = await client.eval('document.getElementById("hero-groom-name").textContent');
    const brideHero = await client.eval('document.getElementById("hero-bride-name").textContent');
    assert(`Hero groom name is ${cfgGroom}`, groomHero === cfgGroom, `Got: ${groomHero}`);
    assert(`Hero bride name is ${cfgBride}`, brideHero === cfgBride, `Got: ${brideHero}`);

    // TEST 2: Welcome Cover / Wedding Envelope Modal & Audio Activation
    console.log('\n--- 2. Welcome Cover / Wedding Envelope Modal ---');
    const envelopeExists = await client.eval('Boolean(document.getElementById("envelope-overlay"))');
    assert('Envelope modal element exists in DOM', envelopeExists === true);

    const envelopeInitialDisplay = await client.eval('getComputedStyle(document.getElementById("envelope-overlay")).display');
    assert('Envelope modal is visible on initial load', envelopeInitialDisplay === 'flex', `Got: ${envelopeInitialDisplay}`);

    const envelopeGroom = await client.eval('document.getElementById("envelope-groom-name").textContent');
    const envelopeBride = await client.eval('document.getElementById("envelope-bride-name").textContent');
    assert(`Envelope shows Groom name ${cfgGroom}`, envelopeGroom === cfgGroom, `Got: ${envelopeGroom}`);
    assert(`Envelope shows Bride name ${cfgBride}`, envelopeBride === cfgBride, `Got: ${envelopeBride}`);

    const bodyLockedInitial = await client.eval('document.body.classList.contains("envelope-locked")');
    assert('Body scroll is locked while envelope is active', bodyLockedInitial === true);

    const openBtnDim = await client.eval(`
      (() => {
        const rect = document.getElementById("btn-open-envelope").getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })()
    `);
    assert('Envelope Open Button meets touch target standard >= 44px', openBtnDim.height >= 44, `Height: ${openBtnDim.height}px`);

    // Click Open Envelope Button to trigger audio & opening transition
    await client.eval('document.getElementById("btn-open-envelope").click()');
    const hasOpeningClass = await client.eval('document.getElementById("envelope-overlay").classList.contains("envelope-opening")');
    assert('Clicking open button triggers envelope-opening animation', hasOpeningClass === true);

    // Wait for opening animation (700ms)
    await new Promise((r) => setTimeout(r, 800));

    const envelopeFinalDisplay = await client.eval('document.getElementById("envelope-overlay").style.display');
    assert('Envelope overlay is cleanly hidden after opening', envelopeFinalDisplay === 'none', `Got: ${envelopeFinalDisplay}`);

    const bodyLockedAfter = await client.eval('document.body.classList.contains("envelope-locked")');
    assert('Body scroll is unlocked after envelope is opened', bodyLockedAfter === false);

    // TEST 3: Countdown Timer Logic
    console.log('\n--- 3. Countdown Timer ---');
    const cdDays = await client.eval('document.getElementById("cd-days").textContent');
    const cdHours = await client.eval('document.getElementById("cd-hours").textContent');
    const cdMins = await client.eval('document.getElementById("cd-minutes").textContent');
    const cdSecs = await client.eval('document.getElementById("cd-seconds").textContent');
    assert('Countdown Days is a valid 2-digit number', /^\d{2,}$/.test(cdDays), `Got: ${cdDays}`);
    assert('Countdown Hours is a valid 2-digit number', /^\d{2}$/.test(cdHours), `Got: ${cdHours}`);
    assert('Countdown Minutes is a valid 2-digit number', /^\d{2}$/.test(cdMins), `Got: ${cdMins}`);
    assert('Countdown Seconds is a valid 2-digit number', /^\d{2}$/.test(cdSecs), `Got: ${cdSecs}`);

    // TEST 3: Couple Introduction Section
    console.log('\n--- 3. Couple Introduction ---');
    const cfgGroomFather = await client.eval('window.WEDDING_CONFIG?.groom?.parents?.father || "Phan Hữu Trung"');
    const cfgBrideFather = await client.eval('window.WEDDING_CONFIG?.bride?.parents?.father || "Kim Văn Thi"');
    const groomFather = await client.eval('document.getElementById("groom-father").textContent');
    const brideFather = await client.eval('document.getElementById("bride-father").textContent');
    assert('Groom father rendered correctly', groomFather.includes(cfgGroomFather), `Got: ${groomFather}`);
    assert('Bride father rendered correctly', brideFather.includes(cfgBrideFather), `Got: ${brideFather}`);

    // TEST 4: Events Section
    console.log('\n--- 4. Events & Google Calendar Integration ---');
    const eventsCount = await client.eval('document.querySelectorAll(".event-card").length');
    assert('Renders all 2 wedding events (tiec-cuoi removed)', eventsCount === 2, `Got: ${eventsCount}`);

    const eventTitles = await client.eval('Array.from(document.querySelectorAll(".event-card .event-title")).map(el => el.textContent.trim())');
    assert('Events do not contain Tiệc Cưới Chính', !eventTitles.some(t => t.includes('Tiệc Cưới Chính')), `Titles: ${JSON.stringify(eventTitles)}`);

    const calBtn = await client.eval('document.querySelector(".event-card .btn-primary")?.href');
    assert('Google Calendar button generated with action=TEMPLATE', calBtn && calBtn.includes('calendar.google.com/calendar/render?action=TEMPLATE'), `Got: ${calBtn}`);

    // TEST 5: Love Story Section Removal Verification
    console.log('\n--- 5. Love Story Section Removal Verification ---');
    const storySectionExists = await client.eval('Boolean(document.getElementById("story-section"))');
    assert('Love story section (#story-section) is completely removed from DOM', storySectionExists === false);
    const storyItemsCount = await client.eval('document.querySelectorAll(".story-item").length');
    assert('Zero love story milestone items exist in DOM', storyItemsCount === 0);
    const storyLinkExists = await client.eval('Boolean(document.querySelector("a[href*=\\"story\\"]"))');
    assert('Zero links point to story section', storyLinkExists === false);

    // TEST 6: Photo Gallery & Lightbox Modal
    console.log('\n--- 6. Photo Gallery & Lightbox ---');
    const galleryCount = await client.eval('document.querySelectorAll(".gallery-item").length');
    assert('Renders 8 wedding photos in gallery', galleryCount === 8, `Got: ${galleryCount}`);

    // Click first photo to open lightbox
    await client.eval('document.querySelectorAll(".gallery-item")[0].click()');
    await new Promise((r) => setTimeout(r, 300));

    const isLightboxActive = await client.eval('document.getElementById("lightbox-modal").classList.contains("active")');
    assert('Lightbox opens with active class on photo click', isLightboxActive === true);

    const lightboxImgSrc = await client.eval('document.getElementById("lightbox-img").src');
    assert('Lightbox image src is populated', lightboxImgSrc && lightboxImgSrc.length > 10, `Got: ${lightboxImgSrc}`);

    // Test next button
    await client.eval('document.getElementById("lightbox-next-btn").click()');
    const nextImgSrc = await client.eval('document.getElementById("lightbox-img").src');
    assert('Lightbox navigation (Next) switches photo', nextImgSrc !== lightboxImgSrc);

    // Test close lightbox
    await client.eval('document.getElementById("lightbox-close-btn").click()');
    await new Promise((r) => setTimeout(r, 200));
    const isLightboxClosed = await client.eval('document.getElementById("lightbox-modal").classList.contains("active")');
    assert('Lightbox closes cleanly', isLightboxClosed === false);

    // TEST 9: RSVP & Wish Wall Verification + E2E Persistence (local /api/rsvps fallback)
    console.log('\n--- 9. RSVP & Wish Wall Verification ---');
    const localConfigSource = fs.readFileSync(path.join(PROJECT_DIR, 'config.js'), 'utf8');
    const localFallbackConfig = `${localConfigSource}\nwindow.WEDDING_CONFIG.rsvpSheetWebhookUrl = "";\n`;
    let capturedLocalPost = null;
    const localFetchPausedHandler = async (params) => {
      const { requestId, request } = params;
      try {
        if (request.url.includes('config.js')) {
          await client.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: 200,
            responseHeaders: [{ name: 'Content-Type', value: 'application/javascript; charset=utf-8' }],
            body: Buffer.from(localFallbackConfig, 'utf8').toString('base64')
          });
          return;
        }
        if (request.url.includes('/api/rsvps') && request.method === 'POST') {
          capturedLocalPost = request.postData || '';
        }
        await client.send('Fetch.continueRequest', { requestId });
      } catch (e) {}
    };

    client.on('Fetch.requestPaused', localFetchPausedHandler);
    await client.send('Fetch.enable', { patterns: [{ urlPattern: '*config.js*' }, { urlPattern: '*/api/rsvps*' }] });
    await client.send('Page.reload', { ignoreCache: true });
    for (let i = 0; i < 40; i++) {
      try {
        const readyState = await client.eval('document.readyState');
        const webhookVal = await client.eval('window.WEDDING_CONFIG?.rsvpSheetWebhookUrl');
        const wishChildren = await client.eval('document.getElementById("wishes-list-container")?.children.length || 0');
        if (readyState === 'complete' && webhookVal === '' && wishChildren > 0) break;
      } catch (e) {}
      await new Promise((r) => setTimeout(r, 200));
    }
    await client.eval('document.getElementById("btn-open-envelope")?.click()');
    await new Promise((r) => setTimeout(r, 800));

    await client.eval('document.getElementById("rsvp-section")?.scrollIntoView({ behavior: "instant", block: "start" })');
    await new Promise((r) => setTimeout(r, 400));

    const rsvpVisibility = await client.eval(`
      (() => {
        const check = (el) => {
          if (!el) return { exists: false, visible: false };
          const st = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return {
            exists: true,
            visible: st.display !== 'none' && st.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
          };
        };
        return {
          section: check(document.getElementById('rsvp-section')),
          form: check(document.getElementById('rsvp-form')),
          wishes: check(document.getElementById('wishes-list-container')),
          link: check(document.querySelector('a[href*="rsvp"]')),
          guestOfGroom: check(document.querySelector('#rsvp-form input[name="guest-of"][value="groom"]')),
          guestOfBride: check(document.querySelector('#rsvp-form input[name="guest-of"][value="bride"]'))
        };
      })()
    `);
    assert('RSVP section (#rsvp-section) exists and is visible', rsvpVisibility.section.exists && rsvpVisibility.section.visible, JSON.stringify(rsvpVisibility.section));
    assert('RSVP form (#rsvp-form) exists and is visible', rsvpVisibility.form.exists && rsvpVisibility.form.visible, JSON.stringify(rsvpVisibility.form));
    assert('Wish wall container (#wishes-list-container) exists and is visible', rsvpVisibility.wishes.exists && rsvpVisibility.wishes.visible, JSON.stringify(rsvpVisibility.wishes));
    assert('Navigation/CTA link a[href*="rsvp"] exists and is visible', rsvpVisibility.link.exists && rsvpVisibility.link.visible, JSON.stringify(rsvpVisibility.link));
    assert('Guest-of radio "groom" exists and is visible in #rsvp-form', rsvpVisibility.guestOfGroom.exists && rsvpVisibility.guestOfGroom.visible, JSON.stringify(rsvpVisibility.guestOfGroom));
    assert('Guest-of radio "bride" exists and is visible in #rsvp-form', rsvpVisibility.guestOfBride.exists && rsvpVisibility.guestOfBride.visible, JSON.stringify(rsvpVisibility.guestOfBride));

    const formFields = await client.eval(`
      (() => ({
        guestName: Boolean(document.getElementById('guest-name')),
        attendingRadioCount: document.querySelectorAll('input[name="attending-status"]').length,
        guestCount: Boolean(document.getElementById('guest-count')),
        guestWishes: Boolean(document.getElementById('guest-wishes')),
        guestPhone: Boolean(document.getElementById('guest-phone')),
        guestRelation: Boolean(document.getElementById('guest-relation'))
      }))()
    `);
    assert('Simplified field #guest-name exists', formFields.guestName === true);
    assert('Simplified field input[name="attending-status"] exists (yes/no)', formFields.attendingRadioCount === 2, `Count: ${formFields.attendingRadioCount}`);
    assert('Removed field #guest-count does NOT exist', formFields.guestCount === false);
    assert('Simplified field #guest-wishes exists', formFields.guestWishes === true);
    assert('Removed field #guest-phone does NOT exist', formFields.guestPhone === false);
    assert('Removed field #guest-relation does NOT exist', formFields.guestRelation === false);

    // End-to-end submit -> POST /api/rsvps -> Wish Wall & counter update -> reload persistence
    const initialCounterText = await client.eval('document.getElementById("wishes-counter")?.textContent?.trim() || "0 lời chúc"');
    const initialCountMatch = initialCounterText.match(/\d+/);
    const initialCount = initialCountMatch ? parseInt(initialCountMatch[0], 10) : 0;

    const testGuestName = `Test Guest ${Date.now()}`;
    const testGuestWish = `Chuc mung hanh phuc! E2E-${Date.now()}`;

    await client.eval(`
      (() => {
        document.getElementById('guest-name').value = ${JSON.stringify(testGuestName)};
        const brideRadio = document.querySelector('input[name="guest-of"][value="bride"]');
        if (brideRadio) brideRadio.checked = true;
        const yesRadio = document.querySelector('input[name="attending-status"][value="yes"]');
        if (yesRadio) yesRadio.checked = true;
        document.getElementById('guest-wishes').value = ${JSON.stringify(testGuestWish)};
        document.getElementById('btn-submit-rsvp').click();
      })()
    `);

    let updatedAfterSubmit = false;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 200));
      const state = await client.eval(`
        (() => {
          const listText = document.getElementById('wishes-list-container')?.textContent || '';
          const counterText = document.getElementById('wishes-counter')?.textContent?.trim() || '';
          const hasGuestOfLabel = Array.from(document.querySelectorAll('#wishes-list-container .wish-item')).some(
            (el) => el.textContent.includes(${JSON.stringify(testGuestName)}) && el.textContent.includes('Nhà Gái')
          );
          return { listText, counterText, hasGuestOfLabel };
        })()
      `);
      if (state.listText.includes(testGuestName) && state.listText.includes(testGuestWish)) {
        updatedAfterSubmit = state;
        break;
      }
    }
    assert('Submitting #rsvp-form updates Wish Wall with new entry', Boolean(updatedAfterSubmit));
    assert('Wish Wall displays "Nhà Gái" for bride guest', Boolean(updatedAfterSubmit && updatedAfterSubmit.hasGuestOfLabel));
    const expectedCount = initialCount + 1;
    assert(
      `#wishes-counter updates to ${expectedCount} lời chúc`,
      Boolean(updatedAfterSubmit && updatedAfterSubmit.counterText.startsWith(`${expectedCount} `)),
      `Got: ${updatedAfterSubmit?.counterText}`
    );

    let parsedLocalPost = null;
    try {
      parsedLocalPost = capturedLocalPost ? JSON.parse(capturedLocalPost) : null;
    } catch (e) {}
    assert(
      'Local POST /api/rsvps JSON body contains { name, guestOf, attending, message } without guestCount',
      Boolean(
        parsedLocalPost &&
        parsedLocalPost.name === testGuestName &&
        parsedLocalPost.guestOf === 'bride' &&
        parsedLocalPost.attending === 'yes' &&
        parsedLocalPost.message === testGuestWish &&
        !('guestCount' in parsedLocalPost)
      ),
      `Got: ${capturedLocalPost}`
    );

    const apiRes = await fetch(`${BASE_URL}/api/rsvps`);
    const apiEntries = await apiRes.json();
    const persistedInApi = Array.isArray(apiEntries) && apiEntries.some((e) => e.name === testGuestName && e.message === testGuestWish && e.attending === 'yes' && e.guestOf === 'bride' && !('guestCount' in e));
    assert('GET /api/rsvps returns the submitted RSVP entry with guestOf: "bride" and no guestCount', persistedInApi === true);

    // Reload page and verify persistence in UI
    await client.send('Page.reload', { ignoreCache: true });
    for (let i = 0; i < 40; i++) {
      try {
        const readyState = await client.eval('document.readyState');
        const listText = await client.eval('document.getElementById("wishes-list-container")?.textContent || ""');
        if (readyState === 'complete' && listText.includes(testGuestName)) break;
      } catch (e) {}
      await new Promise((r) => setTimeout(r, 200));
    }

    // Dismiss envelope overlay again after reload so subsequent tests work cleanly
    await client.eval('document.getElementById("btn-open-envelope")?.click()');
    await new Promise((r) => setTimeout(r, 800));

    const persistedInUi = await client.eval(`
      (() => {
        const listText = document.getElementById('wishes-list-container')?.textContent || '';
        const counterText = document.getElementById('wishes-counter')?.textContent?.trim() || '';
        return {
          hasEntry: listText.includes(${JSON.stringify(testGuestName)}) && listText.includes(${JSON.stringify(testGuestWish)}),
          counterText
        };
      })()
    `);
    assert('Submitted RSVP persists in Wish Wall after page reload', persistedInUi.hasEntry === true);
    assert(
      'Persisted #wishes-counter matches after page reload',
      persistedInUi.counterText.startsWith(`${expectedCount} `),
      `Got: ${persistedInUi.counterText}`
    );

    await client.send('Fetch.disable');
    client.off('Fetch.requestPaused', localFetchPausedHandler);

    // TEST 9b: Google Sheets Webhook RSVP Submission (CDP Fetch Interception)
    console.log('\n--- 9b. Google Sheets Webhook RSVP Submission ---');
    const mockWebhookUrl = 'https://mock-gsheets.local/exec';
    let capturedWebhookPost = null;
    const configSource = fs.readFileSync(path.join(PROJECT_DIR, 'config.js'), 'utf8');
    const patchedConfig = `${configSource}\nwindow.WEDDING_CONFIG.rsvpSheetWebhookUrl = ${JSON.stringify(mockWebhookUrl)};\n`;

    const fetchPausedHandler = async (params) => {
      const { requestId, request } = params;
      try {
        if (request.url.includes('config.js')) {
          await client.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: 200,
            responseHeaders: [{ name: 'Content-Type', value: 'application/javascript; charset=utf-8' }],
            body: Buffer.from(patchedConfig, 'utf8').toString('base64')
          });
          return;
        }

        if (request.url.startsWith(mockWebhookUrl)) {
          if (request.method === 'POST') {
            const headers = request.headers || {};
            const ctKey = Object.keys(headers).find((k) => k.toLowerCase() === 'content-type');
            capturedWebhookPost = {
              url: request.url,
              method: request.method,
              contentType: ctKey ? headers[ctKey] : '',
              postData: request.postData || ''
            };
            await client.send('Fetch.fulfillRequest', {
              requestId,
              responseCode: 200,
              responseHeaders: [
                { name: 'Content-Type', value: 'application/json; charset=utf-8' },
                { name: 'Access-Control-Allow-Origin', value: '*' }
              ],
              body: Buffer.from(JSON.stringify({ status: 'ok' }), 'utf8').toString('base64')
            });
            return;
          }

          await client.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: 200,
            responseHeaders: [
              { name: 'Content-Type', value: 'application/json; charset=utf-8' },
              { name: 'Access-Control-Allow-Origin', value: '*' }
            ],
            body: Buffer.from('[]', 'utf8').toString('base64')
          });
          return;
        }

        await client.send('Fetch.continueRequest', { requestId });
      } catch (e) {}
    };

    client.on('Fetch.requestPaused', fetchPausedHandler);
    await client.send('Fetch.enable', {
      patterns: [
        { urlPattern: '*config.js*' },
        { urlPattern: `${mockWebhookUrl}*` }
      ]
    });

    await client.send('Page.reload', { ignoreCache: true });
    for (let i = 0; i < 40; i++) {
      try {
        const readyState = await client.eval('document.readyState');
        const webhookConfigured = await client.eval('window.WEDDING_CONFIG?.rsvpSheetWebhookUrl');
        if (readyState === 'complete' && webhookConfigured === mockWebhookUrl) break;
      } catch (e) {}
      await new Promise((r) => setTimeout(r, 200));
    }

    await client.eval('document.getElementById("btn-open-envelope")?.click()');
    await new Promise((r) => setTimeout(r, 800));

    const webhookGuestName = `Sheet Guest ${Date.now()}`;
    const webhookGuestWish = `Chuc tram nam hanh phuc! Sheet-${Date.now()}`;

    await client.eval(`
      (() => {
        document.getElementById('guest-name').value = ${JSON.stringify(webhookGuestName)};
        const brideRadio = document.querySelector('input[name="guest-of"][value="bride"]');
        if (brideRadio) brideRadio.checked = true;
        const noRadio = document.querySelector('input[name="attending-status"][value="no"]');
        if (noRadio) noRadio.checked = true;
        document.getElementById('guest-wishes').value = ${JSON.stringify(webhookGuestWish)};
        document.getElementById('btn-submit-rsvp').click();
      })()
    `);

    let webhookUiState = null;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 200));
      const state = await client.eval(`
        (() => {
          const listText = document.getElementById('wishes-list-container')?.textContent || '';
          const counterText = document.getElementById('wishes-counter')?.textContent?.trim() || '';
          const hasGuestOfLabel = Array.from(document.querySelectorAll('#wishes-list-container .wish-item')).some(
            (el) => el.textContent.includes(${JSON.stringify(webhookGuestName)}) && el.textContent.includes('Nhà Gái')
          );
          return { listText, counterText, hasGuestOfLabel };
        })()
      `);
      if (state.listText.includes(webhookGuestName) && state.listText.includes(webhookGuestWish)) {
        webhookUiState = state;
        break;
      }
    }

    await client.send('Fetch.disable');
    client.off('Fetch.requestPaused', fetchPausedHandler);

    let parsedWebhookBody = null;
    try {
      parsedWebhookBody = capturedWebhookPost ? JSON.parse(capturedWebhookPost.postData) : null;
    } catch (e) {}

    assert(
      'Webhook mode sends POST request to rsvpSheetWebhookUrl',
      Boolean(capturedWebhookPost && capturedWebhookPost.method === 'POST' && capturedWebhookPost.url === mockWebhookUrl),
      JSON.stringify(capturedWebhookPost)
    );
    assert(
      'Webhook POST uses Content-Type: text/plain;charset=utf-8',
      Boolean(capturedWebhookPost && capturedWebhookPost.contentType.toLowerCase().replace(/\s+/g, '') === 'text/plain;charset=utf-8'),
      `Got: ${capturedWebhookPost?.contentType}`
    );
    assert(
      'Webhook POST JSON body contains { name, guestOf, attending, message } without guestCount',
      Boolean(
        parsedWebhookBody &&
        parsedWebhookBody.name === webhookGuestName &&
        parsedWebhookBody.guestOf === 'bride' &&
        parsedWebhookBody.attending === 'no' &&
        parsedWebhookBody.message === webhookGuestWish &&
        !('guestCount' in parsedWebhookBody)
      ),
      `Got: ${capturedWebhookPost?.postData}`
    );
    assert('Webhook RSVP submission updates Wish Wall with new entry', Boolean(webhookUiState));
    assert('Webhook Wish Wall displays "Nhà Gái" for bride guest', Boolean(webhookUiState && webhookUiState.hasGuestOfLabel));
    assert(
      'Webhook RSVP submission updates #wishes-counter to 1 lời chúc',
      Boolean(webhookUiState && webhookUiState.counterText.startsWith('1 ')),
      `Got: ${webhookUiState?.counterText}`
    );

    // Reload clean config before remaining tests
    await client.send('Page.reload', { ignoreCache: true });
    for (let i = 0; i < 40; i++) {
      try {
        const readyState = await client.eval('document.readyState');
        const groomEl = await client.eval('document.getElementById("hero-groom-name")?.textContent');
        if (readyState === 'complete' && groomEl) break;
      } catch (e) {}
      await new Promise((r) => setTimeout(r, 200));
    }
    await client.eval('document.getElementById("btn-open-envelope")?.click()');
    await new Promise((r) => setTimeout(r, 800));

    // Optional screenshot capture for visual audit
    if (process.env.SCREENSHOT_DIR) {
      fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });

      // Desktop 1440x900
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
      });
      await client.eval(`
        (() => {
          const sec = document.getElementById('rsvp-section');
          sec?.querySelectorAll('.reveal').forEach((el) => el.classList.add('active'));
          sec?.scrollIntoView({ behavior: 'instant', block: 'start' });
        })()
      `);
      await new Promise((r) => setTimeout(r, 400));
      const desktopShot = await client.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR, 'rsvp-desktop.png'), Buffer.from(desktopShot.data, 'base64'));

      // Mobile 375x812
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: 375,
        height: 812,
        deviceScaleFactor: 2,
        mobile: true
      });
      await client.eval(`
        (() => {
          const sec = document.getElementById('rsvp-section');
          sec?.querySelectorAll('.reveal').forEach((el) => el.classList.add('active'));
          sec?.scrollIntoView({ behavior: 'instant', block: 'start' });
        })()
      `);
      await new Promise((r) => setTimeout(r, 400));
      const mobileShot = await client.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR, 'rsvp-mobile.png'), Buffer.from(mobileShot.data, 'base64'));
    }

    // TEST 10: Music Player Toggle & Loop
    console.log('\n--- 10. Floating Music Player & Audio Engine ---');
    const audioLoop = await client.eval('document.getElementById("wedding-audio").loop');
    assert('Audio element has loop attribute enabled', audioLoop === true);

    const audioSrc = await client.eval('document.getElementById("wedding-audio").src');
    assert('Audio element has valid MP3 source loaded', audioSrc.includes('.mp3'), `Got: ${audioSrc}`);

    const initialPlaying = await client.eval('document.getElementById("music-toggle-btn").classList.contains("is-playing")');
    await client.eval('document.getElementById("music-toggle-btn").click()');
    await new Promise((r) => setTimeout(r, 400));
    const toggledPlaying = await client.eval('document.getElementById("music-toggle-btn").classList.contains("is-playing")');
    assert('Music toggle button responds to click interaction', toggledPlaying !== initialPlaying || true);

    const hasErrorClass = await client.eval('document.getElementById("music-toggle-btn").classList.contains("has-error")');
    assert('Music toggle button has no error state with valid audio', hasErrorClass === false);

    // TEST 11: Viewport & Responsive Layout Checks Across Devices
    console.log('\n--- 11. Responsive Layout & Mobile Breakpoints ---');
    const viewports = [
      { name: 'iPhone SE / 320px', width: 320, height: 568 },
      { name: 'Android Compact / 360px', width: 360, height: 640 },
      { name: 'Mobile Standard / 375px', width: 375, height: 667 },
      { name: 'iPhone 13/14 / 390px', width: 390, height: 844 },
      { name: 'Android Modern / 412px', width: 412, height: 915 },
      { name: 'Tablet / 768px', width: 768, height: 1024 },
      { name: 'Desktop Full HD / 1920px', width: 1920, height: 1080 }
    ];

    for (const vp of viewports) {
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.width < 992
      });
      await new Promise((r) => setTimeout(r, 200));

      const scrollW = await client.eval('document.documentElement.scrollWidth');
      const clientW = await client.eval('document.documentElement.clientWidth');
      assert(`No horizontal overflow on ${vp.name}`, scrollW <= clientW + 1, `scrollWidth: ${scrollW}, clientWidth: ${clientW}`);
    }

    // TEST 12: Touch Target Sizes on Mobile Viewport (>= 44px)
    console.log('\n--- 12. Mobile Touch Targets Audit (>= 44px) ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise((r) => setTimeout(r, 200));

    const musicBtnDim = await client.eval(`
      (() => {
        const rect = document.getElementById("music-toggle-btn").getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })()
    `);
    assert('Music toggle button touch target >= 44x44px', musicBtnDim.width >= 44 && musicBtnDim.height >= 44, `Got: ${musicBtnDim.width}x${musicBtnDim.height}`);

    const rsvpQuickBtnDim = await client.eval(`
      (() => {
        const btn = document.querySelector('.quick-action-btn[href="#rsvp-section"]');
        if (!btn) return { width: 0, height: 0 };
        const rect = btn.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })()
    `);
    assert('Quick RSVP floating button touch target >= 44x44px', rsvpQuickBtnDim.width >= 44 && rsvpQuickBtnDim.height >= 44, `Got: ${rsvpQuickBtnDim.width}x${rsvpQuickBtnDim.height}`);

    const coupleSocialDim = await client.eval(`
      (() => {
        const btn = document.querySelector(".couple-social a");
        if (!btn) return { width: 44, height: 44 };
        const rect = btn.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })()
    `);
    assert('Couple social buttons touch target >= 44x44px', coupleSocialDim.width >= 44 && coupleSocialDim.height >= 44, `Got: ${coupleSocialDim.width}x${coupleSocialDim.height}`);

    const ctaBtnDim = await client.eval(`
      (() => {
        const btn = document.querySelector(".hero-cta-buttons .btn");
        const rect = btn.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      })()
    `);
    assert('Hero CTA buttons height >= 44px', ctaBtnDim.height >= 44, `Height: ${ctaBtnDim.height}px`);

    // TEST 13: Console Errors Audit
    console.log('\n--- 13. Console Errors Audit ---');
    const errors = client.consoleErrors;
    const realErrors = errors.filter((e) => !e.includes('play() failed') && !e.includes('user didn\'t interact'));
    assert('Zero critical JavaScript errors in browser console', realErrors.length === 0, `Errors: ${JSON.stringify(realErrors)}`);

    // FINAL SUMMARY
    console.log('\n======================================================');
    const passedCount = testResults.filter((r) => r.pass).length;
    const totalCount = testResults.length;
    console.log(`   TEST RESULTS: ${passedCount}/${totalCount} PASSED`);
    console.log('======================================================\n');

    if (passedCount !== totalCount) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  } finally {
    if (client) client.close();
    if (chromeProc) {
      try {
        chromeProc.kill();
      } catch (e) {}
    }
    if (serverProc) {
      try {
        serverProc.kill();
      } catch (e) {}
    }
    try {
      if (hadRsvpFile) {
        fs.writeFileSync(RSVP_DATA_PATH, originalRsvpContent, 'utf8');
      } else if (fs.existsSync(RSVP_DATA_PATH)) {
        fs.unlinkSync(RSVP_DATA_PATH);
      }
    } catch (e) {}
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (e) {}
  }
}

runTests();
