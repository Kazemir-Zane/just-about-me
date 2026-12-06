import { createToast, initHeroInteractions, initScrollObservers } from './ui.js?v=20261207d';
import { initParallax } from './parallax.js?v=20261207d';
import { initAudio } from './audio.js?v=20261207d';
import { initTerminal } from './terminal.js?v=20261207d';
import { initArcade } from './arcade.js?v=20261207d';
import { initPresence } from './presence.js?v=20261207d';
import { initConnect } from './connect.js?v=20261207d';
import { initRofi } from './rofi.js?v=20261207d';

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