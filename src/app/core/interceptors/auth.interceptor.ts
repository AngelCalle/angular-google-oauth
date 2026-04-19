import {
	HttpErrorResponse,
	HttpEvent,
	HttpHandler,
	HttpInterceptor,
	HttpRequest,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
	private authService = inject(AuthService);

	// Evita múltiples refrescos simultáneos
	private isRefreshing = false;
	private refreshTokenSubject = new BehaviorSubject<any>(null);

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		// Obtener el access token del servicio
		const token = this.authService.getAccessToken();

		// Si existe token, agregarlo al header Authorization
		if (token) {
			request = this.addTokenToRequest(request, token);
		}

		return next.handle(request).pipe(
			catchError((error: HttpErrorResponse) => {
				// Si recibimos 401 (token expirado), intentar refrescar
				if (error.status === 401 && !this.isRefreshing) {
					console.log('[INTERCEPTOR] Recibido 401, iniciando refresh de token');
					return this.handleTokenRefresh(request, next);
				}

				// Si ya estamos refrescando, esperar a que termine
				if (error.status === 401 && this.isRefreshing) {
					return this.refreshTokenSubject.pipe(
						filter(token => token != null),
						take(1),
						switchMap((token) => {
							return next.handle(this.addTokenToRequest(request, token));
						}),
						catchError(() => {
							console.error('[INTERCEPTOR] Error durante refresh de token solicitado');
							return throwError(() => error);
						})
					);
				}

				return throwError(() => error);
			})
		);
	}

	/**
	 * Agrega el token al header de la solicitud
	 */
	private addTokenToRequest(request: HttpRequest<any>, token: string): HttpRequest<any> {
		return request.clone({
			setHeaders: {
				Authorization: `Bearer ${token}`,
			},
		});
	}

	/**
	 * Maneja el refresco de token cuando recibe 401
	 */
	private handleTokenRefresh(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		this.isRefreshing = true;
		this.refreshTokenSubject.next(null);

		return this.authService.refreshToken().pipe(
			switchMap((refreshResponse: any) => {
				this.isRefreshing = false;
				const newToken = this.authService.getAccessToken();

				if (newToken) {
					console.log('[INTERCEPTOR] Token refrescado, reintentando solicitud');
					this.refreshTokenSubject.next(newToken);
					return next.handle(this.addTokenToRequest(request, newToken));
				}

				// Refresh falló, logout
				console.error('[INTERCEPTOR] Refresh de token falló');
				return throwError(() => new Error('Token refresh failed'));
			}),
			catchError(() => {
				this.isRefreshing = false;
				console.error('[INTERCEPTOR] Error durante refresco de token');
				return throwError(() => new Error('Token refresh error'));
			})
		);
	}
}
