import type { Printer } from '../../application/ports'

/** The browser's own print dialog. What the paper shows is decided by the print styles of the page. */
export class BrowserPrinter implements Printer {
  print(): void {
    window.print()
  }
}
