import { createToast, initHeroInteractions, initScrollObservers } from './ui.js?v=20261207g';
import { initParallax } from './parallax.js?v=20261207g';
import { initAudio } from './audio.js?v=20261207g';
import { initTerminal } from './terminal.js?v=20261207g';
import { initArcade } from './arcade.js?v=20261207g';
import { initPresence } from './presence.js?v=20261207g';
import { initConnect } from './connect.js?v=20261207g';
import { initRofi } from './rofi.js?v=20261207g';

const showToast = createToast();
const { scrollToTarget, refreshScroll, stopScroll, startScroll } = initParallax();

initHeroInteractions(showToast);
initScrollObservers();

const { toggleAudio } = initAudio(showToast);
const { runCommand } = initTerminal();
const { pickRandomGame } = initArcade(showToast, refreshScroll);

initPresence();
initConnect(showToast);
initRofi({ toggleAudio, runCommand, pickRandomGame, scrollToTarget, stopScroll, startScroll });