import axios, { type AxiosInstance } from 'axios'
import { randomUUID } from 'node:crypto'
import { BASE_URL, REQUEST_TIMEOUT_MS } from './config.ts'

export function createApiClient(authorization?: string | null): AxiosInstance {
    const value = authorization === undefined ? `Bearer ${randomUUID()}` : authorization

    const headers: Record<string, string> = { Accept: 'application/json' }
    if (value !== null) {
        headers.Authorization = value
    }

    return axios.create({
        baseURL: BASE_URL,
        timeout: REQUEST_TIMEOUT_MS,
        headers,
        validateStatus: () => true,
    })
}
