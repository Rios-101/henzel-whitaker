import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const directory = mkdtempSync(path.join(tmpdir(), 'hw-showcase-'));
const databasePath = path.join(directory, 'must-not-exist', 'site.db');
process.env.HW_SHOWCASE_TEST_DATABASE = databasePath;
export default defineConfig({
  testDir: './tests/showcase',
  workers: 1,
  timeout: 45000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3200',
    viewport: { width: 1440, height: 1000 },
    launchOptions: {
      executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    },
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      'node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3200',
    url: 'http://127.0.0.1:3200',
    timeout: 120000,
    reuseExistingServer: false,
    env: {
      VERCEL: '1',
      SITE_MODE: '',
      DATABASE_PATH: databasePath,
      NEXT_BUILD_DIR: '.next-showcase',
    },
  },
});
