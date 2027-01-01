import { ref, type Ref } from 'vue'
import type { Admin } from '../../../composition/admin'
import type { Notice } from '../shared/notice'
import { explain, failureOf, type Failure } from '../shared/problems'
import { doneButOldList } from './shops.texts'

export interface AdminWork {
  busy: Ref<boolean>
  notice: Ref<Notice | null>
  attempt: (work: () => Promise<void>) => Promise<Failure | null>
  attemptOnPage: (work: () => Promise<void>) => Promise<void>
}

/**
 * Runs one piece of work at a time. `whenSignedOut` hears why when the visit ended while working; the sign-in form
 * takes over then.
 */
export function useAdminWork(admin: Admin, whenSignedOut: (why: string) => void): AdminWork {
  const busy = ref(false)
  const notice = ref<Notice | null>(null)

  function endVisitIfOver(why: string) {
    if (admin.email.value === null) whenSignedOut(why)
  }

  /**
   * What went wrong, or null when it worked. A change that went through but left an old list on the screen did
   * work; the notice says so.
   */
  async function attempt(work: () => Promise<void>): Promise<Failure | null> {
    busy.value = true
    notice.value = null
    try {
      await work()
      if (admin.reloadProblem.value !== null) {
        const why = explain(admin.reloadProblem.value)
        notice.value = { tone: 'error', text: doneButOldList(why) }
        endVisitIfOver(why)
      }
      return null
    } catch (error) {
      const failure = failureOf(error)
      endVisitIfOver(failure.text)
      return failure
    } finally {
      busy.value = false
    }
  }

  /** For work started from the page itself: what went wrong is said there. */
  async function attemptOnPage(work: () => Promise<void>) {
    if (busy.value) return
    const failure = await attempt(work)
    if (failure) notice.value = { tone: 'error', text: failure.text }
  }

  return { busy, notice, attempt, attemptOnPage }
}
