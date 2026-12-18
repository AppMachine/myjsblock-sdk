import callRemoteFunction from '../callRemoteFunction'
import { DEFAULT_TIMEOUT, MessageApiErrors } from '../addMessageListener'
import postMessage from '../postMessage'
import BridgeFunction from '../../types/BridgeFunction'
import Mock = jest.Mock

type Listener = (event: { data: string }) => void

const mockListeners = new Set<Listener>()

jest.mock('../messageApi', () => ({
  __esModule: true,
  isInAppWebView: true,
  default: {
    addEventListener: (_type: string, listener: Listener) => mockListeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => mockListeners.delete(listener),
  },
}))

jest.mock('../postMessage', () => ({
  __esModule: true,
  default: jest.fn(),
}))

const respond = (response: object) => {
  const { id } = (postMessage as Mock).mock.calls[0][0]
  const data = JSON.stringify({ requestId: id, ...response })
  mockListeners.forEach((listener) => listener({ data }))
}

describe('callRemoteFunction', () => {
  beforeAll(() => {
    Object.assign(globalThis, { __packageVersion: 'test' })
  })

  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(console, 'debug').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
    jest.clearAllMocks()
    mockListeners.clear()
  })

  it('posts the function name and arguments', () => {
    callRemoteFunction(BridgeFunction.saveFile, { fileName: 'a.pdf' })

    expect(postMessage).toHaveBeenCalledWith(expect.objectContaining({
      functionName: BridgeFunction.saveFile,
      arguments: { fileName: 'a.pdf' },
      version: 'test',
    }))
  })

  it('resolves with the value the App returns', async () => {
    const result = callRemoteFunction(BridgeFunction.saveFile)

    respond({ value: 'downloads' })

    await expect(result).resolves.toBe('downloads')
    expect(mockListeners.size).toBe(0)
  })

  it('rejects with the upper-cased error code', async () => {
    const result = callRemoteFunction(BridgeFunction.saveFile)

    respond({ error: 'operation_cancelled', message: 'Cancelled' })

    await expect(result).rejects.toMatchObject({ name: 'OPERATION_CANCELLED', message: 'Cancelled' })
  })

  it('times out after the default timeout', async () => {
    const result = callRemoteFunction(BridgeFunction.pickImage)

    jest.advanceTimersByTime(DEFAULT_TIMEOUT)

    await expect(result).rejects.toMatchObject({ name: MessageApiErrors.TIMEOUT_EXCEEDED })
    expect(mockListeners.size).toBe(0)
  })

  it('times out after a custom timeout', async () => {
    const result = callRemoteFunction(BridgeFunction.pickImage, undefined, { timeout: 500 })

    jest.advanceTimersByTime(500)

    await expect(result).rejects.toMatchObject({ name: MessageApiErrors.TIMEOUT_EXCEEDED })
  })

  it('waits for the App without a timeout when timeout is null', async () => {
    const result = callRemoteFunction(BridgeFunction.shareFile, undefined, { timeout: null })

    expect(jest.getTimerCount()).toBe(0)
    jest.advanceTimersByTime(10 * 60 * 1000)

    respond({ value: null })

    await expect(result).resolves.toBeNull()
    expect(mockListeners.size).toBe(0)
  })
})
