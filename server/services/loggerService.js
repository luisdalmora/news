export class Logger {
  constructor() {
    this.logs = [];
    this.errors = [];
  }

  info(module, message) {
    const log = `[${module}] ${message}`;
    console.log(log);
    this.logs.push(log);
  }

  error(module, message, err) {
    const log = `[${module}] ERROR: ${message} - ${err?.message || ''}`;
    console.error(log);
    this.logs.push(log);
    this.errors.push({ module, message, error: err?.message || String(err) });
  }

  getLogs() {
    return this.logs;
  }

  getErrors() {
    return this.errors;
  }
}

export const logger = new Logger();
