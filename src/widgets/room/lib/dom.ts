const $ = <T extends Element = HTMLElement>(
  selector: string,
  from: ParentNode = document,
): T => from.querySelector<T>(selector)!;

const $$ = <T extends Element = HTMLElement>(selector: string): T[] => [
  ...document.querySelectorAll<T>(selector),
];

const body = document.body;
const root = document.documentElement;

export { $, $$, body, root };
