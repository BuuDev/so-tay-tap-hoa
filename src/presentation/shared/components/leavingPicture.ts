/**
 * Leaves a picture of an open sheet on screen for as long as it takes to move away. The sheet itself is closed at
 * once, so nothing under it is held up: what was pressed next, or what takes the cursor, works from the first moment.
 * Call it while the sheet still shows what it held. Without a way to move it (a test, an old browser) it does nothing.
 */
export function leavePicture(sheet: HTMLElement): void {
  if (typeof sheet.showPopover !== 'function' || typeof sheet.getAnimations !== 'function') return
  const picture = document.createElement('div')
  // The marks of the component's own styles come along with the class.
  for (const { name, value } of sheet.attributes) {
    if (name === 'class' || name.startsWith('data-v-')) picture.setAttribute(name, value)
  }
  picture.classList.add('leaving')
  picture.inert = true
  picture.popover = 'manual'
  for (const child of sheet.children) picture.append(child.cloneNode(true))
  for (const named of picture.querySelectorAll('[id]')) named.removeAttribute('id')

  const scrolled = sheet.scrollTop
  document.body.append(picture)
  // Over everything else, as the sheet was; it may have stood on another one.
  picture.showPopover()
  picture.scrollTop = scrolled

  const [motion] = picture.getAnimations()
  if (!motion) return picture.remove()
  motion.addEventListener('finish', () => picture.remove())
  // A page put away half-way may never say that it finished.
  setTimeout(() => picture.remove(), Number(motion.effect?.getComputedTiming().endTime ?? 0) + 100)
}
