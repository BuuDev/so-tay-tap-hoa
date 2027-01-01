// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { AdminError, type Admin, type PasswordChange } from '../../../composition/admin'
import ChangePasswordForm from './ChangePasswordForm.vue'

enableAutoUnmount(afterEach)
beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

const open = (answer: PasswordChange | Error | Promise<PasswordChange>) => {
  const email = ref<string | null>('qt@example.com')
  const changePassword = vi.fn(async (_current: string, _next: string) => {
    if (answer instanceof Error) {
      email.value = null // The visit is over, as the real one leaves it.
      throw answer
    }
    return answer
  })
  const whenDone = vi.fn()
  const whenSignedOut = vi.fn()
  const wrapper = mount(ChangePasswordForm, {
    props: { admin: { email, changePassword } as Partial<Admin> as Admin, whenDone, whenSignedOut },
    attachTo: document.body,
  })
  const box = (id: string) => wrapper.get<HTMLInputElement>(`#${id}`)
  const submit = async () => {
    await box('admin-current').setValue('mat-khau-cu')
    await box('admin-next').setValue('mat-khau-moi')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }
  const errorAt = (id: string) => {
    const error = wrapper.find(`#${id}-error`)
    return error.exists() ? error.text() : null
  }
  const general = () => wrapper.findAll('.base-notice.error').map((notice) => notice.text())
  return { wrapper, changePassword, whenDone, whenSignedOut, box, submit, errorAt, general }
}

describe("changing the administrator's own password", () => {
  it('names both boxes and both buttons', () => {
    const { wrapper } = open('ok')
    expect(wrapper.findAll('label').map((label) => label.text())).toEqual(['Mật khẩu hiện tại', 'Mật khẩu mới'])
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['Không', 'Đổi mật khẩu'])
  })
  it('says a wrong current password at that box', async () => {
    const { submit, errorAt, general, box, whenDone } = open('wrong-current')
    await submit()
    expect(errorAt('admin-current')).toBe('Mật khẩu hiện tại chưa đúng. Hãy gõ lại.')
    expect(box('admin-current').attributes('aria-invalid')).toBe('true')
    expect(errorAt('admin-next')).toBeNull()
    expect(general()).toEqual([])
    expect(whenDone).not.toHaveBeenCalled()
  })
  it.each([
    ['bad-password', 'Mật khẩu cần ít nhất 8 ký tự.'],
    ['guessable-password', 'dễ đoán'],
    ['same-password', 'Mật khẩu mới trùng mật khẩu hiện tại. Hãy gõ mật khẩu khác.'],
  ] as const)('says %s at the new password', async (answer, sentence) => {
    const { submit, errorAt, general, box, whenDone } = open(answer)
    await submit()
    expect(errorAt('admin-next')).toContain(sentence)
    expect(box('admin-next').attributes('aria-invalid')).toBe('true')
    expect(errorAt('admin-current')).toBeNull()
    expect(general()).toEqual([])
    expect(whenDone).not.toHaveBeenCalled()
  })
  it('says an unknown outcome for the form as a whole', async () => {
    const { submit, errorAt, general, whenDone } = open('network')
    await submit()
    expect(general()).toEqual([expect.stringContaining('Chưa rõ đã đổi được hay chưa.')])
    expect([errorAt('admin-current'), errorAt('admin-next')]).toEqual([null, null])
    expect(whenDone).not.toHaveBeenCalled()
  })
  // That the form is empty the next time is checked in AdminApp.spec.ts.
  it('says it is done', async () => {
    const { submit, changePassword, whenDone } = open('ok')
    await submit()
    expect(changePassword).toHaveBeenCalledExactlyOnceWith('mat-khau-cu', 'mat-khau-moi')
    expect(whenDone).toHaveBeenCalledExactlyOnceWith('Đã đổi mật khẩu. Các máy khác phải đăng nhập lại.')
  })
  it('says why when the visit has ended', async () => {
    const { submit, whenDone, whenSignedOut } = open(new AdminError('signed-out'))
    await submit()
    expect(whenSignedOut).toHaveBeenCalledExactlyOnceWith('Đã hết thời gian đăng nhập. Hãy đăng nhập lại.')
    expect(whenDone).not.toHaveBeenCalled()
  })
  it('asks only once while the first answer is awaited', async () => {
    const { wrapper, submit, changePassword } = open(new Promise<PasswordChange>(() => {}))
    await submit()
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    await wrapper.get('form').trigger('submit')
    expect(changePassword).toHaveBeenCalledTimes(1)
  })
})
