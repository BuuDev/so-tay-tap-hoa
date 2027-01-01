// @vitest-environment happy-dom
// Backing up to a file and restoring from one: the questions, the messages, and what reaches the book.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h, ref } from 'vue'
import type { DeliverResult } from '../../../../application/ports'
import type { SyncStatus } from '../../../../composition/sync'
import type { Entry } from '../../../../domain/revenue'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown, deliverFile: vi.fn() }))
vi.mock('../../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))
vi.mock('../../../../infrastructure/browser/files', async (original) => ({
  ...(await original<typeof import('../../../../infrastructure/browser/files')>()),
  deliverFile: fake.deliverFile,
}))

const entry = (id: string, amount: number): Entry => ({ id, date: '2026-03-05', amount, method: 'cash', note: '' })
const MINE = entry('a', 100_000)
const ACCOUNT_LINE = 'Các thay đổi này cũng được lưu trữ trên tài khoản.'

/** `status` null: the app has no account service at all. */
const load = async (status: SyncStatus | null = null, book: Entry[] = [MINE], { waiting = 0, folded = false } = {}) => {
  vi.resetModules()
  const account = status === null || status === 'none' ? null : { id: 'u1', phone: '0912345678' }
  fake.sync = status === null ? null : { account: ref(account), status: ref(status), pendingCount: ref(waiting) }
  const shop = await import('../../../../composition/shop')
  const { toastText } = await import('../../shared/messages.texts')
  // The message as the person reads it.
  const toast = computed(() => shop.toast.value && { ...shop.toast.value, text: toastText(shop.toast.value.text) })
  const store = { ...shop, toast }
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.dismissToast()
  const BackupCard = (await import('./BackupCard.vue')).default
  const AskDialog = (await import('../../shared/AppQuestion.vue')).default
  const Screen = defineComponent({ setup: () => () => [h(BackupCard, { folded }), h(AskDialog)] })
  const wrapper = mount(Screen, { attachTo: document.body })
  const press = async (name: string) => {
    const button = wrapper.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  const asked = () => {
    const sheet = wrapper.getComponent(AskDialog).get<HTMLDialogElement>('dialog')
    return sheet.element.open ? sheet.text().replace(/\s+/g, ' ') : null
  }
  /** Picks a file and waits until the app has answered, with a question or a message. */
  const pick = async (content: string) => {
    const input = wrapper.get<HTMLInputElement>('input[type="file"]')
    const files = [new File([content], 'so.json', { type: 'application/json' })]
    Object.defineProperty(input.element, 'files', { configurable: true, value: files })
    await input.trigger('change')
    await vi.waitFor(async () => {
      await flushPromises()
      expect(asked() !== null || store.toast.value !== null).toBe(true)
    })
  }
  return { store, wrapper, press, asked, pick }
}

const backup = (entries: unknown[]) => JSON.stringify({ app: 'so-doanh-thu', entries })

beforeEach(() => {
  localStorage.clear()
  fake.deliverFile.mockReset()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('restoring from a file that is no backup', () => {
  it.each([
    [
      'not JSON',
      'xin chào',
      'Chưa khôi phục được. Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác.',
    ],
    [
      'empty',
      '',
      'Chưa khôi phục được. Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác.',
    ],
    [
      'other JSON',
      '{"a":1}',
      'Chưa khôi phục được. Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác.',
    ],
    [
      'a backup with a broken second entry',
      backup([entry('b', 1), { ...entry('c', 2), amount: 0 }]),
      'Chưa khôi phục được. Tệp này bị hỏng. Sổ đang có không đổi. Nếu có bản sao lưu khác, hãy chọn tệp đó.',
    ],
  ])('reports it without asking: %s', async (_name, content, text) => {
    const { store, asked, pick } = await load()
    await pick(content)
    expect(asked()).toBeNull()
    expect(store.toast.value).toMatchObject({ kind: 'error', text })
    expect(store.entries.value).toEqual([MINE])
  })
})

describe('the message on screen for a file that is not JSON', () => {
  it.each(['xin chào', '', '{"entries": [', '<html></html>'])('is in the words of the app: %j', async (content) => {
    const { pick } = await load()
    const { BACKUP_TEXTS, FILE_PROBLEMS } = await import('./backup.texts')
    const AppToast = (await import('../../shared/AppToast.vue')).default
    const message = mount(AppToast, { attachTo: document.body })
    await pick(content)
    let technical = ''
    try {
      JSON.parse(content)
    } catch (error) {
      technical = (error as SyntaxError).message
    }
    expect(technical).not.toBe('')
    expect(message.text()).toContain(BACKUP_TEXTS.restoreFailed(FILE_PROBLEMS['not-a-backup']))
    expect(message.text()).not.toContain(technical)
    expect(message.text()).not.toMatch(/JSON|SyntaxError|token/i)
  })
})

describe('restoring from a file without entries', () => {
  const NOTHING = 'Tệp này không có khoản nào nên không khôi phục. Sổ đang có không đổi. Hãy chọn tệp khác.'

  it.each([
    ['nothing else', {}],
    ['closed days', { daysOff: ['2026-03-07'] }],
    ['shop details and notebook totals', { shopName: 'Cô Ba', notebookTotals: { '2026-03': 5 } }],
  ])('says so without asking, and changes nothing: %s', async (_name, details) => {
    const source = await load(null, [])
    source.store.updateSettings(details)
    const file = source.store.backupJson()
    localStorage.clear()
    const { store, asked, pick } = await load()
    const settings = JSON.stringify(store.settings)
    await pick(file)
    expect(asked()).toBeNull()
    expect(store.toast.value).toMatchObject({ kind: 'error', text: NOTHING })
    expect(store.entries.value).toEqual([MINE])
    expect(JSON.stringify(store.settings)).toBe(settings)
  })
})

describe('restoring from a good file', () => {
  const FILE = backup([entry('a', 999_000), entry('b', 200_000), entry('c', 300_000)])

  it.each([
    [1, backup([entry('b', 1)])],
    [3, FILE],
  ])('asks first and says the file holds %i', async (count, content) => {
    const { store, asked, pick } = await load()
    await pick(content)
    expect(asked()).toContain('Khôi phục từ tệp này?')
    expect(asked()).toContain(
      `Tệp có ${count} khoản. Khôi phục là thêm các khoản này vào sổ đang có, không xoá khoản nào. ` +
        'Khoản nào đã sửa hoặc xoá sau khi sao lưu thì trở lại như trong tệp.',
    )
    expect(store.entries.value).toEqual([MINE])
  })
  it('leaves the book alone after "Không"', async () => {
    const { store, press, asked, pick } = await load()
    await pick(FILE)
    await press('Không')
    expect(asked()).toBeNull()
    expect(store.entries.value).toEqual([MINE])
    expect(store.toast.value).toBeNull()
  })
  it('adds to the book after "Khôi phục", the file winning where both have an entry', async () => {
    const { store, press, pick } = await load(null, [MINE, entry('z', 5)])
    await pick(FILE)
    await press('Khôi phục')
    expect(Object.fromEntries(store.entries.value.map((e) => [e.id, e.amount]))).toEqual({
      a: 999_000,
      z: 5,
      b: 200_000,
      c: 300_000,
    })
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: 'Đã khôi phục 3 khoản từ tệp. Sổ đang có 4 khoản.' })
  })
  it('says so when the device cannot save', async () => {
    const { store, press, pick } = await load()
    await pick(FILE)
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    await press('Khôi phục')
    expect(store.entries.value).toEqual([MINE])
    expect(store.toast.value).toMatchObject({
      kind: 'error',
      text: 'Chưa khôi phục được. Không lưu được vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi thử lại.',
    })
  })
  it.each(['synced', 'syncing', 'waiting'] as const)('mentions the account while %s', async (status) => {
    const { asked, pick } = await load(status)
    await pick(FILE)
    expect(asked()).toContain(ACCOUNT_LINE)
  })
  it.each([null, 'none', 'signed-out', 'locked'] as const)('does not mention the account when %s', async (status) => {
    const { asked, pick } = await load(status)
    await pick(FILE)
    expect(asked()).toContain('Tệp có 3 khoản')
    expect(asked()).not.toContain('tài khoản')
  })
})

describe('the message after backing up', () => {
  it.each<[DeliverResult, string, string]>([
    ['shared', 'ok', 'Đã sao lưu sổ. Tệp nằm ở nơi vừa chọn, ví dụ ứng dụng Tệp hoặc Zalo.'],
    ['downloaded', 'ok', 'Đã tải tệp sao lưu vào mục Tải về của máy này. Hãy chép thêm một bản sang nơi khác.'],
    ['failed', 'error', 'Chưa sao lưu được. Sổ vẫn còn trên máy này. Hãy bấm "Sao lưu ra tệp" lần nữa.'],
  ])('has its own words when the file is %s', async (result, kind, text) => {
    fake.deliverFile.mockResolvedValue(result)
    const { store, press } = await load()
    await press('Sao lưu ra tệp')
    expect(store.toast.value).toMatchObject({ kind, text })
    expect(store.settings.lastBackup).toBe(result === 'failed' ? '' : store.today.value)
  })
  it('is not there when the person cancels, and no backup is remembered', async () => {
    fake.deliverFile.mockResolvedValue('cancelled')
    const { store, press } = await load()
    await press('Sao lưu ra tệp')
    expect(store.toast.value).toBeNull()
    expect(store.settings.lastBackup).toBe('')
  })
})

describe('the line about why to back up', () => {
  it.each([
    [null, 'Sổ chỉ lưu trên máy này. Mỗi tháng nên sao lưu một lần'],
    ['none', 'Sổ chỉ lưu trên máy này. Mỗi tháng nên sao lưu một lần'],
    ['synced', 'Sổ đã tự lưu trữ trên tài khoản. Chỉ cần sao lưu ra tệp khi muốn giữ riêng một bản.'],
    ['signed-out', 'Máy này đã đăng xuất nên những gì ghi thêm chỉ mới có trên máy này.'],
    ['locked', 'Tài khoản đang bị khoá nên những gì ghi thêm chỉ mới có trên máy này.'],
  ] as const)('fits the account state %s', async (status, line) => {
    const { wrapper } = await load(status)
    expect(wrapper.text().replace(/\s+/g, ' ')).toContain(line)
  })
  it.each([1, 3])('counts what only this device has: %i', async (waiting) => {
    const { wrapper } = await load('waiting', [MINE], { waiting })
    const text = wrapper.text().replace(/\s+/g, ' ')
    expect(text).toContain(
      `Còn ${waiting} thay đổi chỉ mới có trên máy này, chưa lưu trữ trên tài khoản. Muốn chắc thì sao lưu ra tệp.`,
    )
    expect(text).not.toContain('Sổ đã tự lưu trữ trên tài khoản.')
  })
  it.each([
    ['syncing', 2],
    ['waiting', 0],
  ] as const)('keeps the calm line when %s with %i waiting', async (status, waiting) => {
    const { wrapper } = await load(status, [MINE], { waiting })
    expect(wrapper.text()).toContain('Sổ đã tự lưu trữ trên tài khoản.')
    expect(wrapper.text()).not.toContain('chỉ mới có trên máy này')
  })
  it('says when the last backup was, or that there was none', async () => {
    const { store, wrapper } = await load()
    expect(wrapper.text()).toContain('Chưa sao lưu lần nào.')
    store.updateSettings({ lastBackup: '2026-03-05' })
    await flushPromises()
    expect(wrapper.text()).toContain('Lần sao lưu gần nhất: 05/03/2026.')
    expect(wrapper.text()).not.toContain('Chưa sao lưu lần nào.')
  })
})

describe('the title of the part', () => {
  it('tells how to unfold it, then how to fold it', async () => {
    const { wrapper } = await load('synced', [MINE], { folded: true })
    const details = wrapper.get<HTMLDetailsElement>('details')
    const title = () => wrapper.get('summary').text().replace(/\s+/g, ' ')
    const turn = async (open: boolean) => {
      details.element.open = open
      await details.trigger('toggle')
    }
    expect(details.element.open).toBe(false)
    expect(title()).toBe('Sao lưu và khôi phục sổ Bấm để mở')
    await turn(true)
    expect(title()).toBe('Sao lưu và khôi phục sổ Bấm để thu gọn')
    await turn(false)
    expect(title()).toBe('Sao lưu và khôi phục sổ Bấm để mở')
  })
  it('has no such line when it does not fold', async () => {
    const { wrapper } = await load()
    expect(wrapper.find('details').exists()).toBe(false)
    expect(wrapper.text()).toContain('Sao lưu và khôi phục sổ')
    expect(wrapper.text()).not.toMatch(/Bấm để (mở|thu gọn)/)
  })
})
