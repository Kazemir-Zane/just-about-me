import { createToast, initHeroInteractions, initScrollObservers } from './ui.js';
import { initParallax } from './parallax.js';
import { initAudio } from './audio.js';
import { initTerminal } from './terminal.js';
import { initArcade } from './arcade.js';
import { initPresence } from './presence.js';
import { initConnect } from './connect.js';
import { initRofi } from './rofi.js';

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
