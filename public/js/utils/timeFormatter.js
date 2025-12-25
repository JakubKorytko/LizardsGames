/**
 * Formats time from milliseconds to readable string
 * @param {number} ms - Time in milliseconds
 * @param {boolean} seconds - Return as seconds only
 * @returns {string|number} Formatted time string or seconds
 */
export function formatTime(ms, seconds = false) {
  const totalSeconds = ms / 1000;

  if (seconds) {
    return totalSeconds;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  let time = '';
  if (hours > 0) {
    time += `${hours}:`;
  }
  if (minutes > 0 || hours > 0) {
    time += `${minutes < 10 && hours > 0 ? '0' : ''}${minutes}:`;
  } else {
    time += '0:';
  }
  time += `${secs < 10 ? '0' : ''}${secs}`;

  return time;
}

