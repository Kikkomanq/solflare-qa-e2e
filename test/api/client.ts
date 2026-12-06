import axios, { type AxiosInstance, type AxiosResponse } from 'axios'
import { attachment } from 'allure-js-commons'
import { randomUUID } from 'node:crypto'
import { BASE_URL, REQUEST_TIMEOUT_MS } from './config.ts'

export function createApiClient(authorization?: string | null): AxiosInstance {
    const value = authorization === undefined ? `Bearer ${randomUUID()}` : authorization

    const headers: Record<string, string> = { Accept: 'application/json' }
    if (value !== null) {
        headers.Authorization = value
    }

    const api = axios.create({
        baseURL: BASE_URL,
        timeout: REQUEST_TIMEOUT_MS,
        headers,
        validateStatus: () => true,
    })

    api.interceptors.response.use(attachToReport)
    return api
}

async function attachToReport(res: AxiosResponse): Promise<AxiosResponse> {
    const method = res.config.method?.toUpperCase()
    const details = {
        request: {
            method,
            url: `${res.config.baseURL}${res.config.url}`,
            params: res.config.params,
            body: res.config.data ? JSON.parse(res.config.data) : undefined,
        },
        response: {
            status: res.status,
            body: res.data,
        },
    }
    await attachment(`${method} ${res.config.url} -> ${res.status}`, JSON.stringify(details, null, 2), 'application/json')
    return res
}
