// @vitest-environment happy-dom
// The parts of Settings that are folded away say how to open them, and how to fold them again.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { BACKUP_TEXTS } from './backup/backup.texts'
import { INSTALL_TEXTS } from './installGuide.texts'
import { FOLD_TEXTS, RULES_TEXTS } from './settings.texts'

enableAutoUnmount(afterEach)

// Signed in and stored on the account: only then is the backup one of the folded parts.
vi.mock('../../../composition/sync', () => ({
  sync: { account: ref({ id: 'u1', phone: '0912345678' }), status: ref('synced'), pendingCount: ref(0) },
  AuthError: class extends Error {},
}))

const TITLES = [INSTALL_TEXTS.title, RULES_TEXTS.title, BACKUP_TEXTS.title]

const load = async () => {
  vi.resetModules()
  const wrapper = mount((await import('./SettingsView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const strips = () => wrapper.findAll('summary').filter((s) => TITLES.some((title) => s.text().startsWith(title)))
  const said = () => strips().map((s) => s.text().replace(/\s+/g, ' '))
  const press = async (nth: number) => {
    const strip = strips()[nth]
    if (!strip) throw new Error(`No folded part ${nth}`)
    ;(strip.element as HTMLElement).click()
    // The browser tells of the opening a moment later.
    await new Promise((done) => setTimeout(done))
    await flushPromises()
    return (strip.element.parentElement as HTMLDetailsElement).open
  }
  return { said, press }
}

beforeEach(() => localStorage.clear())

describe('the folded parts', () => {
  const folded = TITLES.map((title) => `${title} ${FOLD_TEXTS.pressToOpen}`)

  it('are three, and each says "Bấm để mở"', async () => {
    expect(FOLD_TEXTS).toEqual({ pressToOpen: 'Bấm để mở', pressToFold: 'Bấm để thu gọn' })
    expect((await load()).said()).toEqual(folded)
  })
  it.each([0, 1, 2])('part %i says "Bấm để thu gọn" while open, and it alone', async (nth) => {
    const { said, press } = await load()
    expect(await press(nth)).toBe(true)
    expect(said()).toEqual(folded.map((text, i) => (i === nth ? `${TITLES[i]} ${FOLD_TEXTS.pressToFold}` : text)))
    expect(await press(nth)).toBe(false)
    expect(said()).toEqual(folded)
  })
})
