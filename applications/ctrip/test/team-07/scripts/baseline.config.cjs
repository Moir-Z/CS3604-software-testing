'use strict';
const path = require('node:path');
const runtime = path.resolve(__dirname, '../../../../../.local-runtime/team-07');
module.exports = {
  testDir: path.resolve(__dirname, '../../baseline'),
  testMatch: /REQ-(1\.4|1\.8|1\.13|2\.3|2\.7|2\.8|2\.12|3\.5|3\.9|4\.2|8\.3|9\.2|9\.3)\.spec\.ts/,
  use: { baseURL: process.env.BASE_URL || 'http://127.0.0.1:3000', headless: true, timezoneId: 'Asia/Shanghai' },
  workers: 1,
  retries: 0,
  timeout: 30000,
  reporter: [['line'], ['json', { outputFile: path.join(runtime, 'integrated-baseline-results.json') }]],
  outputDir: path.join(runtime, 'baseline-test-results')
};
