import rateLimit from 'express-rate-limit';

// Limitador general para toda la API (ejemplo: 100 peticiones cada 15 minutos)
export const apiLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, 
	max: 1000, // Incrementado para desarrollo
	message: {
        error: true,
        message: "Demasiadas peticiones desde esta IP, por favor intenta de nuevo en 15 minutos."
    },
	standardHeaders: true, 
	legacyHeaders: false, 
});

// Limitador estricto para rutas sensibles (Login y Registro) -> 50 intentos cada 10 min
export const authLimiter = rateLimit({
	windowMs: 10 * 60 * 1000, 
	max: 50, // Incrementado para desarrollo
	message: {
        error: true,
        message: "Demasiados intentos de acceso fallidos. Por seguridad, tu IP ha sido bloqueada temporalmente por 10 minutos."
    },
	standardHeaders: true,
	legacyHeaders: false,
});
