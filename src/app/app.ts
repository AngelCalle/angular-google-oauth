import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

declare var google: any;

@Component({
	selector: 'app-root',
	standalone: true,
	imports: [CommonModule, RouterOutlet],
	templateUrl: './app.html',
	styleUrl: './app.scss'
})
export class App {
	protected readonly title = signal('angular-google-oauth');
	private authService = inject(AuthService);

	user$ = this.authService.user$;
	isLoggedIn$ = this.authService.isLoggedIn$;

	logout() {
		this.authService.logout();
	}
}
