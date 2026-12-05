import { randomUUID } from 'node:crypto'
import { log } from '../utils/logger.ts'

function getTestPassword(): string {
    const fromEnv = process.env.TEST_PASSWORD
    if (fromEnv) {
        return fromEnv
    }

    log.warn('TEST_PASSWORD not set (no .env?) - using a random password for this run')
    return `Qa!${randomUUID().replaceAll('-', '').slice(0, 12)}`
}

export const TEST_PASSWORD = getTestPassword()
