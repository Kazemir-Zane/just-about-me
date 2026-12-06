import { createToast, initHeroInteractions, initScrollObservers } from './ui.js?v=20261206b';
import { initParallax } from './parallax.js?v=20261206b';
import { initAudio } from './audio.js?v=20261206b';
import { initTerminal } from './terminal.js?v=20261206b';
import { initArcade } from './arcade.js?v=20261206b';
import { initPresence } from './presence.js?v=20261206b';
import { initConnect } from './connect.js?v=20261206b';
import { initRofi } from './rofi.js?v=20261206b';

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