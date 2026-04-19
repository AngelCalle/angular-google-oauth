const { verifyGoogleToken } = require('../services/google-auth.service');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../services/jwt.service');

/**
 * Login con Google: Valida el token de Google y emite tokens locales
 */
async function googleLogin(req, res) {
	try {
		const { idToken } = req.body;

		if (!idToken) {
			return res.status(400).json({ success: false, error: 'Token no proporcionado' });
		}

		// 1. Validar token con Google
		const googleUser = await verifyGoogleToken(idToken);
		console.log('[GOOGLE-AUTH] Usuario validado:', googleUser.email);

		// 2. Aquí buscarías o crearías el usuario en tu base de datos
		const user = { id: googleUser.googleId, email: googleUser.email, name: googleUser.name };

		// 3. Generar tokens internos
		const accessToken = generateAccessToken(user);
		const refreshToken = generateRefreshToken(user);

		// 4. Enviar Refresh Token en una Cookie HttpOnly (Para mayor seguridad)
		// NOTA: También lo enviamos en el JSON a petición del usuario
		res.cookie('refresh_token', refreshToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días
		});

		console.log('[GOOGLE-AUTH] Login exitoso para:', user.email);
		return res.json({
			success: true,
			data: { token: accessToken, refreshToken, user }
		});
	} catch (error) {
		console.error('[GOOGLE-AUTH] Error:', error.message);
		return res.status(401).json({ success: false, error: 'Autenticación fallida' });
	}
}

/**
 * Refresh Token: Genera un nuevo Access Token usando el Refresh Token (de cookie o body)
 */
async function refreshToken(req, res) {
	try {
		// Intentar obtener del body o de las cookies
		const token = req.body.refreshToken || req.cookies.refresh_token;
		
		if (!token) return res.status(401).json({ success: false, error: 'No hay token de refresco' });

		const decoded = verifyRefreshToken(token);

		// Aquí buscarías al usuario en DB por decoded.sub
		const user = { id: decoded.sub }; // Mock

		const newAccessToken = generateAccessToken(user);
		// Opcional: Generar un nuevo refresh token si se desea rotación
		const newRefreshToken = generateRefreshToken(user);

		return res.json({
			success: true,
			data: { token: newAccessToken, refreshToken: newRefreshToken }
		});
	} catch (error) {
		return res.status(401).json({ success: false, error: 'Token de refresco inválido o expirado' });
	}
}

/**
 * Logout: Limpia la cookie del Refresh Token
 */
async function logout(req, res) {
	res.clearCookie('refresh_token');
	return res.json({ success: true, message: 'Sesión cerrada' });
}

module.exports = { googleLogin, refreshToken, logout };
