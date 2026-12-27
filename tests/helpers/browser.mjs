import { chromium } from 'playwright-core'

/** Launches Chromium: the executable of `MEEKO_CHROME_PATH` when defined, the installed Chrome otherwise. */
export const launchBrowser = () => chromium.launch({ ...(process.env.MEEKO_CHROME_PATH ? { executablePath: process.env.MEEKO_CHROME_PATH } : { channel: 'chrome' }), headless: true })
