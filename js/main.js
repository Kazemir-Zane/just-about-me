import { createToast, initHeroInteractions, initScrollObservers } from './ui.js?v=20261207j';
import { initParallax } from './parallax.js?v=20261207j';
import { initScene3D } from './scene3d.js?v=20261207j';
import { initAudio } from './audio.js?v=20261207j';
import { initTerminal } from './terminal.js?v=20261207j';
import { initArcade } from './arcade.js?v=20261207j';
import { initPresence } from './presence.js?v=20261207l';
import { initConnect } from './connect.js?v=20261207j';
import { initRofi } from './rofi.js?v=20261207j';

const showToast = createToast();
const { scrollToTarget, refreshScroll, stopScroll, startScroll } = initParallax();
initScene3D();

initHeroInteractions(showToast);
initScrollObservers();

const { toggleAudio } = initAudio(showToast);
const { runCommand } = initTerminal();
const { pickRandomGame } = initArcade(showToast, refreshScroll);

initPresence();
initConnect(showToast);
initRofi({ toggleAudio, runCommand, pickRandomGame, scrollToTarget, stopScroll, startScroll });