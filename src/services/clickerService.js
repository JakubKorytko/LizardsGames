/**
 * Formats time from milliseconds to readable string
 * @param {number} ms - Time in milliseconds
 * @param {boolean} seconds - Return as seconds only
 * @returns {string|number} Formatted time string or seconds
 */
function formatTime(ms, seconds = false) {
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

/**
 * Formats clicker game score data into readable string
 * @param {Array} scoreData - Array containing score data
 * @returns {string} Formatted score string
 */
export function formatClickerScore(scoreData) {
  if (!Array.isArray(scoreData) || scoreData.length === 0) {
    throw new Error('Invalid score data format');
  }

  const data = [...scoreData];
  const topic = data.pop();
  let message = `Completed reports: ${data.shift()}\n`;
  message += `Reports per second: ${data.shift()}\n`;

  // Teachers (13)
  for (let i = 1; i <= 13; i++) {
    message += `Teacher${i}: ${data.shift()}\n`;
  }

  // Additions (7)
  for (let i = 1; i <= 7; i++) {
    message += `Addition${i}: ${data.shift()}\n`;
  }

  // Abilities (10)
  for (let i = 1; i <= 10; i++) {
    message += `Ability${i}: ${data.shift()}\n`;
  }

  // Ability times (10)
  for (let i = 1; i <= 10; i++) {
    message += `Ability time${i}: ${data.shift()}\n`;
  }

  message += `Clicks: ${data.shift()}\n`;
  message += `Game time: ${formatTime(Number(data.shift()))}\n`;
  message += `Golden teachers: ${data.shift()}\n`;
  message += `Exams: ${data.shift()}\n`;
  message += `Class: ${data.pop()}\n`;
  message += `Save interval: ${data.pop()}\n`;

  return `[ ${topic} ]\n\n${message}`;
}

