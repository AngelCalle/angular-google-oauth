import { GoogleLoginProvider, SOCIAL_AUTH_CONFIG, SocialAuthService, SocialAuthServiceConfig } from '@abacritt/angularx-social-login';
import { HTTP_INTERCEPTORS, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { environment } from '../environments/environment';

const socialAuthConfig: SocialAuthServiceConfig = {
	autoLogin: false,
	providers: [
		{
			id: GoogleLoginProvider.PROVIDER_ID,
			provider: new GoogleLoginProvider(environment.googleClientId)
		}
	],
	onError: (err) => console.error('SocialAuthService error:', err)
};

export const appConfig: ApplicationConfig = {
	providers: [
		{
			provide: SOCIAL_AUTH_CONFIG,
			useValue: socialAuthConfig
		},
		SocialAuthService,
		provideHttpClient(),
		{
			provide: HTTP_INTERCEPTORS,
			useClass: AuthInterceptor,
			multi: true,
		},
		provideBrowserGlobalErrorListeners(),
		provideZoneChangeDetection(
			{
				eventCoalescing: true
			}
		),
		provideRouter(routes)
	]
};
