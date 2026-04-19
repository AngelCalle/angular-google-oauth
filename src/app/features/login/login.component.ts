import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { GoogleSigninButtonModule } from '@abacritt/angularx-social-login';
import { AuthService } from '../../core/services/auth.service';
import { GoogleScriptService } from '../../core/services/google-script.service';
import { environment } from '../../../environments/environment';
import { take } from 'rxjs';

@Component({
	selector: 'app-login',
	standalone: true,
	imports: [GoogleSigninButtonModule, AsyncPipe],
	template: `
		@if (!(authService.isLoggedIn$ | async)) {
			<div>
				<asl-google-signin-button type="standard" size="large"></asl-google-signin-button>
			</div>
		} @else {
			<ng-container>
				<button (click)="authService.logout()">Cerrar Sesión</button>
			</ng-container>
		}
	`
})
export class LoginComponent implements OnInit {
	public authService = inject(AuthService);
	private googleScriptService = inject(GoogleScriptService);

	ngOnInit(): void {
		// Cargamos el script de Google
		this.googleScriptService.loadScript()
			.then(() => {
				console.log('[LoginComponent] SDK de Google listo');
				
				// Activar One Tap solo si el usuario no está logueado
				this.authService.isLoggedIn$.pipe(take(1)).subscribe(loggedIn => {
					if (!loggedIn) {
						this.googleScriptService.initializeOneTap(environment.googleClientId, (res: any) => {
							this.handleOneTapResponse(res);
						});
					}
				});
			})
			.catch(err => console.error('[LoginComponent] Error cargando SDK', err));
	}

	private handleOneTapResponse(response: any): void {
		if (response.credential) {
			console.log('[LoginComponent] Credencial de One Tap recibida');
			this.authService.loginToServer(response.credential).subscribe();
		}
	}
}
