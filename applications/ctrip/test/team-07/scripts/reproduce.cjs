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
async function passwordLogin(page, account) {
  await n(page).getByRole('link', { name: 'Log in', exact: true }).click();
  await f(page, 'Account').fill(account);
  await f(page, 'Password').fill('Travel1234');
  await page.getByRole('checkbox', { name: 'Agree to terms', exact: true }).check();
  await b(page, 'Log in').click();
  await expect(b(page, 'My account')).toBeVisible();
}
async function searchDefault(page) {
  await b(page, 'Search flights').click();
  await expect(page.getByRole('heading', { name: 'Flight results', exact: true })).toBeVisible();
}
async function openDefaultBooking(page) {
  await searchDefault(page);
  const flight = r(page, 'Flight list').getByRole('listitem', { name: 'Flight JD5162', exact: true });
  await b(flight, 'Show fares').click();
  await b(flight.getByRole('group', { name: 'Economy fare', exact: true }), 'Book').click();
  await expect(page.getByRole('heading', { name: 'Book flight', exact: true })).toBeVisible();
}
async function openAirportDirectory(page) {
  await b(page, 'More services').click();
  await b(page, 'Airport guide').click();
  await expect(page.getByRole('heading', { name: 'Airport guide', exact: true })).toBeVisible();
  await b(r(page, 'Domestic airports'), 'C').click();
}
async function openPendingVouchers(page) {
  await b(page, 'More services').click();
  await b(page, 'Reimbursement vouchers').click();
  await page.getByRole('tab', { name: 'Pending', exact: true }).click();
  await expect(r(page, 'Pending vouchers')).toBeVisible();
}
const cases = [
  {
    id: 'stale-booking-date', file: 'stale-booking-date', requirements: ['REQ-2.7', 'REQ-2.12'],
    expected: 'Booking an already displayed fare must preserve that fare record identity, including its date.',
    async execute(page, screenshot) {
      await searchDefault(page);
      await selectDate(page, 'Departure date', 'Select departure date', '2026-07-22');
      await b(page, 'Update results').click();
      await expect(f(page, 'Departure date')).toHaveValue('2026-07-22');
      await expect(r(page, 'Flight list').getByRole('listitem')).toHaveCount(1);
      const controlFlights = await r(page, 'Flight list').getByRole('listitem').evaluateAll(items => items.map(item => item.getAttribute('aria-label')));
      assert.deepEqual(controlFlights, ['Flight CZ3401']);
      await screenshot('control');
      await page.getByRole('link', { name: 'Home', exact: true }).click();
      await searchDefault(page);
      const flight = r(page, 'Flight list').getByRole('listitem', { name: 'Flight JD5162', exact: true });
      await b(flight, 'Show fares').click();
      await selectDate(page, 'Departure date', 'Select departure date', '2026-07-22');
      const displayedResultsDate = await page.locator('#page .page-subtitle').innerText();
      const editedDate = await f(page, 'Departure date').inputValue();
      await screenshot('before');
      await b(flight.getByRole('group', { name: 'Economy fare', exact: true }), 'Book').click();
      await expect(page.getByRole('heading', { name: 'Book flight', exact: true })).toBeVisible();
      const bookingLabel = await page.locator('#page .page-subtitle').innerText();
      return { controlFlights, displayedResultsDate, editedDate, bookingLabel, bookingDate: new URL(page.url().split('#')[1], baseURL).searchParams.get('date') };
    },
    check(actual) {
      assert.equal(actual.bookingDate, '2026-07-21', `Selected July-21 JD5162 fare was booked as ${actual.bookingLabel}`);
    }
  },
  {
    id: 'monthly-past-date', file: 'monthly-past-date', requirements: ['REQ-2.3', 'REQ-2.8'],
    expected: 'The July-18 date disabled before the July-19 business day must also be unavailable in Monthly fares.',
    async execute(page, screenshot) {
      await f(page, 'Departure date').click();
      const homePast = b(page.getByRole('dialog', { name: 'Select departure date', exact: true }), '2026-07-18');
      await expect(homePast).toBeDisabled();
      await screenshot('control');
      await b(page, 'Close date picker').click();
      await searchDefault(page);
      await b(page, 'More dates').click();
      const monthly = page.getByRole('dialog', { name: 'Monthly fares', exact: true });
      const past = b(monthly, '2026-07-18');
      const monthlyPastEnabled = await past.isEnabled();
      await screenshot('before');
      if (monthlyPastEnabled) {
        await past.click();
        await expect(f(page, 'Departure date')).toHaveValue('2026-07-18');
      }
      return { homePastDisabled: true, monthlyPastEnabled, selectedDeparture: await f(page, 'Departure date').inputValue(), resultText: await page.locator('#page').innerText() };
    },
    check(actual) { assert.equal(actual.monthlyPastEnabled, false, 'Monthly fares exposes an enabled past date rejected by the homepage calendar'); }
  },
  {
    id: 'airport-misrouting', file: 'airport-misrouting', captureActualInside: true, requirements: ['REQ-9.2', 'REQ-9.3'],
    expected: 'A city airport link should not open the airport identity of a different city; this oracle derives from link semantics.',
    async execute(page, screenshot) {
      await openAirportDirectory(page);
      await r(page, 'Domestic airports').getByRole('link', { name: 'Chengdu', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Chengdu Tianfu Airport', exact: true })).toBeVisible();
      await screenshot('control');
      const observations = [];
      for (const city of ['Chongqing', 'Changchun']) {
        await page.getByRole('link', { name: 'Airport guide', exact: true }).click();
        await b(r(page, 'Domestic airports'), 'C').click();
        const cityLink = r(page, 'Domestic airports').getByRole('link', { name: city, exact: true });
        const target = await cityLink.getAttribute('href');
        if (city === 'Chongqing') await screenshot('before');
        await cityLink.click();
        await expect(r(page, 'Airport overview')).toBeVisible();
        const location = await r(page, 'Airport overview').locator('.airport-fact').filter({ hasText: 'Location' }).locator('strong').innerText();
        const heading = await page.locator('#page h1').innerText();
        observations.push({ clickedCity: city, target, location, heading, url: page.url() });
        await screenshot(city === 'Chongqing' ? 'actual' : 'changchun');
      }
      return { controlCity: 'Chengdu', observations, oracleQualification: 'REQ-9.2 names links; unlisted Chongqing/Changchun airport details are not specified. City identity is inferred from the link label.' };
    },
    check(actual) { for (const item of actual.observations) assert.equal(item.location, item.clickedCity, `${item.clickedCity} link opened ${item.heading} in ${item.location}`); }
  },
  {
    id: 'contact-feedback', file: 'contact-feedback', requirements: ['REQ-3.5', 'REQ-3.8'],
    expected: 'Invalid contact-phone feedback belongs in the named Contact information validation region.',
    async execute(page, screenshot) {
      await passwordLogin(page, 'ctrip_user@example.com');
      await openDefaultBooking(page);
      await expect(f(page, 'Contact mobile')).toHaveValue('13800000010');
      await f(r(page, 'Passenger details'), 'Full name').fill('Wang Wu');
      await f(r(page, 'Passenger details'), 'ID number').fill('110101199001011237');
      await f(page, 'Contact mobile').fill('13800000014');
      await f(r(page, 'Passenger details'), 'Full name').focus();
      await expect(r(page, 'Contact information').getByRole('alert')).toHaveCount(0);
      await f(page, 'Contact mobile').fill('1380000001');
      await page.getByRole('checkbox', { name: 'Agree to booking terms', exact: true }).check();
      await screenshot('before');
      await b(page, 'Submit order').click();
      await expect(page.getByRole('heading', { name: 'Book flight', exact: true })).toBeVisible();
      await expect(page.getByRole('alert')).toContainText('Enter a valid contact mobile number');
      await screenshot('contact-region', r(page, 'Contact information'));
      await screenshot('submit-region', page.locator('#submit-alert-host').locator('..'));
      return { enteredMobile: await f(page, 'Contact mobile').inputValue(), contactAlerts: await r(page, 'Contact information').getByRole('alert').allTextContents(), passengerAlerts: await r(page, 'Passenger details').getByRole('alert').allTextContents(), globalAlerts: await page.getByRole('alert').allTextContents(), submitAreaFeedback: await page.locator('#submit-alert-host').innerText() };
    },
    check(actual) { assert.ok(actual.contactAlerts.some(text => text.includes('contact mobile')), 'Contact validation feedback appeared outside the named Contact information region'); }
  },
  {
    id: 'paid-voucher', file: 'paid-voucher', requirements: ['REQ-8.3', 'REQ-3.9'],
    expected: 'A current-owner newly paid JD5162 order without a voucher application should be listed with the equivalent eligible seed order.',
    async execute(page, screenshot) {
      await passwordLogin(page, 'ctrip_voucher_pending@example.com');
      await openPendingVouchers(page);
      const seedNumber = 'CTRIP20260721005';
      await expect(r(page, 'Pending vouchers')).toContainText(seedNumber);
      await screenshot('control');
      await page.getByRole('link', { name: 'Home', exact: true }).click();
      await openDefaultBooking(page);
      await f(r(page, 'Passenger details'), 'Full name').fill('Wang Wu');
      await f(r(page, 'Passenger details'), 'ID number').fill('110101199001011237');
      await f(page, 'Contact mobile').fill('13800000014');
      await page.getByRole('checkbox', { name: 'Agree to booking terms', exact: true }).check();
      await b(page, 'Submit order').click();
      await expect(page.getByRole('heading', { name: 'Payment', exact: true })).toBeVisible();
      const createdNumber = decodeURIComponent(page.url().split('/').at(-1));
      await page.getByRole('radio', { name: 'Alipay', exact: true }).check();
      await b(page, 'Pay now').click();
      await expect(page.getByRole('status').filter({ hasText: 'Payment successful' })).toBeVisible();
      await expect(page.locator('#page')).toContainText(createdNumber);
      await screenshot('before');
      await openPendingVouchers(page);
      const initiallyListed = (await r(page, 'Pending vouchers').innerText()).includes(createdNumber);
      const more = b(page, 'View more orders from the past year');
      if (await more.isVisible()) await more.click();
      const pendingText = await r(page, 'Pending vouchers').innerText();
      return { seedNumber, createdNumber, paymentStatus: 'Payment successful', initiallyListed, listedAfterHistory: pendingText.includes(createdNumber), seedListed: pendingText.includes(seedNumber), pendingText };
    },
    check(actual) { assert.ok(actual.initiallyListed && actual.listedAfterHistory, `Paid order ${actual.createdNumber} missing from Pending vouchers; seed ${actual.seedNumber} is present`); }
  },
  {
    id: 'sms-replay', file: 'sms-replay', requirements: ['REQ-1.4', 'REQ-1.13', 'REQ-1.8'],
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
      if (authenticated) await expect(page.getByRole('heading', { name: 'Ctrip Travel', exact: true })).toBeVisible();
      return { initialNoSendRejected, secondAttemptSentCode: false, authenticated, mobileFormVisible: await f(page, 'Mobile number').isVisible() };
    },
    check(actual) {
      assert.equal(actual.authenticated, false, 'REQ-1.13 violation: a previous-attempt SMS code authenticated a new unsent attempt');
      assert.equal(actual.mobileFormVisible, true);
    }
  },
  {
    id: 'countdown-reset', file: 'countdown-reset', requirements: ['REQ-4.2', 'REQ-4.4'],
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
    id: 'return-date', file: 'return-date', requirements: ['REQ-2.3'],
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
        const screenshot = async (suffix, locator = null) => {
          if (run === 1) {
            const imagePath = path.join(output, `${item.file}-${suffix}.png`);
            if (locator) {
              await locator.evaluate(element => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
              await locator.screenshot({ path: imagePath, animations: 'disabled' });
            }
            else await page.screenshot({ path: imagePath, fullPage: true, animations: 'disabled' });
          }
        };
        try {
          await openHome(page);
          result.actual = await item.execute(page, screenshot);
          if (!item.captureActualInside) await screenshot('actual');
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
  await fs.writeFile(path.join(output, 'integrated-results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report.summary));
  process.exitCode = report.summary.setupErrors ? 2 : report.summary.violations ? 1 : 0;
})().catch(error => { console.error(error); process.exitCode = 2; });
