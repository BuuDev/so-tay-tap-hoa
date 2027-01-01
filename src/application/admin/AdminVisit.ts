import { ref, shallowRef, type Ref } from 'vue'
import type { DatabaseUsage, ShopLimits, ShopSummary } from '../../domain/account/shops'
import { AdminError, type AdminGateway } from '../ports'

/**
 * Who is managing, and the shops they see. Somebody counts as signed in only once the server has shown
 * them the list, so an account that is not an administrator never gets further.
 */
export class AdminVisit {
  readonly email: Ref<string | null> = ref(null)
  readonly shops: Ref<ShopSummary[]> = shallowRef([])
  /** The most one shop may keep; null until the list is loaded. */
  readonly limits: Ref<ShopLimits | null> = shallowRef(null)
  /** How full the database is; null when that could not be read, or nothing is loaded yet. */
  readonly usage: Ref<DatabaseUsage | null> = shallowRef(null)
  /** Some shops are missing from the list: loading it stopped partway. */
  readonly incomplete = ref(false)
  /** What the listed shops keep could not be read. */
  readonly statsFailed = ref(false)
  /** Why the list could not be loaded again after a change that did go through; null when it was. */
  readonly reloadProblem: Ref<unknown> = shallowRef(null)

  constructor(private readonly gateway: AdminGateway) {}

  /** Picks up a visit that was not signed out. */
  async start(): Promise<void> {
    const who = await this.gateway.current()
    if (who !== null) await this.enter(who)
  }

  async signIn(who: string, password: string): Promise<void> {
    await this.gateway.signIn(who.trim(), password)
    await this.enter(who.trim())
  }

  async signOut(): Promise<void> {
    await this.gateway.signOut()
    this.forget()
  }

  async refresh(): Promise<void> {
    const list = await this.asAdmin(() => this.gateway.listShops())
    this.shops.value = list.shops
    this.limits.value = list.limits
    this.usage.value = list.usage
    this.incomplete.value = list.incomplete
    this.statsFailed.value = list.statsFailed
    this.reloadProblem.value = null
  }

  /** Carries out one change, then loads the list again. Only the change itself can make this throw. */
  async change<T>(request: () => Promise<T>): Promise<T> {
    this.reloadProblem.value = null
    const result = await this.asAdmin(request)
    await this.refresh().catch((error: unknown) => (this.reloadProblem.value = error))
    return result
  }

  /** Runs one request; being refused as a person, not for what was asked, ends the visit. */
  async asAdmin<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request()
    } catch (error) {
      if (error instanceof AdminError && (error.problem === 'not-admin' || error.problem === 'signed-out')) {
        this.forget()
        await this.gateway.signOut().catch((reason: unknown) => console.error(reason))
      }
      throw error
    }
  }

  private async enter(who: string): Promise<void> {
    await this.refresh()
    this.email.value = who
  }

  private forget(): void {
    this.email.value = null
    this.shops.value = []
    this.limits.value = null
    this.usage.value = null
    this.incomplete.value = false
    this.statsFailed.value = false
  }
}
