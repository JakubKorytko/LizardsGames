import { resizeBlocks, initResizeHandlers } from './utils/resize.js';
import { initLamp } from './utils/lamp.js';
import './components/index.js';

$(document).ready(function() {
  resizeBlocks();
  initResizeHandlers();
  initLamp();

  setTimeout(function() {
    const loadingBlock = document.getElementById('loadingb');
    if (loadingBlock) {
      loadingBlock.setAttribute('loaded', '');
    }
  }, 500);
});
