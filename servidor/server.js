/**
 * 🚀 Servidor de Arranque (Entry Point)
 * Este archivo se encarga de poner en marcha la maquinaria.
 */

// ⚠️ CARGAR .env PRIMERO - Desde la carpeta servidor/
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('[ENV] Variables de entorno cargadas');
console.log('[ENV]   GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? 'Definido' : 'Falta');
console.log('[ENV]   JWT_SECRET:', process.env.JWT_SECRET ? 'Definido' : 'Falta');
console.log('[ENV]   JWT_REFRESH_SECRET:', process.env.JWT_REFRESH_SECRET ? 'Definido' : 'Falta');

const app = require('./app');

// 🔌 CONFIGURACIÓN DE PUERTO
// Usamos el puerto de las variables de entorno o el 3000 por defecto.
const PORT = process.env.PORT || 3000;

// ARRANQUE DEL SERVIDOR
const server = app.listen(PORT, () => {
	console.log('[SERVER] Servidor iniciado correctamente');
	console.log('[SERVER] Entorno:', process.env.NODE_ENV || 'development');
	console.log('[SERVER] URL: http://localhost:' + PORT);
	console.log('[SERVER]');
});

// 🛡️ CONTROL DE ERRORES CRÍTICOS
// Si ocurre un error que no hemos capturado (ej. fallo de base de datos),
// evitamos que el proceso muera de forma "fea".
process.on('unhandledRejection', (err) => {
	console.error('❌ ERROR CRÍTICO (Unahndled Rejection):', err.name, err.message);
	console.log('Cerrando el servidor de forma segura...');
	server.close(() => {
		process.exit(1);
	});
});

// 🧘 CERRADO SEGURO (Graceful Shutdown)
// Cuando detienes el servidor (ej. con Ctrl+C), esto se asegura de que
// se terminen de procesar las peticiones en curso antes de cerrar.
process.on('SIGTERM', () => {
	console.log('👋 Señal de terminación recibida. Cerrando servidor...');
	server.close(() => {
		console.log('💤 Servidor cerrado con éxito.');
	});
});

/**
 * NOTA DE SEGURIDAD:
 * Este archivo es simple a propósito. La "inteligencia" y las protecciones
 * están en app.js. Aquí solo nos aseguramos de que el motor arranque bien.
 */
