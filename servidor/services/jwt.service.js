const jwt = require('jsonwebtoken');
const { jwtSecret, jwtRefreshSecret, jwtExpiresIn, refreshExpiresIn } = require('../config/env');

// Validación de claves al cargar el servicio
if (!jwtSecret) {
	console.error('[JWT] ERROR: JWT_SECRET no está definido');
	process.exit(1);
}
if (!jwtRefreshSecret) {
	console.error('[JWT] ERROR: JWT_REFRESH_SECRET no está definido');
	process.exit(1);
}

console.log('[JWT] Secretos cargados correctamente');

/**
 * Genera un Access Token (JWT interno)
 * @param {Object} user - Objeto de usuario
 * @returns {string} token
 */
function generateAccessToken(user) {
	return jwt.sign(
		{
			sub: user.id,
			name: 'Cekas',
			email: user.email,
			role: "CANDY",
			scopes: ['Greeting.Read'], // Scopes predefinidos como en el ejemplo
		},
		jwtSecret,
		{ expiresIn: jwtExpiresIn, algorithm: 'HS256' },
	);
}

/**
 * Genera un Refresh Token (JWT interno persistente)
 * @param {Object} user - Objeto de usuario
 * @returns {string} token
 */
function generateRefreshToken(user) {
	return jwt.sign({ sub: user.id }, jwtRefreshSecret, {
		expiresIn: refreshExpiresIn,
		algorithm: 'HS256',
	});
}

function verifyToken(token) {
	return jwt.verify(token, jwtSecret);
}

function verifyRefreshToken(token) {
	return jwt.verify(token, jwtRefreshSecret);
}

module.exports = { generateAccessToken, generateRefreshToken, verifyToken, verifyRefreshToken };
