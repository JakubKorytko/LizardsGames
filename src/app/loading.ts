const HOLD_MS = 700;
const FADE_MS = 420;

function initLoading(): void {
  window.setTimeout(() => {
    const block = document.getElementById('loadingb');
    if (!block) {
      return;
    }
    block.classList.add('is-done');
    window.setTimeout(() => {
      block.remove();
    }, FADE_MS);
  }, HOLD_MS);
}

export { initLoading };
