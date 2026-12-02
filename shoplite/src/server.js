import { createApp } from './app.js';
import { logger } from './lib/logger.js';

const port = Number(process.env.PORT || 3000);
createApp().listen(port, () => logger.info('ShopLite API listening', { port }));
