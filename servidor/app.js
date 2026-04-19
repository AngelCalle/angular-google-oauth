/**
 * 🛡️ Servidor de Autenticación Seguro
 * Proyecto: Migración Google Login
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

// 1. 🛡️ CONFIGURACIÓN DE SEGURIDAD (Helmet)
// Configuramos Helmet para proteger contra ataques comunes, ajustando el CSP
// para que Google Login funcione sin problemas pero de forma segura.
app.use(
	helmet({
		crossOriginEmbedderPolicy: false,
		crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }, // Permitir popups de Google
		contentSecurityPolicy: {
			directives: {
				...helmet.contentSecurityPolicy.getDefaultDirectives(),
				'frame-src': ["'self'", 'https://accounts.google.com'],
				'connect-src': ["'self'", 'https://accounts.google.com'],
				'img-src': ["'self'", 'data:', 'https://*.googleusercontent.com'],
				'script-src': ["'self'", "'unsafe-inline'", 'https://accounts.google.com'],
			},
		},
	})
);

// 2. 🌐 CORS (Intercambio de recursos de origen cruzado)
// En desarrollo, permitimos múltiples puertos; en producción, especificar el URL exacto.
const allowedOrigins = process.env.NODE_ENV === 'production'
	? [process.env.FRONTEND_URL || 'http://localhost:3000']
	: ['http://localhost:4200', 'http://localhost:5173', 'http://localhost:3000'];

app.use(
	cors({
		origin: allowedOrigins,
		credentials: true, // Vital para enviar cookies seguras (HttpOnly)
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	})
);

// 3. 🛡️ PROTECCIÓN CONTRA FUERZA BRUTA (Rate Limiting)
const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // Ventana de 15 minutos
	max: 20, // Limitamos a 20 intentos por IP en esa ventana para rutas de login
	message: { success: false, error: 'Demasiados intentos. Por favor, espera 15 minutos.' },
	standardHeaders: true,
	legacyHeaders: false,
});
app.use('/api/auth/', authLimiter);

// 4. 📦 MIDDLEWARES DE PARSEO
// Limitamos el tamaño del cuerpo (10kb) para evitar ataques de denegación de servicio (DoS).
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser()); // Para manejar tokens de sesión en cookies seguras
app.use(compression()); // Reduce el tamaño de las respuestas para mayor velocidad

// 5. REGISTRO DE ACTIVIDAD (Logging)
app.use(morgan('dev'));

// 6. RUTAS
const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

// 7. MANEJO DE ERRORES GLOBAL
app.use((err, req, res, next) => {
	console.error('[ERROR]', err.message);
	res.status(500).json({
		success: false,
		error: 'Error interno del servidor'
	});
});

module.exports = app;
