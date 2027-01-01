import { PhBank, PhMoney } from '@phosphor-icons/vue'
import type { Component } from 'vue'
import { METHOD_LABEL, type PaymentMethod } from '../../../domain/revenue'

export interface MethodOption {
  value: PaymentMethod
  label: string
  icon: Component
  /** Cash is green and a transfer blue on every screen. */
  tone: 'primary' | 'info'
}

/** The two ways of being paid as the screens show them, always in this order. */
export const METHODS: readonly MethodOption[] = [
  { value: 'cash', label: METHOD_LABEL.cash, icon: PhMoney, tone: 'primary' },
  { value: 'transfer', label: METHOD_LABEL.transfer, icon: PhBank, tone: 'info' },
]
