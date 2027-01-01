// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminError, type Admin } from '../../../composition/admin'
import LoginView from './LoginView.vue'

enableAutoUnmount(afterEach)
beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

const open = (reason = '') => {
  const signIn = vi.fn(async (_email: string, _password: string) => {})
  const admin = { signIn } as Partial<Admin> as Admin
  const wrapper = mount(LoginView, { props: { admin, reason }, attachTo: document.body })
  const submit = async () => {
    await wrapper.get('#admin-email').setValue('qt@example.com')
    await wrapper.get('#admin-password').setValue('mat-khau-1')
    await wrapper.get('form').trigger('submit')
  }
  return { wrapper, signIn, submit }
}

describe('signing in to the admin page', () => {
  it("asks for the administrator's email, not a shop's phone number", () => {
    const { wrapper } = open()
    expect(wrapper.get('h2').text()).toBe('Đăng nhập quản trị')
    expect(wrapper.text()).toContain('Dùng email quản trị, không phải số điện thoại của cửa hàng.')
    expect(wrapper.get('label[for="admin-email"]').text()).toBe('Email')
    expect(wrapper.get('#admin-email').attributes('type')).toBe('email')
    expect(wrapper.get('#admin-password').attributes('type')).toBe('password')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
  it('says why the last visit ended', () => {
    const { wrapper } = open('Đã hết thời gian đăng nhập. Hãy đăng nhập lại.')
    expect(wrapper.get('[role="alert"]').text()).toBe('Đã hết thời gian đăng nhập. Hãy đăng nhập lại.')
  })
  it('passes on what was typed', async () => {
    const { signIn, submit } = open()
    await submit()
    await flushPromises()
    expect(signIn).toHaveBeenCalledExactlyOnceWith('qt@example.com', 'mat-khau-1')
  })
  it.each([
    ['wrong', 'Email hoặc mật khẩu chưa đúng.'],
    ['not-admin', 'Tài khoản này không có quyền quản trị.'],
  ] as const)('says what is wrong for %s', async (code, sentence) => {
    const { wrapper, signIn, submit } = open()
    signIn.mockRejectedValueOnce(new AdminError(code))
    await submit()
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe(sentence)
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeUndefined()
  })
  it('asks only once while the first answer is awaited', async () => {
    const { wrapper, signIn, submit } = open()
    signIn.mockReturnValue(new Promise(() => {}))
    await submit()
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    expect(wrapper.get('button[type="submit"]').text()).toBe('Đang đăng nhập…')
    await wrapper.get('form').trigger('submit')
    expect(signIn).toHaveBeenCalledTimes(1)
  })
})
