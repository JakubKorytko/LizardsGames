function initLoading(): void {
  window.setTimeout(() => {
    const block = document.getElementById('loadingb');
    if (!block) {
      return;
    }
    block.setAttribute('loaded', '');
    block
      .querySelector('.loading-fade')
      ?.classList.add('animate__animated', 'animate__fadeOutTopLeft');
    block
      .querySelector('.loading-spin')
      ?.classList.add('animate__animated', 'animate__rotateOut');
    block.classList.add('is-done');
    window.setTimeout(() => {
      block.remove();
    }, 1000);
  }, 500);
}

export { initLoading };
