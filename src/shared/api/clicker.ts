function formatTime(ms: number, seconds = false): string | number {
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
    const padded = minutes < 10 && hours > 0 ? '0' : '';
    time += `${padded}${minutes}:`;
  } else {
    time += '0:';
  }
  time += `${secs < 10 ? '0' : ''}${secs}`;

  return time;
}

function take(data: unknown[]): string {
  return String(data.shift());
}

function formatClickerScore(scoreData: unknown[]): string {
  if (!Array.isArray(scoreData) || scoreData.length === 0) {
    throw new Error('Invalid score data format');
  }

  const data = [...scoreData];
  const topic = data.pop();
  let message = `Completed reports: ${take(data)}\n`;
  message += `Reports per second: ${take(data)}\n`;

  for (let i = 1; i <= 13; i += 1) {
    message += `Teacher${i}: ${take(data)}\n`;
  }

  for (let i = 1; i <= 7; i += 1) {
    message += `Addition${i}: ${take(data)}\n`;
  }

  for (let i = 1; i <= 10; i += 1) {
    message += `Ability${i}: ${take(data)}\n`;
  }

  for (let i = 1; i <= 10; i += 1) {
    message += `Ability time${i}: ${take(data)}\n`;
  }

  message += `Clicks: ${take(data)}\n`;
  message += `Game time: ${formatTime(Number(take(data)))}\n`;
  message += `Golden teachers: ${take(data)}\n`;
  message += `Exams: ${take(data)}\n`;
  message += `Class: ${String(data.pop())}\n`;
  message += `Save interval: ${String(data.pop())}\n`;

  return `[ ${String(topic)} ]\n\n${message}`;
}

export { formatClickerScore };
