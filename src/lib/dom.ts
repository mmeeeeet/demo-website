/** Typed DOM lookup helpers — fail loudly on a missing node instead of
 *  letting a null drift downstream into an unrelated error. */

export function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Maison Riviera: missing element #${id}`);
  return node as T;
}

export function all<T extends HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}
