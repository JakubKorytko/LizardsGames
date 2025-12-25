/**
 * Resizes game blocks and social icons based on window size
 */
export function resizeBlocks() {
  const title = $('#title');
  
  if (window.innerWidth <= 800 && (window.innerHeight > window.innerWidth)) {
    title.fitText(1.5);
  } else {
    title.fitText(3);
  }

  const gameWidth = $('.game').width();
  $('.game').css({ height: `${gameWidth}px` });

  const iconHeight = $('social-icon').height();
  $('social-icon').css({ width: `${iconHeight}px` });
}

/**
 * Initializes resize handlers
 */
export function initResizeHandlers() {
  $(window).on('resize orientationchange', function() {
    resizeBlocks();
    setTimeout(resizeBlocks, 50);
  });
}

