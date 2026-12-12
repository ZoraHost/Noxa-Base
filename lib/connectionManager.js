import config from '../settings.js';
import { logger } from './logger.js';

let shuttingDown = false;

export function markShutdown() {
  shuttingDown = true;
}

export function setupConnection(client) {
  let attempt = 0;
  let timer = null;

  client.on('stream_failure', (event) => {
    if (shuttingDown) return;
    logger.warn(`Stream failure: ${event?.failureReason ?? event?.code ?? 'unknown'}`);
  });

  client.on('stanza_error', (event) => {
    if (shuttingDown) return;
    logger.warn(`Stanza error: ${event?.code ?? event?.text ?? 'unknown'}`);
  });

  async function reconnect() {
    if (shuttingDown || timer) return;

    if (attempt >= config.reconnect.maxAttempts) {
      logger.error(`Menyerah setelah ${attempt} percobaan reconnect`);
      return;
    }

    const delay = Math.min(
      config.reconnect.maxDelayMs,
      config.reconnect.baseDelayMs * 2 ** attempt,
    );
    attempt += 1;

    logger.info(`Reconnect dalam ${delay}ms (percobaan ${attempt})`);
    timer = setTimeout(() => {
      timer = null;
      void connect();
    }, delay);
  }

  async function connect() {
    try {
      await client.connect();
    } catch (error) {
      logger.error(`Reconnect gagal: ${error?.message ?? error}`);
      void reconnect();
    }
  }

  client.on('connection', (event) => {
    if (shuttingDown) return;

    if (event.status === 'open') {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      attempt = 0;
      return;
    }

    logger.warn(
      `Koneksi terputus (reason: ${event.reason ?? 'unknown'}, isLogout: ${Boolean(event.isLogout)})`,
    );

    if (event.isLogout) {
      logger.error('Device di-unlink. Hapus folder session lalu jalankan ulang.');
      return;
    }

    void reconnect();
  });
}
