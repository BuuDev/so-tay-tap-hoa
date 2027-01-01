import { ref, shallowRef } from 'vue'
import type { ShopSummary } from '../domain/account/shops'
import { AdminError, type AdminGateway } from './ports'

/**
 * The admin page: who is managing, and the shops they see. Somebody counts as signed in only once
 * the server has shown them the list, so an account that is not an administrator never gets further.
 * Every method throws AdminError when it cannot do its job.
 */
export function createAdmin(gateway: AdminGateway) {
  const email = ref<string | null>(null)
  const shops = shallowRef<ShopSummary[]>([])
  /** Some shops are missing from the list: loading it stopped partway. */
  const incomplete = ref(false)
  /** What the listed shops keep could not be read. */
  const statsFailed = ref(false)
  /** Why the list could not be loaded again after a change that did go through; null when it was. */
  const reloadProblem = shallowRef<unknown>(null)

  function forget(): void {
    email.value = null
    shops.value = []
    incomplete.value = false
    statsFailed.value = false
  }

  /** Runs one request; being refused as a person, not for what was asked, ends the visit. */
  async function asAdmin<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request()
    } catch (error) {
      if (error instanceof AdminError && (error.problem === 'not-admin' || error.problem === 'signed-out')) {
        forget()
        await gateway.signOut().catch((reason: unknown) => console.error(reason))
      }
      throw error
    }
  }

  async function refresh(): Promise<void> {
    const list = await asAdmin(() => gateway.listShops())
    shops.value = list.shops
    incomplete.value = list.incomplete
    statsFailed.value = list.statsFailed
    reloadProblem.value = null
  }

  /** Carries out one change, then loads the list again. Only the change itself can make this throw. */
  async function change<T>(request: () => Promise<T>): Promise<T> {
    reloadProblem.value = null
    const result = await asAdmin(request)
    await refresh().catch((error: unknown) => (reloadProblem.value = error))
    return result
  }

  async function enter(who: string): Promise<void> {
    await refresh()
    email.value = who
  }

  /** Picks up a visit that was not signed out. */
  async function start(): Promise<void> {
    const who = await gateway.current()
    if (who !== null) await enter(who)
  }

  async function signIn(who: string, password: string): Promise<void> {
    await gateway.signIn(who.trim(), password)
    await enter(who.trim())
  }

  async function signOut(): Promise<void> {
    await gateway.signOut()
    forget()
  }

  return {
    email,
    shops,
    incomplete,
    statsFailed,
    reloadProblem,
    start,
    signIn,
    signOut,
    refresh,
    /** Returns the phone number in the form the account is kept under. */
    createShop: (phone: string, password: string) => change(() => gateway.createShop(phone, password)),
    resetPassword: (id: string, password: string) => change(() => gateway.resetPassword(id, password)),
    setLocked: (id: string, locked: boolean) => change(() => gateway.setLocked(id, locked)),
  }
}

export type Admin = ReturnType<typeof createAdmin>
