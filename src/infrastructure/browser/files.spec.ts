// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { deliverFile } from './files'

const device = (installed: boolean, share: () => Promise<void>) => {
  const shared = vi.fn(share)
  const props: Record<string, unknown> = { standalone: installed, canShare: () => true, share: shared }
  for (const [name, value] of Object.entries(props)) {
    Object.defineProperty(navigator, name, { configurable: true, value })
  }
  return shared
}
const fail = (error: unknown) => () => Promise.reject(error)
const send = () => deliverFile('so.json', '{}', 'application/json', 'Sổ')

let download: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
})
afterEach(() => {
  for (const name of ['standalone', 'canShare', 'share']) Reflect.deleteProperty(navigator, name)
  vi.restoreAllMocks()
})

describe('R4 deliverFile', () => {
  it.each([true, false])('shares without downloading (installed: %s)', async (installed) => {
    const share = device(installed, async () => {})
    expect(await send()).toBe('shared')
    expect(share).toHaveBeenCalledTimes(1)
    expect(download).not.toHaveBeenCalled()
  })
  it.each([true, false])('is cancelled when the person closes the share sheet (installed: %s)', async (installed) => {
    device(installed, fail(new DOMException('closed', 'AbortError')))
    expect(await send()).toBe('cancelled')
    expect(download).not.toHaveBeenCalled()
  })
  it.each([new DOMException('no', 'NotAllowedError'), new TypeError('broken')])(
    'fails without a download in the installed app: %s',
    async (error) => {
      device(true, fail(error))
      expect(await send()).toBe('failed')
      expect(download).not.toHaveBeenCalled()
    },
  )
  it.each([new DOMException('no', 'NotAllowedError'), new TypeError('broken')])(
    'downloads instead in a browser tab: %s',
    async (error) => {
      device(false, fail(error))
      expect(await send()).toBe('downloaded')
      expect(download).toHaveBeenCalledTimes(1)
    },
  )
})
