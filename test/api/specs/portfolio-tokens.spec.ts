import { expect } from 'chai'
import { createApiClient } from '../client.ts'
import { ADDRESSES, TOLERANCE } from '../config.ts'
import { getTokens } from '../endpoints.ts'
import { sumTokenValues } from '../money.ts'
import { TokensResponseSchema, ValidationErrorSchema } from '../schemas.ts'

describe('GET /v3/portfolio/tokens/{address}', () => {
    const api = createApiClient()

    describe('Scenario 1: total portfolio value validation', () => {
        for (const address of ADDRESSES) {
            it(`total value is correct for ${address}`, async () => {
                const res = await getTokens(api, address, 'mainnet')
                expect(res.status).to.equal(200)

                const body = TokensResponseSchema.parse(res.data)
                const total = body.value.total

                const calculated = sumTokenValues(body.tokens).toNumber()
                expect(calculated).to.be.closeTo(total, TOLERANCE.SAME_RESPONSE)

                const parts = body.tokensValue.total + body.stocksValue.total
                expect(parts).to.be.closeTo(total, TOLERANCE.SAME_RESPONSE)
            })
        }
    })

    describe('negative cases', () => {
        it('rejects a request with no Authorization header (403)', async () => {
            const res = await getTokens(createApiClient(null), ADDRESSES[0], 'mainnet')
            expect(res.status).to.equal(403)
        })

        it('rejects a Bearer value that is not a uuid4 (403)', async () => {
            const res = await getTokens(createApiClient('Bearer not-a-uuid'), ADDRESSES[0], 'mainnet')
            expect(res.status).to.equal(403)
        })

        it('rejects an invalid address with 400', async () => {
            const res = await getTokens(api, 'notAnAddress', 'mainnet')
            expect(res.status).to.equal(400)
            const error = ValidationErrorSchema.parse(res.data)
            expect(error.message).to.match(/invalid public key/i)
        })

        it('rejects an unknown network with 400', async () => {
            const res = await getTokens(api, ADDRESSES[0], 'notanetwork')
            expect(res.status).to.equal(400)
            const error = ValidationErrorSchema.parse(res.data)
            expect(error.message).to.contain('network')
        })
    })
})
