const { spawn } = require('child_process');

const ORANGE = '\x1b[38;5;208m';
const RESET = '\x1b[0m';

// Ejecuta el servidor observando cambios en la carpeta 'servidor'
const server = spawn(
	'node',
	['--watch', 'servidor/server.js'],
	{ stdio: ['inherit', 'pipe', 'pipe'] }
);

const colorize = (data) => {
	const str = data.toString();
	// Si node dice que está reiniciando, lo pintamos de naranja mimoso
	if (str.includes('Restarting')) {
		process.stdout.write(`${ORANGE}${str}${RESET}`);
	} else {
		process.stdout.write(str);
	}
};

server.stdout.on('data', colorize);
server.stderr.on('data', colorize);
server.on('close', (code) => process.exit(code));
