import { app } from './app';
import { config } from './config';

/**
 * Starts the HTTP server on the configured port.
 */
app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
});
