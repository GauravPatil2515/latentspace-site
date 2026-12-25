import { home } from './landscape/index.js';
import { quote } from './quote.js';

LS.router.add('/', 'home', home);
LS.router.add('/quote', 'quote', quote);
LS.ui.init();
LS.router.start();
