import { SocialAuthService } from '@abacritt/angularx-social-login';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
	private http = inject(HttpClient);
	private socialAuthService = inject(SocialAuthService);
	private apiUrl = `${environment.apiUrl}/api/auth`;

	// Token almacenado EN MEMORIA (seguro contra XSS)
	private accessTokenInMemory: string | null = null;
	private readonly TOKEN_KEY = 'access_token';
	private readonly USER_KEY = 'user_profile';
	private readonly REFRESH_TOKEN_KEY = 'refresh_token';

	private userSubject = new BehaviorSubject<any>(null);
	user$ = this.userSubject.asObservable();
	isLoggedIn$ = this.user$.pipe(map(user => !!user));

	constructor() {
		// Restaurar sesión desde sessionStorage al cargar (Token + Usuario)
		this.restoreSession();

		// Escuchar el estado de Google y llamar a nuestro backend
		this.socialAuthService.authState.subscribe((socialUser) => {
			console.log('[AUTH] Estado de Google cambió');
			if (socialUser) {
				console.log('[AUTH] Usuario encontrado:', socialUser.email);

				if (socialUser.idToken) {
					console.log('[AUTH] Enviando token a servidor');
					this.loginToServer(socialUser.idToken).subscribe(
						(res: any) => console.log('[AUTH] Login procesado'),
						(err: any) => console.error('[AUTH] Error en login:', err)
					);
				} else {
					console.error('[AUTH] No se encontró idToken');
				}
			} else {
				console.log('[AUTH] Usuario desconectado');
				this.logout().subscribe();
			}
		});
	}

	/**
	 * Restaura la sesión (token y usuario) desde sessionStorage
	 */
	private restoreSession(): void {
		const storedToken = sessionStorage.getItem(this.TOKEN_KEY);
		const storedUser = sessionStorage.getItem(this.USER_KEY);
		// El refresh token suele ir en local por su larga duración
		const storedRefreshToken = localStorage.getItem(this.REFRESH_TOKEN_KEY);

		if (storedToken) {
			this.accessTokenInMemory = storedToken;
			console.log('[AUTH] Token restaurado desde sessionStorage');
		}

		if (storedUser) {
			try {
				const user = JSON.parse(storedUser);
				this.userSubject.next(user);
				console.log('[AUTH] Perfil de usuario restaurado desde sessionStorage');
			} catch (e) {
				console.error('[AUTH] Error parseando usuario almacenado', e);
				this.clearSession();
			}
		}

		if (storedRefreshToken) {
			console.log('[AUTH] Refresh token encontrado en localStorage');
		}
	}

	/**
	 * Obtiene el access token
	 */
	getAccessToken(): string | null {
		return this.accessTokenInMemory;
	}

	/**
	 * Guarda los tokens y el perfil de usuario en memoria y almacenamiento
	 */
	private setSession(token: string, refreshToken: string, user: any): void {
		this.accessTokenInMemory = token;
		this.userSubject.next(user);

		sessionStorage.setItem(this.TOKEN_KEY, token);
		sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
		localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);

		console.log('[AUTH] Sesión guardada (Access en SessionStorage, Refresh en LocalStorage)');
	}

	/**
	 * Limpia la sesión completa
	 */
	private clearSession(): void {
		this.accessTokenInMemory = null;
		this.userSubject.next(null);

		sessionStorage.removeItem(this.TOKEN_KEY);
		sessionStorage.removeItem(this.USER_KEY);
		localStorage.removeItem(this.REFRESH_TOKEN_KEY);

		console.log('[AUTH] Sesión eliminada de todos los almacenamientos');
	}

	/**
	 * Envía el idToken de Google a nuestro servidor
	 */
	public loginToServer(idToken: string) {
		console.log('[AUTH] Enviando idToken a servidor');

		return this.http.post<any>(`${this.apiUrl}/google`, { idToken }, { withCredentials: true }).pipe(
			tap(res => {
				if (res.success) {
					// Guardar access token, refresh token y usuario
					this.setSession(res.data.token, res.data.refreshToken, res.data.user);
					console.log('[AUTH] Usuario autenticado:', res.data.user.email);
				}
			}),
			catchError((err) => {
				console.error('[AUTH] Error en loginToServer:', err);
				return of(null);
			})
		);
	}

	/**
	 * Solicita un nuevo token usando la cookie de refresh token
	 */
	refreshToken() {
		console.log('[AUTH] Refrescando token con método manual...');
		const refreshToken = localStorage.getItem(this.REFRESH_TOKEN_KEY);

		if (!refreshToken) {
			console.error('[AUTH] No existe Refresh Token en LocalStorage');
			this.logout();
			return throwError(() => new Error('No refresh token'));
		}

		return this.http.post<any>(`${this.apiUrl}/refresh`, { refreshToken }, { withCredentials: true }).pipe(
			tap(res => {
				if (res.success) {
					// Actualizamos ambos tokens si el servidor los rotó
					this.accessTokenInMemory = res.data.token;
					sessionStorage.setItem(this.TOKEN_KEY, res.data.token);

					if (res.data.refreshToken) {
						localStorage.setItem(this.REFRESH_TOKEN_KEY, res.data.refreshToken);
					}

					console.log('[AUTH] Token refrescado exitosamente (Manual)');
				}
			}),
			catchError(() => {
				console.error('[AUTH] Error refrescando token, haciendo logout');
				this.logout();
				return of(null);
			})
		);
	}

	logout() {
		console.log('[AUTH] Iniciando logout');
		return this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
			tap(() => {
				this.clearSession();
				this.socialAuthService.signOut();
				console.log('[AUTH] Logout completado');
			}),
			catchError(() => {
				// Logout local aunque falle el servidor
				this.clearSession();
				return of(null);
			})
		);
	}
}
