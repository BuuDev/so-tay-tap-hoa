/** Unfolds a part of this screen and brings it to the top, with the cursor on its title. */
export function showBox(id: string): void {
  const box = document.getElementById(id)
  if (box instanceof HTMLDetailsElement) box.open = true
  box?.scrollIntoView({ block: 'start' })
  box?.querySelector('summary')?.focus({ preventScroll: true })
}

export function foldBox(id: string): void {
  const box = document.getElementById(id)
  if (box instanceof HTMLDetailsElement) box.open = false
}

export const FORM_FIELDS_BOX = 'form-fields'
export const stepBox = (stepId: string): string => `tax-step-${stepId}`
