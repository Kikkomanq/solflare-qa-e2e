import Decimal from 'decimal.js'
import { TOLERANCE } from './config.ts'
import type { Token } from './schemas.ts'

export function tokenValue(token: Token): Decimal {
    if (token.price == null) {
        return new Decimal(0)
    }
    return new Decimal(token.price.price).times(token.totalUiAmount)
}

export function sumTokenValues(tokens: Token[]): Decimal {
    let total = new Decimal(0)
    for (const token of tokens) {
        total = total.plus(tokenValue(token))
    }
    return total
}

export function crossRequestTolerance(expected: number): number {
    return Math.max(TOLERANCE.CROSS_REQUEST_ABS, Math.abs(expected) * TOLERANCE.CROSS_REQUEST_REL)
}
