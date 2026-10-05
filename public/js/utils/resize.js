/**
 * Resizes social icons and title based on window size
 */
export function resizeBlocks() {
  const iconHeight = $('social-icon').height();
  $('social-icon').css({ width: `${iconHeight}px` });
}

/**
 * Initializes resize handlers
 */
export function initResizeHandlers() {
  $(window).on('resize orientationchange', function () {
    resizeBlocks();
    setTimeout(resizeBlocks, 50);
  });
}
