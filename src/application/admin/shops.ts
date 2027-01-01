import type { AdminGateway } from '../ports'
import { AdminVisit } from './AdminVisit'
import { ChangeAdminPassword } from './ChangeAdminPassword'
import { ChangeShopPhone } from './ChangeShopPhone'
import { CreateShop } from './CreateShop'
import { DeleteShop } from './DeleteShop'
import { ResetPassword } from './ResetPassword'
import { SetShopLocked } from './SetShopLocked'

/**
 * Everything the admin page can do. Every method throws AdminError when it cannot do its job;
 * changePassword answers with the usual reasons instead.
 */
export function createAdmin(gateway: AdminGateway) {
  const visit = new AdminVisit(gateway)
  const createShop = new CreateShop(gateway, visit)
  const resetPassword = new ResetPassword(gateway, visit)
  const setLocked = new SetShopLocked(gateway, visit)
  const changePhone = new ChangeShopPhone(gateway, visit)
  const deleteShop = new DeleteShop(gateway, visit)
  const changePassword = new ChangeAdminPassword(gateway, visit)

  return {
    email: visit.email,
    shops: visit.shops,
    limits: visit.limits,
    usage: visit.usage,
    incomplete: visit.incomplete,
    statsFailed: visit.statsFailed,
    reloadProblem: visit.reloadProblem,
    start: visit.start.bind(visit),
    signIn: visit.signIn.bind(visit),
    signOut: visit.signOut.bind(visit),
    refresh: visit.refresh.bind(visit),
    createShop: createShop.execute.bind(createShop),
    resetPassword: resetPassword.execute.bind(resetPassword),
    setLocked: setLocked.execute.bind(setLocked),
    changePhone: changePhone.execute.bind(changePhone),
    deleteShop: deleteShop.execute.bind(deleteShop),
    changePassword: changePassword.execute.bind(changePassword),
  }
}

export type Admin = ReturnType<typeof createAdmin>
