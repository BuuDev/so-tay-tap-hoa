// Runs inside the page, so it can only use what is passed to it and what the browser has.

/** Everything on the screen that breaks a rule: `{ rule, what, text, classes }`. */
export function measureScreen({ width, minTap }) {
  const found = []
  const report = (rule, element, detail) =>
    found.push({
      rule,
      what: `${describe(element)}: ${detail}`,
      text: element.textContent.trim(),
      classes: pathOf(element),
    })

  const describe = (element) => {
    const words = element.matches('input, textarea')
      ? `${element.getAttribute('aria-label') ?? element.id} = ${element.value}`
      : element.getAttribute('aria-label') || element.textContent
    return `<${element.tagName.toLowerCase()}> "${words.trim().replace(/\s+/g, ' ').slice(0, 50)}"`
  }
  /** The classes from the element up, for the exceptions to be matched against. */
  const pathOf = (element) => {
    const path = []
    for (let up = element; up && up !== document.body; up = up.parentElement) path.push(...up.classList)
    return path
  }
  const isShown = (element) => {
    const box = element.getBoundingClientRect()
    return box.width > 1 && box.height > 1 && element.checkVisibility({ visibilityProperty: true })
  }
  const shown = [...document.querySelectorAll('.app *')].filter(
    (element) => !element.closest('svg') && isShown(element),
  )

  // (a) The page slides sideways. What sticks out is named too: a clipped screen hides it from the page itself.
  const page = document.documentElement
  window.scrollTo(1000, window.scrollY)
  if (window.scrollX > 0 || page.scrollWidth > width) {
    report('a', document.querySelector('.app'), `trang rộng ${page.scrollWidth}px trên màn ${width}px`)
  }
  window.scrollTo(0, window.scrollY)
  for (const element of shown) {
    const box = element.getBoundingClientRect()
    if (box.right > width + 0.5 || box.left < -0.5) {
      report('a', element, `thò ra ngoài màn (${Math.round(box.left)} tới ${Math.round(box.right)})`)
    }
  }

  // (b) A figure cut off. An input does not tell how long its text is in every browser, so that is measured.
  const pen = document.createElement('canvas').getContext('2d')
  for (const element of shown) {
    const style = getComputedStyle(element)
    if (element.matches('input:not([type=checkbox], [type=radio], [type=file])')) {
      // "500+1.200" is several figures: the box ends in "…" by design, and the sum is in full under it.
      if (!/^[\d.,\s]*\d[\d.,\s]*$/.test(element.value)) continue
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const needed = pen.measureText(element.value).width
      const room = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      if (needed > room + 0.5) report('b', element, `số cần ${needed.toFixed(0)}px, ô còn ${room.toFixed(0)}px`)
    } else if (style.display !== 'inline' && /\d/.test(element.textContent)) {
      if (element.clientWidth > 0 && element.scrollWidth > element.clientWidth) {
        report('b', element, `cần ${element.scrollWidth}px, có ${element.clientWidth}px`)
      }
    }
  }

  // (c) Too small for a finger. The words beside a checkbox are pressed with it, so they count.
  for (const element of shown) {
    if (!element.matches('button, a[href], input, select, textarea, summary, [role=button]')) continue
    const { width: wide, height: high } = (element.closest('label') ?? element).getBoundingClientRect()
    if (wide < minTap - 0.1 || high < minTap - 0.1) report('c', element, `${wide.toFixed(1)} x ${high.toFixed(1)}px`)
  }
  return found
}

/** Why the button is not whole in view between the bar at the top and the tabs; '' when it is. */
export function measureButton(name) {
  const isNamed = (element) => element.textContent.trim() === name
  const button = [...document.querySelectorAll('main button[type=submit]')].find(isNamed)
  if (!button) return 'không thấy nút'
  const box = button.getBoundingClientRect()
  const top = document.querySelector('header.bar').getBoundingClientRect().bottom
  const bottom = document.querySelector('nav.tabbar').getBoundingClientRect().top
  if (box.top < top || box.bottom > bottom) {
    return `nút ở ${Math.round(box.top)}–${Math.round(box.bottom)}, chỗ thấy được là ${Math.round(top)}–${Math.round(bottom)}`
  }
  const inset = 6
  const isCovered = [box.top + inset, box.bottom - inset].some((y) => {
    const hit = document.elementFromPoint(box.left + box.width / 2, y)
    return !button.contains(hit)
  })
  return isCovered ? 'nút bị che' : ''
}
