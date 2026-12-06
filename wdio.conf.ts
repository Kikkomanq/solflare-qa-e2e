import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import inspector from 'node:inspector'
import { resolve } from 'node:path'
import allure from '@wdio/allure-reporter'
import { log, startTestLog, getTestLog } from './test/utils/logger.ts'
import { MUTATIONS } from './test/utils/mutations.ts'

if (existsSync('.env')) {
    process.loadEnvFile('.env')
}

if (process.argv.includes('--ci')) {
    process.env.CI = 'true'
}

if (!process.env.WDIO_WORKER_ID) {
    rmSync('logs', { recursive: true, force: true })
}

function cliOption(name: string): string | undefined {
    const prefix = `--${name}=`
    const found = process.argv.find((arg) => arg.startsWith(prefix))
    return found?.slice(prefix.length)
}

const browserName = cliOption('browser') ?? 'chrome'
const headless = process.argv.includes('--headless')

const mutation = cliOption('mutation')
if (mutation) {
    if (!MUTATIONS[mutation]) {
        throw new Error(`Unknown --mutation=${mutation}. Available: ${Object.keys(MUTATIONS).join(', ')}`)
    }
    process.env.MUTATION = mutation
}


const browserCapabilities: Record<string, WebdriverIO.Capabilities> = {
    chrome: {
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: headless ? ['--headless=new'] : [],
        },
    },
    firefox: {
        browserName: 'firefox',
        browserVersion: 'stable',
        'moz:firefoxOptions': {
            args: headless ? ['-headless'] : [],
        },
    },
}

const capabilities = browserCapabilities[browserName]
if (!capabilities) {
    const supported = Object.keys(browserCapabilities).join(', ')
    throw new Error(`Unknown --browser=${browserName}. Supported: ${supported}`)
}

const debugging = inspector.url() !== undefined || !!process.env.VSCODE_INSPECTOR_OPTIONS

export const config: WebdriverIO.Config = {
    runner: 'local',
    tsConfigPath: './tsconfig.json',

    specs: ['./test/specs/**/*.ts'],
    maxInstances: 1,

    capabilities: [capabilities],

    logLevel: 'warn',
    logLevels: {
        solflare: 'info',
        geckodriver: 'error',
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
        log.info(`Browser: ${browserName}, ${headless ? 'headless' : 'headed (visible window)'}`)
    },

    before: async function () {
        await browser.setWindowSize(1440, 900)
    },

    beforeTest: async function (test) {
        await allure.addEpic('UI tests')
        await allure.addTag('@smoke')
        await allure.addTag('@prod')
        startTestLog()
        log.info(`===== START: ${test.title} =====`)
    },

    afterTest: async function (test, _context, result) {
        const status = result.passed ? 'PASSED' : 'FAILED'
        log.info(`===== ${status}: ${test.title} (${result.duration} ms) =====`)
        allure.addAttachment('Test log', getTestLog(), 'text/plain')

        if (result.passed) return

        mkdirSync('./artifacts', { recursive: true })
        const fileName = test.title.replace(/[^a-z0-9]+/gi, '_')

        await browser.saveScreenshot(`./artifacts/${fileName}.png`)

        const html = await browser.getPageSource()
        writeFileSync(`./artifacts/${fileName}.html`, html)
        allure.addAttachment('Page HTML', html, 'text/html')
    },
}
