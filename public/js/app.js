import { resizeBlocks, initResizeHandlers } from './utils/resize.js';
import { openEmailDialog } from './utils/email.js';
import './components/index.js';

// Make email function globally available for inline handlers
window.email = function() {
  const contactEmail = window.contactEmail || 'contact@lizards.games';
  openEmailDialog(contactEmail);
};

$(document).ready(function() {
  resizeBlocks();
  initResizeHandlers();
  
  setTimeout(function() {
    const loadingBlock = document.getElementById('loadingb');
    if (loadingBlock) {
      loadingBlock.setAttribute('loaded', '');
    }
  }, 500);
});

