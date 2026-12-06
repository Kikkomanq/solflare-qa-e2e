import { expect } from 'chai'
import { createApiClient } from '../client.ts'
import { ADDRESSES, TOLERANCE } from '../config.ts'
import { balancesBody, getTokens, postBalances } from '../endpoints.ts'
import { crossRequestTolerance } from '../money.ts'
import { BalancesResponseSchema, TokensResponseSchema, ValidationErrorSchema } from '../schemas.ts'

describe('POST /v2/portfolio/balances', () => {
    const api = createApiClient()

    describe('Scenario 2: net worth validation', () => {
        it('net worth == sum of wallet values (balances endpoint only)', async () => {
            const res = await postBalances(api, balancesBody(ADDRESSES))
            expect(res.status).to.equal(200)

            const body = BalancesResponseSchema.parse(res.data)
            const returnedWallets = body.data.map((wallet) => wallet.publicKey)
            expect(returnedWallets).to.have.members([...ADDRESSES])

            let walletsSum = 0
            for (const wallet of body.data) {
                walletsSum += wallet.value
            }
            expect(walletsSum).to.be.closeTo(body.netWorth, TOLERANCE.SAME_RESPONSE)
        })

        it('net worth == sum of the tokens endpoint totals (Scenario 1)', async () => {
            const [balancesRes, ...tokensResponses] = await Promise.all([
                postBalances(api, balancesBody(ADDRESSES)),
                ...ADDRESSES.map((address) => getTokens(api, address, 'mainnet')),
            ])

            const netWorth = BalancesResponseSchema.parse(balancesRes.data).netWorth

            let tokensTotal = 0
            for (const tokensRes of tokensResponses) {
                tokensTotal += TokensResponseSchema.parse(tokensRes.data).value.total
            }

            expect(netWorth).to.be.closeTo(tokensTotal, crossRequestTolerance(tokensTotal))
        })
    })

    describe('negative cases', () => {
        it('rejects a missing pubkeys field with 400', async () => {
            const body = balancesBody(ADDRESSES)
            delete body.pubkeys

            const res = await postBalances(api, body)
            expect(res.status).to.equal(400)
            expect(ValidationErrorSchema.parse(res.data).message).to.contain('pubkeys')
        })

        it('rejects an unsupported currency with 422', async () => {
            const res = await postBalances(api, balancesBody(ADDRESSES, { currency: 'xyz' }))
            expect(res.status).to.equal(422)
            expect(res.data.error).to.match(/unsupported currency/i)
        })
    })
})
