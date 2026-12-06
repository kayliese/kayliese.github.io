export function mustQuery<T extends Element = Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element)
    throw new Error(`Missing required portfolio element: ${selector}`);
  return element;
}
