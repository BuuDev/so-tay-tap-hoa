import type { Admin } from '../../../composition/admin'
import { useAdminWork, type AdminWork } from './useAdminWork'
import { useCreateShop, type CreateShopModel } from './useCreateShop'
import { useShopList, type ShopListModel } from './useShopList'
import { useShopTasks, type ShopTasksModel } from './useShopTasks'

export interface ShopsViewModel {
  busy: AdminWork['busy']
  notice: AdminWork['notice']
  refresh: () => Promise<void>
  list: ShopListModel
  creating: CreateShopModel
  tasks: ShopTasksModel
}

/** Everything the list of shops shows and does, put together from its parts. */
export function useShopsView(admin: Admin, whenSignedOut: (why: string) => void): ShopsViewModel {
  const work = useAdminWork(admin, whenSignedOut)
  const tasks = useShopTasks(admin, work)
  return {
    busy: work.busy,
    notice: work.notice,
    refresh: () => work.attemptOnPage(admin.refresh),
    list: useShopList(admin.shops),
    creating: useCreateShop(admin, work, tasks.open),
    tasks,
  }
}
