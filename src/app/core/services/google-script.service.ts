import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root'
})
export class GoogleScriptService {
	private scriptLoaded = false;

	loadScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (this.scriptLoaded) {
				resolve();
				return;
			}

			const script = document.createElement('script');
			script.src = 'https://accounts.google.com/gsi/client';
			script.async = true;
			script.defer = true;
			
			script.onload = () => {
				this.scriptLoaded = true;
				console.log('[GoogleScriptService] Script de Google cargado con éxito');
				resolve();
			};

			script.onerror = (error) => {
				console.error('[GoogleScriptService] Error al cargar el script de Google', error);
				reject(error);
			};

			document.head.appendChild(script);
		});
	}

	initializeOneTap(clientId: string, callback: (response: any) => void): void {
		if (typeof google !== 'undefined') {
			google.accounts.id.initialize({
				client_id: clientId,
				callback: callback,
				auto_select: false,
				cancel_on_tap_outside: true
			});
			google.accounts.id.prompt();
			console.log('[GoogleScriptService] One Tap inicializado y mostrado');
		} else {
			console.error('[GoogleScriptService] SDK de Google no está disponible para One Tap');
		}
	}
}

declare var google: any;
