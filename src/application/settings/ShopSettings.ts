import { reactive } from 'vue'
import { sharedSettingsDiffer, type Settings, type SharedSettings } from '../../domain/settings/settings'
import type { SettingsRepository } from '../ports'
import type { Messages } from './Messages'

/** The shop's details and preferences on this device. */
export class ShopSettings {
  /** Screens read it; changes go through `update`, which also saves them. */
  readonly current: Settings
  private readonly listeners: (() => void)[] = []

  constructor(
    private readonly repository: SettingsRepository,
    private readonly messages: Messages,
  ) {
    this.current = reactive<Settings>(repository.load())
  }

  /**
   * Calls `listener` after a person changes the shop's details, tax rates, closed days or notebook totals.
   * Whoever keeps the book in step with an account listens here; nobody listens when there is no account.
   */
  onShopChanged(listener: () => void): void {
    this.listeners.push(listener)
  }

  /** Changes settings and saves them. Returns false (and reports) when the save fails. */
  update(patch: Partial<Settings>, okText?: string): boolean {
    const before = { ...this.current }
    if (!this.write(patch)) {
      this.messages.notifySaveFailed()
      return false
    }
    if (sharedSettingsDiffer(before, this.current)) for (const listener of this.listeners) listener()
    if (okText) this.messages.notify('ok', okText)
    return true
  }

  /** Puts in the shop's details as the account has them. Listeners are not called. */
  receive(shop: SharedSettings): boolean {
    return this.write(shop)
  }

  private write(patch: Partial<Settings>): boolean {
    const before = { ...this.current }
    Object.assign(this.current, patch)
    try {
      this.repository.save(this.current)
    } catch (error) {
      console.error(error)
      Object.assign(this.current, before)
      return false
    }
    return true
  }
}
