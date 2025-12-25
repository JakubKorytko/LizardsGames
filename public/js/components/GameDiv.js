/**
 * Custom element for displaying game cards
 */
class GameDiv extends HTMLElement {
  constructor() {
    super();
    this.init();
  }

  init() {
    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    const image = this.getAttribute('img');
    const link = this.getAttribute('link');
    const title = this.getAttribute('title');
    const price = this.getAttribute('price');
    const text = this.innerText;
    const disabled = this.hasAttribute('disabled');
    const tba = this.hasAttribute('tba');

    this.validateAttributes({ width, height, image, link, title, price, text });

    // Clean up attributes
    ['src', 'disabled', 'img', 'height', 'width', 'title', 'price', 'link'].forEach(attr => {
      this.removeAttribute(attr);
    });
    this.innerHTML = '';

    // Add styles
    this.addStyles();

    // Calculate dimensions
    const calculatedWidth = this.calculateDimension(width, 'width');
    const calculatedHeight = this.calculateDimension(height, 'height');

    // Build component
    this.buildComponent({
      width: calculatedWidth,
      height: calculatedHeight,
      image,
      link,
      title,
      price,
      text,
      disabled,
      tba
    });
  }

  validateAttributes(attrs) {
    const required = ['width', 'height', 'image', 'link', 'title', 'price', 'text'];
    required.forEach(key => {
      if (!attrs[key]) {
        console.error(`Add ${key} attribute to game-div element`);
      }
    });
  }

  calculateDimension(value, type) {
    if (value.includes('%')) {
      const percent = parseFloat(value.split('%')[0]) / 100;
      const parentSize = parseFloat($(this.parentNode).css(type).split('px')[0]);
      return `${parentSize * percent}px`;
    }
    return value.includes('px') ? value : `${value}px`;
  }

  addStyles() {
    if (!document.getElementById('game-div-styles')) {
      const style = document.createElement('style');
      style.id = 'game-div-styles';
      style.innerHTML = `
        :root {
          --ggs: 2;
        }
        .gg-play-button {
          box-sizing: border-box;
          position: relative;
          display: block;
          transform: scale(var(--ggs, 1));
          width: 22px;
          height: 22px;
        }
        .gg-play-button::before {
          content: "";
          display: block;
          box-sizing: border-box;
          position: absolute;
          width: 0;
          height: 10px;
          border-top: 5px solid transparent;
          border-bottom: 5px solid transparent;
          border-left: 6px solid;
          top: 6px;
          left: 9px;
        }
        @font-face {
          font-family: pixelFont;
          src: url(/PressStart2P-Regular.ttf);
        }
      `;
      document.head.appendChild(style);
    }
  }

  buildComponent({ width, height, image, link, title, price, text, disabled, tba }) {
    $(this).css({
      fontFamily: 'pixelFont',
      width,
      height,
      display: 'block',
      position: 'relative',
      borderRadius: '10%',
      overflow: 'hidden'
    });

    // Image container
    const imgContainer = this.createImageContainer(image, price, tba);
    
    // Content container
    const contentContainer = this.createContentContainer(title, text, link, disabled, tba);

    // Disabled overlay
    if (disabled || tba) {
      const overlay = this.createDisabledOverlay(disabled, tba);
      this.appendChild(overlay);
    }

    this.appendChild(imgContainer);
    this.appendChild(contentContainer);

    // Apply fitText
    $('.game-title', this).fitText(2);
    $('.game-disabled-text', this).fitText(2);
    $('.game-info', this).fitText(1.07);
    $('.game-desc', this).fitText(2.8);
    $('.game-play', this).fitText(2);
  }

  createImageContainer(image, price, tba) {
    const container = document.createElement('div');
    $(container).css({
      width: '100%',
      height: '60%',
      position: 'relative',
      display: 'block',
      backgroundImage: `url(${image})`,
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center'
    });

    const infoDiv = document.createElement('div');
    infoDiv.className = 'game-info';
    $(infoDiv).css({
      position: 'absolute',
      left: '10px',
      top: '10px',
      opacity: '0.7',
      width: '40%',
      whiteSpace: 'nowrap',
      height: '15%',
      textAlign: 'center',
      backgroundColor: 'black',
      color: 'white',
      padding: '15px',
      borderRadius: '200000px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    });

    if (tba) {
      infoDiv.innerHTML = '<span style="display: inline-block">TBA</span>';
    } else {
      const priceSpan = document.createElement('span');
      priceSpan.textContent = price;
      $(priceSpan).css({ display: 'inline-block' });
      infoDiv.appendChild(priceSpan);
    }

    container.appendChild(infoDiv);
    return container;
  }

  createContentContainer(title, text, link, disabled, tba) {
    const container = document.createElement('div');
    $(container).css({
      width: '100%',
      height: '40%'
    });

    // Title
    const titleDiv = document.createElement('div');
    titleDiv.className = 'game-title';
    titleDiv.textContent = title;
    $(titleDiv).css({
      textAlign: 'center',
      fontWeight: 'bold',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#262626',
      color: 'white',
      height: '30%'
    });

    // Description
    const descDiv = document.createElement('div');
    descDiv.className = 'game-desc';
    descDiv.textContent = text;
    $(descDiv).css({
      textAlign: 'center',
      fontWeight: 'bold',
      display: 'block',
      width: '90%',
      padding: '0 5%',
      lineHeight: '150%',
      backgroundColor: '#323232',
      color: 'white',
      paddingTop: '2%',
      height: '45%'
    });

    // Play button
    const playLink = document.createElement('a');
    playLink.className = 'game-play';
    if (!disabled && !tba) {
      playLink.href = link;
      playLink.target = '_blank';
      const icon = document.createElement('i');
      icon.className = 'gg-play-button';
      playLink.appendChild(icon);
    } else {
      $(playLink).css({ backgroundColor: 'rgb(50, 50, 50)' });
    }
    $(playLink).css({
      textAlign: 'center',
      fontWeight: 'bold',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: disabled || tba ? 'rgb(50, 50, 50)' : '#165320',
      color: 'white',
      height: '21%',
      textDecoration: 'none'
    });

    container.appendChild(titleDiv);
    container.appendChild(descDiv);
    container.appendChild(playLink);
    return container;
  }

  createDisabledOverlay(disabled, tba) {
    const overlay = document.createElement('div');
    $(overlay).css({
      width: '100%',
      position: 'absolute',
      height: '100%',
      zIndex: '4',
      opacity: '1'
    });

    const textOverlay = document.createElement('div');
    textOverlay.className = 'game-disabled-text';
    const message = tba ? 'Game not published yet' : 'Game disabled';
    textOverlay.innerHTML = `<span>${message}</span>`;
    $(textOverlay).css({
      width: '100%',
      height: '15%',
      zIndex: '5',
      top: '50%',
      position: 'absolute',
      transform: 'translate(0, -50%)',
      backgroundColor: 'gray',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      opacity: '1'
    });

    overlay.appendChild(textOverlay);
    return overlay;
  }
}

customElements.define('game-div', GameDiv);

