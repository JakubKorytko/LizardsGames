const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const portrait = () => matchMedia('(max-aspect-ratio: 74/100)').matches;

export { still, fine, portrait };
