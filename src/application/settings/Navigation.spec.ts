// Signing in covers the screen it was asked for on, and that same screen comes back.
import { beforeEach, describe, expect, it } from 'vitest'
import { TodayDraft } from '../revenue/TodayDraft'
import { Navigation, type MainView } from './Navigation'

const SCREENS: MainView[] = ['today', 'month', 'year', 'tax', 'settings']

let navigation: Navigation
beforeEach(() => {
  const clock = { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' }
  navigation = new Navigation(clock, new TodayDraft())
})

describe('signing in as a screen', () => {
  it('is not where the app starts', () => {
    expect(navigation.view.value).toBe('today')
  })
  it.each(SCREENS)('opens over %s and gives way to it again', (screen) => {
    navigation.view.value = screen
    navigation.openSignIn()
    expect(navigation.view.value).toBe('signin')
    navigation.leaveSignIn()
    expect(navigation.view.value).toBe(screen)
  })
  it.each(SCREENS)('leaving it does nothing on %s', (screen) => {
    navigation.view.value = screen
    navigation.leaveSignIn()
    expect(navigation.view.value).toBe(screen)
  })
  it('leaving it does nothing on a screen opened since', () => {
    navigation.view.value = 'settings'
    navigation.openSignIn()
    navigation.view.value = 'month'
    navigation.leaveSignIn()
    expect(navigation.view.value).toBe('month')
  })
  it('opened twice in a row still goes back to the first screen', () => {
    navigation.view.value = 'settings'
    navigation.openSignIn()
    navigation.openSignIn()
    navigation.leaveSignIn()
    expect(navigation.view.value).toBe('settings')
  })
  it('remembers the latest screen, not the one of an earlier time', () => {
    navigation.view.value = 'settings'
    navigation.openSignIn()
    navigation.leaveSignIn()
    navigation.view.value = 'today'
    navigation.openSignIn()
    navigation.leaveSignIn()
    expect(navigation.view.value).toBe('today')
  })
})
