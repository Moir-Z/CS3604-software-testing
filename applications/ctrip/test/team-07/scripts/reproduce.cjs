'use strict';
// UI-only regression checks. A requirement violation produces exit code 1.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium, expect } = require('@playwright/test');
const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Missing ${name} value`);
  return args[i + 1];
}
const baseURL = arg('--base-url', 'http://127.0.0.1:3000');
const selectedCase = arg('--case', 'all');
const repetitions = Number(arg('--repeat', '1'));
const output = path.resolve(arg('--out', path.join(__dirname, '..', 'assets')));
if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 20) throw new Error('--repeat must be 1..20');
const b = (scope, name) => scope.getByRole('button', { name, exact: true });
const f = (scope, name) => scope.getByLabel(name, { exact: true });
const r = (scope, name) => scope.getByRole('region', { name, exact: true });
const n = page => page.getByRole('navigation', { name: 'Global navigation', exact: true });
const timerSeconds = text => {
  assert.match(text, /^\d{1,3}:\d{2}(?::\d{2})?$/);
  return text.split(':').map(Number).reduce((value, component) => value * 60 + component, 0);
};
async function openHome(page) {
  await page.goto(baseURL);
  await expect(page.getByRole('heading', { name: 'Ctrip Travel', exact: true })).toBeVisible();
}
async function openSMS(page) {
  await n(page).getByRole('link', { name: 'Log in', exact: true }).click();
  await page.getByRole('link', { name: 'Verification code login', exact: true }).click();
}
async function fillSMS(page) {
  await f(page, 'Mobile number').fill('13800000041');
  await f(page, 'Verification code').fill('123456');
  await page.getByRole('checkbox', { name: 'Agree to terms', exact: true }).check();
}
async function selectDate(page, fieldName, dialogName, date) {
  await f(page, fieldName).click();
  await b(page.getByRole('dialog', { name: dialogName, exact: true }), date).click();
}
const cases = [
  {
    id: 'sms-replay', file: 'white-box-01', requirements: ['REQ-1.4', 'REQ-1.13', 'REQ-1.8'],
    expected: 'A new SMS-login attempt without Send code remains signed out, even if a previous attempt sent a code.',
    async execute(page, screenshot) {
      await openSMS(page);
      await fillSMS(page);
      await b(page, 'Log in').click();
      // Positive control for the rejection branch: never-sent codes are rejected.
      await expect(page.getByRole('alert')).toContainText('Send a verification code first');
      await expect(b(page, 'My account')).toHaveCount(0);
      const initialNoSendRejected = true;
      await b(page, 'Send code').click();
      await expect(b(page, 'Resend code')).toBeVisible();
      await b(page, 'Log in').click();
      await expect(b(page, 'My account')).toBeVisible();
      await b(page, 'My account').hover();
      await page.getByRole('menuitem', { name: 'Log out', exact: true }).click();
      await expect(n(page).getByRole('link', { name: 'Log in', exact: true })).toBeVisible();
      // Reload also verifies that logout persisted. Cookies and storage are never injected.
      await page.reload();
      await expect(n(page).getByRole('link', { name: 'Log in', exact: true })).toBeVisible();
      await openSMS(page);
      await fillSMS(page);
      await expect(b(page, 'Send code')).toBeVisible();
      await expect(b(page, 'Resend code')).toHaveCount(0);
      await screenshot('before');
      await b(page, 'Log in').click();
      await page.waitForFunction(() => document.querySelector('#account-menu-button') || document.querySelector('[role="alert"]'));
      const authenticated = await b(page, 'My account').isVisible();
      return { initialNoSendRejected, secondAttemptSentCode: false, authenticated, mobileFormVisible: await f(page, 'Mobile number').isVisible() };
    },
    check(actual) {
      assert.equal(actual.authenticated, false, 'REQ-1.13 violation: a previous-attempt SMS code authenticated a new unsent attempt');
      assert.equal(actual.mobileFormVisible, true);
    }
  },
  {
    id: 'countdown-reset', file: 'white-box-02', requirements: ['REQ-4.2', 'REQ-4.4'],
    expected: 'Filtering the same unpaid order cannot increase its remaining payment duration.',
    async execute(page, screenshot) {
      await n(page).getByRole('link', { name: 'Log in', exact: true }).click();
      await f(page, 'Account').fill('ctrip_order_read@example.com');
      await f(page, 'Password').fill('Travel1234');
      await page.getByRole('checkbox', { name: 'Agree to terms', exact: true }).check();
      await b(page, 'Log in').click();
      await expect(b(page, 'My account')).toBeVisible();
      await b(page, 'My account').click();
      await page.getByRole('link', { name: 'Orders', exact: true }).click();
      const number = 'CTRIP20260721001';
      const record = r(page, 'Order list').getByRole('listitem', { name: `Record ${number}`, exact: true });
      const timer = record.getByRole('timer', { name: 'Time remaining', exact: true });
      await expect(timer).toBeVisible();
      const initialText = (await timer.innerText()).trim();
      const initialSeconds = timerSeconds(initialText);
      assert.ok(initialSeconds > 15, 'Prerequisite: the seeded unpaid order needs at least 15 seconds remaining');
      // Real elapsed time: no fake clock, intercepted response, database edit or storage injection.
      await expect.poll(async () => timerSeconds((await timer.innerText()).trim()), { timeout: 12000, intervals: [100, 200, 500] }).toBeLessThanOrEqual(initialSeconds - 5);
      const beforeText = (await timer.innerText()).trim();
      await screenshot('before');
      await page.getByRole('tab', { name: 'Pending payment', exact: true }).click();
      await expect(record).toBeVisible();
      const afterText = (await timer.innerText()).trim();
      return { orderNumber: number, initialText, beforeText, afterText, beforeSeconds: timerSeconds(beforeText), afterSeconds: timerSeconds(afterText) };
    },
    check(actual) {
      assert.ok(actual.afterSeconds <= actual.beforeSeconds, `Elapsed-time violation: ${actual.beforeText} increased to ${actual.afterText} after filtering the same order`);
    }
  },
  {
    id: 'return-date', file: 'black-box-01', requirements: ['REQ-2.3'],
    expected: 'Changing departure beyond the selected return must not silently retain an accepted return-before-departure combination.',
    async execute(page, screenshot) {
      await selectDate(page, 'Departure date', 'Select departure date', '2026-07-21');
      await b(page, 'Add return').click();
      await b(page.getByRole('dialog', { name: 'Select return date', exact: true }), '2026-07-25').click();
      await expect(f(page, 'Return date')).toHaveValue('2026-07-25');
      await expect(page.getByText('4 days', { exact: true })).toBeVisible();
      await screenshot('before');
      // The legal UI operation crosses the existing return-date boundary.
      await selectDate(page, 'Departure date', 'Select departure date', '2026-07-26');
      const departure = await f(page, 'Departure date').inputValue();
      const returnDate = await f(page, 'Return date').inputValue();
      const alerts = await page.getByRole('alert').allTextContents();
      const duration = await page.locator('#trip-duration').count() ? await page.locator('#trip-duration').innerText() : '';
      return { departure, returnDate, duration, alerts };
    },
    check(actual) {
      // No particular repair is required: clearing/adjusting the date or showing a
      // validation error are all accepted. The current implementation does none.
      assert.ok(!actual.returnDate || actual.returnDate >= actual.departure || actual.alerts.some(text => text.trim()),
        `Date invariant violation: departure ${actual.departure}, return ${actual.returnDate}, duration ${actual.duration}, no validation alert`);
    }
  }
];
(async () => {
  await fs.mkdir(output, { recursive: true });
  const targets = selectedCase === 'all' ? cases : cases.filter(item => item.id === selectedCase);
  if (!targets.length) throw new Error(`Unknown --case ${selectedCase}`);
  let commit = null;
  try { commit = execFileSync('git', ['-C', path.resolve(__dirname, '../../../../..'), 'rev-parse', 'HEAD'], { encoding: 'utf8', windowsHide: true }).trim(); } catch {}
  const browser = await chromium.launch({ headless: !args.includes('--headed') });
  const report = { generatedAt: new Date().toISOString(), baseURL, commit, node: process.version, playwright: require('@playwright/test/package.json').version, browser: browser.version(), timezone: 'Asia/Shanghai', clock: 'real elapsed time; application business date remains 2026-07-19', results: [] };
  try {
    for (let run = 1; run <= repetitions; run++) {
      for (const item of targets) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'Asia/Shanghai' });
        const page = await context.newPage();
        page.setDefaultTimeout(15000);
        const network = [], pendingResponses = [], pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        page.on('response', response => {
          if (!response.url().endsWith('/api')) return;
          pendingResponses.push((async () => {
            try {
              const request = JSON.parse(response.request().postData());
              const body = await response.json();
              network.push({ action: request.action, status: response.status(), error: body.error || null, returnedUserMobile: body.user?.mobile || null });
            } catch {}
          })());
        });
        const result = { case: item.id, run, requirements: item.requirements, expected: item.expected, network, pageErrors };
        const screenshot = async suffix => {
          if (run === 1) await page.screenshot({ path: path.join(output, `${item.file}-${suffix}.png`), fullPage: true });
        };
        try {
          await openHome(page);
          result.actual = await item.execute(page, screenshot);
          await screenshot('actual');
          result.pageURL = page.url();
          try { item.check(result.actual); result.outcome = 'pass'; }
          catch (error) { result.outcome = 'requirement-violation'; result.assertion = error.message; }
        } catch (error) {
          result.outcome = 'setup-error';
          result.error = error.stack;
          await screenshot('error').catch(() => {});
        } finally {
          await Promise.all(pendingResponses);
          await context.close();
        }
        report.results.push(result);
        console.log(`${result.outcome.toUpperCase()} run=${run} case=${item.id} ${JSON.stringify(result.actual || result.error)}`);
      }
    }
  } finally { await browser.close(); }
  report.summary = { total: report.results.length, passed: report.results.filter(item => item.outcome === 'pass').length, violations: report.results.filter(item => item.outcome === 'requirement-violation').length, setupErrors: report.results.filter(item => item.outcome === 'setup-error').length };
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report.summary));
  process.exitCode = report.summary.setupErrors ? 2 : report.summary.violations ? 1 : 0;
})().catch(error => { console.error(error); process.exitCode = 2; });
