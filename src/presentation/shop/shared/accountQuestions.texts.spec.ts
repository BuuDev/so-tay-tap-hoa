// The questions before an account takes over this device, as the person reads them (bang-tu.md, D and H).
import { describe, expect, it } from 'vitest'
import type { AccountQuestion } from '../../../composition/shop'
import { QUESTION_NO, questionText } from './accountQuestions.texts'

const about = { phone: '0912345678', previousPhone: '0987654321', count: 12 }
const CODES: Record<AccountQuestion['code'], true> = { join: true, rejoin: true, switch: true }
const ask = (code: AccountQuestion['code'], over: Partial<AccountQuestion> = {}) =>
  questionText({ code, ...about, ...over })

describe('the questions about the book and the account', () => {
  it.each(Object.keys(CODES) as AccountQuestion['code'][])('%s has a title, a text and a button', (code) => {
    const { title, text, yes, no } = ask(code)
    for (const words of [title, text, yes]) expect(words.trim()).not.toBe('')
    expect(text).toContain('0912345678')
    expect(no ?? QUESTION_NO).toBe('Không')
    expect(`${title} ${text}`.normalize('NFC')).not.toMatch(/tiệm|cất|đồng bộ|undefined/i)
  })
  it('join says how many entries are added', () => {
    expect(ask('join').text).toContain('12 khoản')
    expect(ask('join')).toMatchObject({ title: 'Thêm sổ trên máy này vào tài khoản?', yes: 'Thêm vào tài khoản' })
  })
  it('rejoin says the account is a new one, and that "Không" leaves the book as it is', () => {
    expect(ask('rejoin')).toMatchObject({
      title: 'Thêm sổ trên máy này vào tài khoản mới?',
      text: 'Số 0912345678 nay là một tài khoản mới. Máy này còn giữ 12 khoản đã ghi khi dùng tài khoản cũ. Các khoản này sẽ được thêm vào tài khoản mới và không tách ra lại được. Bấm "Không" thì sổ vẫn còn nguyên trên máy này.',
      yes: 'Thêm vào tài khoản',
    })
  })
  it('switch names both numbers, and is marked as dangerous', () => {
    expect(ask('switch').text).toContain('0987654321')
    expect(ask('switch').danger).toBe(true)
  })
  it('leaves the question of a screen in its own words', () => {
    const own = { title: 'Xoá khoản này?', text: '250.000 đ', yes: 'Xoá' }
    expect(questionText(own)).toEqual(own)
  })
})

describe('the questions when an account has no phone number', () => {
  const OLD = '0987654321'
  const NEW = '0912345678'
  const OF_OLD = `Máy này đang giữ sổ của số điện thoại ${OLD}. Sổ này đã lưu trữ xong trên tài khoản đó.`
  const OF_OTHER = 'Máy này đang giữ sổ của tài khoản khác. Sổ này đã lưu trữ xong trên tài khoản đó.'
  const TO_NEW = `Đổi xong, máy chỉ hiện sổ của số ${NEW}.`
  const TO_ENTERED = 'Đổi xong, máy chỉ hiện sổ của tài khoản vừa đăng nhập.'
  const BACK_TO_OLD = `Muốn xem lại sổ cũ phải đăng nhập lại số ${OLD} và nhớ mật khẩu.`
  const BACK_TO_OTHER =
    'Muốn xem lại sổ cũ phải liên hệ người quản trị để thêm số điện thoại cho tài khoản cũ, rồi đăng nhập lại.'
  const BY_PHONE = 'Đổi sang sổ của số điện thoại khác?'
  const BY_ACCOUNT = 'Đổi sang sổ của tài khoản khác?'
  const expectWhole = (words: string) => expect(words).not.toMatch(/\s[.,?]|\s{2}|undefined|null/)

  // bang-tu.md, I: one sentence after the old account, one after the new, one after the old again.
  it.each([
    ['both have one', OLD, NEW, BY_PHONE, [OF_OLD, TO_NEW, BACK_TO_OLD]],
    ['only the old one has', OLD, '', BY_ACCOUNT, [OF_OLD, TO_ENTERED, BACK_TO_OLD]],
    ['only the new one has', '', NEW, BY_PHONE, [OF_OTHER, TO_NEW, BACK_TO_OTHER]],
    ['neither has', '', '', BY_ACCOUNT, [OF_OTHER, TO_ENTERED, BACK_TO_OTHER]],
  ])('switch reads whole when %s', (_name, previousPhone, phone, title, sentences) => {
    const asked = ask('switch', { previousPhone, phone })
    expect(asked).toMatchObject({ title, text: sentences.join(' '), yes: 'Đổi sổ', danger: true })
    expectWhole(`${asked.title} ${asked.text}`)
  })
  it.each([
    ['with a number', NEW, `số điện thoại ${NEW}`],
    ['without one', '', 'tài khoản vừa đăng nhập'],
  ])('join reads whole for an account %s', (_name, phone, named) => {
    const { title, text } = ask('join', { phone, previousPhone: '' })
    expect(text).toBe(
      `Máy này đang có 12 khoản. Các khoản này sẽ được thêm vào sổ của ${named} và không tách ra lại được. ` +
        'Nếu máy khác đã ghi cùng những khoản này thì sẽ bị tính hai lần. Bấm "Không" thì sổ vẫn còn nguyên trên máy này.',
    )
    expectWhole(`${title} ${text}`)
  })
})
