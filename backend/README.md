# Backend BYR — Spring Boot + MySQL

API REST con autenticación JWT y control de acceso basado en **roles** y **permisos** cargados desde MySQL.

## Requisitos

- Java 21
- Maven 3.9+
- MySQL (XAMPP u otro) en `localhost:3306`

## 1. Crear la base de datos

En phpMyAdmin o consola MySQL, ejecuta el script:

```
BYR/bd/schema.sql
```

Esto crea `byr_db`, los 3 roles, todos los permisos, las asignaciones por rol y los usuarios demo.

## 2. Configuración

Edita `src/main/resources/application.properties` si tu MySQL usa otra contraseña o puerto.

## 3. Ejecutar

```bash
cd BYR/backend
mvn spring-boot:run
```

El servidor arranca en **http://localhost:8081**

## Roles

| BD (backend)   | Frontend BYR   |
|----------------|----------------|
| ADMINISTRADOR  | administrator  |
| EMPLEADO       | employee       |
| USUARIO        | client         |

## Usuarios iniciales

| Email              | Contraseña    | Rol           |
|--------------------|---------------|---------------|
| admin@byr.com      | Admin123*     | Administrador |
| empleado@byr.com   | Empleado123*  | Empleado      |
| cliente@byr.com    | Cliente123*   | Usuario       |
| demo@byr.com       | demo          | Usuario       |

## API principal

### Autenticación (público)

- `POST /api/auth/login` — `{ "email", "password" }`
- `POST /api/auth/register` — registro de cliente (rol USUARIO)
- `GET /api/auth/me` — perfil actual (Bearer token)
- `GET /api/auth/verify` — validar token

### Usuarios (requiere permisos)

- `GET /api/usuarios` — `USUARIOS_LISTAR`
- `POST /api/usuarios` — `USUARIOS_CREAR`
- `PUT /api/usuarios/{id}` — `USUARIOS_EDITAR`
- `DELETE /api/usuarios/{id}` — `USUARIOS_ELIMINAR`

### Productos y categorías

| Método | Ruta | Permiso | Quién |
|--------|------|---------|-------|
| GET | `/api/productos` | Público | Todos |
| GET | `/api/productos/{id}` | Público | Todos |
| POST | `/api/productos` | `PRODUCTOS_CREAR` | Administrador |
| PUT | `/api/productos/{id}` | `PRODUCTOS_EDITAR` | Administrador |
| DELETE | `/api/productos/{id}` | `PRODUCTOS_ELIMINAR` | Administrador |
| GET | `/api/categorias` | Público | Todos |
| POST/PUT/DELETE | `/api/categorias` | `CATEGORIAS_GESTIONAR` | Administrador |

### Permisos (administrador)

- `GET /api/permisos` — `PERMISOS_VER`
- `GET /api/permisos/usuario/{id}` — permisos efectivos del usuario
- `POST /api/permisos/usuario/{id}` — otorgar permisos extra (`PERMISOS_OTORGAR`)
- `PUT /api/permisos/usuario/{id}` — reemplazar permisos extra
- `DELETE /api/permisos/usuario/{id}/{codigo}` — revocar (`PERMISOS_REVOCAR`)

En todas las peticiones protegidas envía el header:

```
Authorization: Bearer <token>
```

## Permisos del administrador

El rol **ADMINISTRADOR** recibe todos los permisos vía `rol_permisos` en MySQL, incluyendo gestión de cuentas y otorgamiento de permisos extra a otros usuarios mediante `usuario_permisos_extra`.
