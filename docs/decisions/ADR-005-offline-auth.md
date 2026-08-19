# ADR-005: Autenticación Offline — Sesión Persistente

## Estado: Aceptado

## Contexto

El POS debe permitir login y operación sin Internet. El cajero abre la app y debe poder vender aunque no haya conexión.

## Problema

¿Cómo manejar la autenticación cuando no hay Internet?

## Alternativas Evaluadas

### 1. Login Requiere Internet Siempre

| Aspecto | Evaluación |
|---------|------------|
| Seguridad | Alta |
| UX offline | Mala (no puede iniciar sesión) |
| Complejidad | Baja |
| Disponibilidad | Baja |

**Ventaja:** Máxima seguridad.
**Desventaja:** Si no hay Internet, el POS no funciona. Inaceptable.

### 2. Login Offline con Password Hash

| Aspecto | Evaluación |
|---------|------------|
| Seguridad | Media |
| UX offline | Buena |
| Complejidad | Alta |
| Disponibilidad | Alta |

**Ventaja:** Puede validar password offline.
**Desventaja:** Guardar hash de password en el dispositivo es riesgoso. Si el dispositivo se compromete, el hash puede ser extraído.

### 3. Login Offline con Token Persistente

| Aspecto | Evaluación |
|---------|------------|
| Seguridad | Alta |
| UX offline | Buena |
| Complejidad | Media |
| Disponibilidad | Alta |

**Ventaja:** No se guarda password. Token se puede revocar.
**Desventaja:** Token tiene vida limitada offline.

## Decisión

**Login Offline con Token Persistente.**

### Estrategia

1. Login online: email + password → Sanctum token
2. Token guardado en localStorage
3. Token validado con cada request online
4. Offline: se permite acceso con token existente
5. Límite: 7 días sin validación → sesión expirada
6. Logout: eliminar token, notificar servidor

### Seguridad

| Concepto | Estrategia |
|----------|-----------|
| Password storage | **NUNCA** en localStorage |
| Token expiry | 7 días máximo offline |
| Token revocation | Health check detecta 401 |
| Device binding | device_id generado por app |
| Multi-device | Permitido |

### States de Sesión

```
AUTHENTICATED_ONLINE:
  Token validado con servidor
  → Operación normal

AUTHENTICATED_OFFLINE:
  Token existe, no validado
  → Operación con restricciones

SESSION_EXPIRED:
  Token > 7 días sin validación
  → Requiere reconexión y re-login

TOKEN_REVOKED:
  Health check retorna 401
  → Cerrar sesión inmediatamente
```

## Consecuencias

### Positivas
- POS funciona sin Internet
- No se guardan passwords
- Token se puede revocar
- Simple de implementar

### Negativas
- Token offline tiene vida limitada (7 días)
- Si el token es comprometido, hay ventana de riesgo
- Re-login requiere Internet

### Riesgos
- Token comprometido → ventana de 7 días
- Dispositivo perdido → token persiste
- Multi-device → token en múltiples lugares

### Mitigaciones
- 7 días es ventana razonable para POS
- Logout limpiando token
- device_id para auditoría
- Health check frecuente (cada 30s online)

## Referencias

- Laravel Sanctum: https://laravel.com/docs/sanctum
- Token-based auth: https://jwt.io
- Offline auth patterns: https://offlinefirst.org
