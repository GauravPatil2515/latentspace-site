import { home } from './landscape/index.js';

LS.router.add('/', 'home', home);
LS.ui.init();
LS.router.start();
