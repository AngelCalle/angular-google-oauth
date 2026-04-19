# Angular Google OAuth

Este proyecto es una demostración e implementación de integración de Google OAuth en una aplicación Angular. Incluye un cliente desarrollado en Angular y un backend con Node.js / Express.

## ⚠️ Configuración Importante

Antes de ejecutar la aplicación, es **vital** que configures correctamente las credenciales de Google OAuth tanto en el frontend como en el backend.

### Frontend
Debes asegurarte de rellenar el campo `googleClientId` en los archivos de entorno (environments):

- `src/environments/environment.ts`

**Ejemplo de configuración:**
```typescript
export const environment = {
	production: false,
	apiUrl: 'http://localhost:3000',
	googleClientId: 'TU_GOOGLE_CLIENT_ID_AQUI.apps.googleusercontent.com'
};
```

### Backend
Debes añadir tu Client ID en el archivo `.env` del servidor (crea el archivo `servidor/.env` si no existe):

```env
GOOGLE_CLIENT_ID=TU_GOOGLE_CLIENT_ID_AQUI.apps.googleusercontent.com
```

> **Nota:** Si no estableces estas configuraciones con un Client ID generado en la [Google Cloud Console](https://console.cloud.google.com/), el flujo de autenticación y la validación en el servidor fallarán.

## Requisitos previos

- [Node.js](https://nodejs.org/en) (versión >=20.19.6 recomendada)
- [pnpm](https://pnpm.io/) (versión 10.33.0)

## Instalación

1. Clona el repositorio.
2. Instala las dependencias usando pnpm:
   ```bash
   pnpm install
   ```

## Ejecución en modo Desarrollo

Este proyecto utiliza `concurrently` para servir tanto el backend como el frontend al mismo tiempo.

Para iniciar la aplicación, ejecuta:
```bash
pnpm start
```

- El servidor backend arrancará y estará a la escucha.
- El cliente Angular se servirá en `http://localhost:4200/`.

## Autor

- GitHub: [@angelcalle](https://github.com/angelcalle)
- LinkedIn: [Ángel Calle Serrano](https://www.linkedin.com/in/angelcalleserrano/)

## Licencia

Este proyecto está bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.
