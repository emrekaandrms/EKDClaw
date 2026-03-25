// cli/colors.js
// ANSI color utilities for terminal output

export const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',

  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',

  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m'
};

export function color(text, c) {
  return `${colors[c]}${text}${colors.reset}`;
}

export function bold(text) {
  return `${colors.bold}${text}${colors.reset}`;
}

export function success(text) {
  return color(`✓ ${text}`, 'green');
}

export function error(text) {
  return color(`✗ ${text}`, 'red');
}

export function info(text) {
  return color(`ℹ ${text}`, 'cyan');
}

export function warn(text) {
  return color(`⚠ ${text}`, 'yellow');
}

export function prompt(text) {
  return color(text, 'magenta');
}

export default { colors, color, bold, success, error, info, warn, prompt };
