import Decimal from 'decimal.js'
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
