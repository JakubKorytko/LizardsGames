/**
 * Custom element for loading screen
 */
class LoadingBlock extends HTMLElement {
  constructor() {
    super();
    this.init();
  }

  static get observedAttributes() {
    return ['loaded'];
  }

  init() {
    const src = this.getAttribute('src');
    this.removeAttribute('src');

    if (!src) {
      console.error('Add src attribute to loading-block element');
      return;
    }

    this.buildLoadingScreen(src);
  }

  buildLoadingScreen(src) {
    const styles = [
      {
        position: 'fixed',
        width: '100%',
        height: '100%',
        'z-index': 999,
        left: 0,
        top: 0,
        'background-color': 'rgb(0, 0, 0)',
        overflow: 'hidden'
      },
      {
        width: '12.5vh',
        height: '12.5vh',
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      },
      { width: '100%', height: '100%' },
      { width: '100%', height: '100%' },
      { width: '100%', height: '100%' },
      {
        width: '100%',
        height: '100%',
        'text-align': 'center',
        position: 'relative'
      },
      {
        width: '100%',
        height: '100%',
        display: 'inline-block'
      }
    ];

    $(this).css(styles[0]);

    let container = this;
    for (let i = 1; i < 5; i++) {
      const div = document.createElement('div');
      $(div).css(styles[i]);
      if (i === 4) {
        div.classList.add('animate__animated', 'animate__rotateIn');
      }
      container.appendChild(div);
      container = div;
    }

    const img = document.createElement('img');
    img.src = src;
    img.classList.add('animate__animated', 'animate__zoomIn', 'animate__slow');
    $(img).css(styles[5]);
    container.appendChild(img);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'loaded' && newValue !== null) {
      this.animateOut();
    }
  }

  animateOut() {
    const firstChild = this.children[0];
    const secondChild = firstChild?.children[0];
    const thirdChild = secondChild?.children[0];

    if (secondChild) {
      secondChild.classList.add('animate__animated', 'animate__fadeOutTopLeft');
    }
    if (thirdChild) {
      thirdChild.classList.add('animate__animated', 'animate__rotateOut');
    }

    $(this).animate(
      {
        opacity: 0
      },
      1000,
      () => {
        $(this).remove();
      }
    );
  }
}

customElements.define('loading-block', LoadingBlock);

