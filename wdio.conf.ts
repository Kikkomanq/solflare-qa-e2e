import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import inspector from 'node:inspector'
import { resolve } from 'node:path'
import allure from '@wdio/allure-reporter'
import { log, startTestLog, getTestLog } from './test/utils/logger.ts'

if (existsSync('.env')) {
    process.loadEnvFile('.env')
}

if (process.argv.includes('--ci')) {
    process.env.CI = 'true'
}

if (!process.env.WDIO_WORKER_ID) {
    rmSync('logs', { recursive: true, force: true })
}

const debugging = inspector.url() !== undefined || !!process.env.VSCODE_INSPECTOR_OPTIONS

export const config: WebdriverIO.Config = {
    runner: 'local',
    tsConfigPath: './tsconfig.json',

    specs: ['./test/specs/**/*.ts'],
    maxInstances: 1,

    capabilities: [{ browserName: 'chrome' }],

    logLevel: 'warn',
    logLevels: {
        solflare: 'info',
    },

    outputDir: process.env.CI ? resolve('logs') : undefined,

    baseUrl: 'https://solflare.com',
    waitforTimeout: 10000,

    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: debugging ? 60 * 60 * 1000 : 60000,
    },

    reporters: [
        'spec',
        ['allure', {
            outputDir: 'allure-results',
            disableWebdriverStepsReporting: true,
        }],
    ],

    onPrepare: function () {
        rmSync('allure-results', { recursive: true, force: true })
    },

    before: async function () {
        await browser.setWindowSize(1440, 900)
    },

    beforeTest: function (test) {
        startTestLog()
        log.info(`===== START: ${test.title} =====`)
    },

    afterTest: async function (test, _context, result) {
        const status = result.passed ? 'PASSED' : 'FAILED'
        log.info(`===== ${status}: ${test.title} (${result.duration} ms) =====`)

        if (result.passed) return

        mkdirSync('./artifacts', { recursive: true })
        const fileName = test.title.replace(/[^a-z0-9]+/gi, '_')

        await browser.saveScreenshot(`./artifacts/${fileName}.png`)

        const html = await browser.getPageSource()
        writeFileSync(`./artifacts/${fileName}.html`, html)
        allure.addAttachment('Page HTML', html, 'text/html')

        allure.addAttachment('Test log', getTestLog(), 'text/plain')
    },
}
