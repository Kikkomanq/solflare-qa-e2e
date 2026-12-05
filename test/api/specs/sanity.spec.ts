import { expect } from 'chai'
import { ADDRESSES, BASE_URL, REQUEST_TIMEOUT_MS } from '../config.ts'


describe('API start', () => {
    it('the tokens endpoint answers (403 without an Authorization header)', async () => {
        const res = await fetch(`${BASE_URL}/v3/portfolio/tokens/${ADDRESSES[0]}`, {
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        })
        expect(res.status).to.equal(403)
    })
})
