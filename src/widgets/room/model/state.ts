const state = {
  // the loading flight is still running
  loading: true,
  // all stickers found, so the knob reaches channel 0
  unlocked: false,
};

const isNight = () => document.body.classList.contains('night');

export { isNight };
export default state;
