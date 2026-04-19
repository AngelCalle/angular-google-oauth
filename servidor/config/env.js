// ⚠️ IMPORTANTE: dotenv debe estar cargado ANTES de importar este módulo
// Esto ocurre en server.js

module.exports = {
	googleClientId: process.env.GOOGLE_CLIENT_ID,
	jwtSecret: process.env.JWT_SECRET,
	jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
	jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
	refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
	nodeEnv: process.env.NODE_ENV || 'development',
	port: process.env.PORT || 3000,
};
