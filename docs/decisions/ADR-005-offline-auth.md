# ADR-005: Autenticación Offline — Sesión Persistente con Validación Periódica

## Estado: Aceptado (actualizado Sprint 3 Hardening)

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

**Login Offline con Token Persistente + Validación Periódica.**

### Estrategia

1. Login online: email + password → Sanctum token
2. Token guardado en localStorage
3. Token validado con cada request online
4. Offline: se permite acceso con token existente
5. Límite: 7 días sin validación → sesión expirada
6. Health check cada 30 segundos online
7. Logout: eliminar token, notificar servidor

### Datos Guardados

```typescript
{
  auth_token: "1|abc...",           // Sanctum token
  auth_user: {                      // Metadata del usuario
    id: 1,
    name: "María",
    email: "maria@progateway.mx",
    role: "cashier"
  },
  device_id: "uuid-device-001",    // Identificador del dispositivo
  session_granted_at: "2025-01-15T10:30:00Z"
}
```

### Datos NUNCA Guardados

- ❌ Password (nunca en texto plano ni hash)
- ❌ API keys del servidor
- ❌ Tokens de otros usuarios

### Seguridad

| Concepto | Estrategia |
|----------|-----------|
| Password storage | **NUNCA** en localStorage |
| Token expiry | 7 días máximo offline |
| Token revocation | Health check detecta 401 → cerrar sesión |
| Device binding | device_id generado por app |
| Clock manipulation | session_granted_at se compara con timestamp del servidor |
| Admin disabling | Si admin desactiva usuario → 401 → cerrar sesión |
| Password change | Si usuario cambia password → token invalidado → cerrar sesión |
| Device loss | Ventas no sync se pierden. Admin ve device_id en auditoría |
| Multi-device | Permitido — cada dispositivo tiene su propio device_id |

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

### Eliminar Sesión

```
Logout normal:
  1. POST /api/v1/auth/logout (si online)
  2. Eliminar auth_token
  3. Eliminar auth_user
  4. Mantener catálogo (read-only)
  5. Mantener sync_queue (pendiente)

Logout forzado (token revocado):
  1. Eliminar auth_token
  2. Eliminar auth_user
  3. Mantener catálogo (read-only)
  4. Mantener sync_queue (re-login la procesará)
```

## Consecuencias

### Positivas
- POS funciona sin Internet
- No se guardan passwords
- Token se puede revocar
- Simple de implementar
- Health check detecta problemas rápidamente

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
- Health check cada 30 segundos online
- Logout limpiando token
- device_id para auditoría
- 401 detectado → cerrar sesión inmediatamente

## Referencias

- Laravel Sanctum: https://laravel.com/docs/sanctum
- Token-based auth: https://jwt.io
- Offline auth patterns: https://offlinefirst.org
