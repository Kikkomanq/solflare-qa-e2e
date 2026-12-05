import { existsSync } from 'node:fs'
import inspector from 'node:inspector'

if (existsSync('.env')) {
    process.loadEnvFile('.env')
}

const debugging = inspector.url() !== undefined || !!process.env.VSCODE_INSPECTOR_OPTIONS

export const config: WebdriverIO.Config = {
    runner: 'local',
    tsConfigPath: './tsconfig.json',

    specs: ['./test/specs/**/*.ts'],
    maxInstances: 1,

    capabilities: [{ browserName: 'chrome' }],

    logLevel: 'warn',

    baseUrl: 'https://solflare.com',
    waitforTimeout: 10000,

    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: debugging ? 60 * 60 * 1000 : 60000,
    },

    reporters: ['spec'],

    before: async function () {
        await browser.setWindowSize(1440, 900)
    },
}
