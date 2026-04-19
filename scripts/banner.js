const pkg = require('../package.json');

// Colores ANSI exactos de tu proyecto
const RED = '\x1b[38;2;170;21;27m';
const YELLOW = '\x1b[38;2;241;191;0m';
const ORANGE = '\x1b[38;5;208m';
const BLUE = '\x1b[38;5;33m';
const GRAY = '\x1b[2m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

const banner = `
${RED}${BOLD}  ██████╗███████╗██╗  ██╗ █████╗ ███████╗
${RED}${BOLD} ██╔════╝██╔════╝██║ ██╔╝██╔══██╗██╔════╝
${ORANGE}${BOLD} ██║     █████╗  █████╔╝ ███████║███████╗
${ORANGE}${BOLD} ██║     ██╔══╝  ██╔═██╗ ██╔══██║╚════██║
${YELLOW}${BOLD} ╚██████╗███████╗██║  ██╗██║  ██║███████║
${YELLOW}${BOLD}  ╚═════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝
${RESET}
 ${GRAY}>> Proyecto: ${ORANGE}${pkg.name}
 ${BLUE}>> Versión: ${pkg.version}${GRAY} — Entorno: ${BLUE}DESARROLLO${GRAY}
${RESET}`;

console.log(banner);
