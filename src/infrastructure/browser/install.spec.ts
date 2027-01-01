// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isInstalled, isUninstalledOnIphone } from './install'

const PROPS = ['standalone', 'userAgent', 'platform', 'maxTouchPoints'] as const
type Device = Partial<Record<(typeof PROPS)[number], unknown>>

const device = (props: Device, displayMode = 'browser') => {
  for (const [name, value] of Object.entries(props)) {
    Object.defineProperty(navigator, name, { configurable: true, value })
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.replace(/\s/g, '') === `(display-mode:${displayMode})`,
    media: query,
  }))
}

afterEach(() => {
  for (const name of PROPS) Reflect.deleteProperty(navigator, name)
  vi.unstubAllGlobals()
})

const WEBKIT = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0'
const MAC_UA = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WEBKIT} Safari/605.1.15`
const iphone: Device = {
  userAgent: `Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ${WEBKIT} Mobile/15E148 Safari/604.1`,
  platform: 'iPhone',
  maxTouchPoints: 5,
}
const ipad: Device = {
  userAgent: `Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) ${WEBKIT} Mobile/15E148 Safari/604.1`,
  platform: 'iPad',
  maxTouchPoints: 5,
}
const ipadAsMac: Device = { userAgent: MAC_UA, platform: 'MacIntel', maxTouchPoints: 5 }
const mac: Device = { userAgent: MAC_UA, platform: 'MacIntel', maxTouchPoints: 0 }
const android: Device = {
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
  platform: 'Linux armv8l',
  maxTouchPoints: 5,
}
const windows: Device = {
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  platform: 'Win32',
  maxTouchPoints: 10,
}

describe('R2 isInstalled', () => {
  it.each<[string, unknown, string, boolean]>([
    ['navigator.standalone is true', true, 'browser', true],
    ['the display mode is standalone', undefined, 'standalone', true],
    ['the display mode is standalone and navigator.standalone is false', false, 'standalone', true],
    ['neither says so', undefined, 'browser', false],
    ['navigator.standalone is false', false, 'browser', false],
    ['the display mode is another one', undefined, 'fullscreen', false],
  ])('when %s', (_name, standalone, mode, expected) => {
    device({ standalone }, mode)
    expect(isInstalled()).toBe(expected)
  })
})

describe('R3 isUninstalledOnIphone', () => {
  it.each<[string, Device]>([
    ['an iPhone', iphone],
    ['an iPad', ipad],
    ['an iPad that calls itself a Macintosh', ipadAsMac],
  ])('is true in the browser of %s, and false once installed', (_name, props) => {
    device({ ...props, standalone: false })
    expect(isUninstalledOnIphone()).toBe(true)
    device({ ...props, standalone: true })
    expect(isUninstalledOnIphone()).toBe(false)
    device({ ...props, standalone: false }, 'standalone')
    expect(isUninstalledOnIphone()).toBe(false)
  })
  it.each<[string, Device]>([
    ['a Mac', mac],
    ['a Mac with exactly one touch point', { ...mac, maxTouchPoints: 1 }],
    ['an Android phone', android],
    ['a Windows touch screen', windows],
  ])('is false on %s', (_name, props) => {
    device(props)
    expect(isUninstalledOnIphone()).toBe(false)
  })
})
