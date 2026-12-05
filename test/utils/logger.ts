import logger from '@wdio/logger'

const wdioLog = logger('solflare')

const shared = globalThis as typeof globalThis & { solflareTestLog?: string[] }
const currentTestLines = (shared.solflareTestLog ??= [])

function remember(level: string, message: string) {
    currentTestLines.push(`${new Date().toISOString()} ${level} ${message}`)
}

export const log = {
    info(message: string) {
        wdioLog.info(message)
        remember('INFO', message)
    },
    warn(message: string) {
        wdioLog.warn(message)
        remember('WARN', message)
    },
    error(message: string) {
        wdioLog.error(message)
        remember('ERROR', message)
    },
}


export function startTestLog() {
    currentTestLines.length = 0
}


export function getTestLog(): string {
    return currentTestLines.join('\n')
}
