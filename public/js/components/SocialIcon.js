/**
 * Custom element for social media icons
 */
class SocialIcon extends HTMLElement {
  constructor() {
    super();
    this.init();
  }

  init() {
    const img = this.getAttribute('img');
    const height = this.getAttribute('height');
    const width = this.getAttribute('width');
    const link = this.getAttribute('link');

    this.validateAttributes({ img, height, width, link });

    this.removeAttribute('img');
    this.removeAttribute('link');

    this.setupStyles(img, width, height);
    this.setupClickHandler(link);
  }

  validateAttributes(attrs) {
    const required = ['img', 'height', 'width', 'link'];
    required.forEach(key => {
      if (!attrs[key]) {
        console.error(`Add ${key} attribute to social-icon element`);
      }
    });
  }

  setupStyles(img, width, height) {
    $(this).css({
      display: 'block',
      backgroundImage: `url('${img}')`,
      width,
      height,
      backgroundSize: 'contain',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      float: 'left',
      cursor: 'pointer'
    });
  }

  setupClickHandler(link) {
    const target = link.startsWith('javascript:') ? '_self' : '_blank';
    $(this).on('click', () => {
      if (link.startsWith('javascript:')) {
        eval(link.replace('javascript:', ''));
      } else {
        window.open(link, target);
      }
    });
  }
}

customElements.define('social-icon', SocialIcon);

