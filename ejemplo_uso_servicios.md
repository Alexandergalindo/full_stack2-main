# Gestión de Base de Datos MySQL mediante Servicios HTTP

Este documento explica cómo usar los servicios HTTP para gestionar la base de datos MySQL.

## Iniciar el Servidor

```bash
node params_mysql.js
```

El servidor se ejecutará en `http://localhost:3000`

## Endpoints Disponibles

### 1. Obtener todos los usuarios
**GET** `/usuarios`

**Ejemplo:**
```bash
curl http://localhost:3000/usuarios
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuarios obtenidos exitosamente",
  "data": [
    {
      "id": 1,
      "nombre": "Juan",
      "email": "juan@example.com"
    }
  ],
  "total": 1
}
```

### 2. Obtener un usuario por ID
**GET** `/usuarios/:id`

**Ejemplo:**
```bash
curl http://localhost:3000/usuarios/1
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario obtenido exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan",
    "email": "juan@example.com"
  }
}
```

### 3. Crear un nuevo usuario
**POST** `/usuarios`

**Ejemplo con curl:**
```bash
curl -X POST http://localhost:3000/usuarios \
  -H "Content-Type: application/json" \
  -d '{"nombre": "María", "email": "maria@example.com"}'
```

**Ejemplo con JavaScript (fetch):**
```javascript
fetch('http://localhost:3000/usuarios', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    nombre: 'María',
    email: 'maria@example.com'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "id": 2,
    "nombre": "María",
    "email": "maria@example.com"
  }
}
```

### 4. Actualizar un usuario
**PUT** `/usuarios/:id`

**Ejemplo con curl:**
```bash
curl -X PUT http://localhost:3000/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Juan Pérez", "email": "juan.perez@example.com"}'
```

**Ejemplo con JavaScript (fetch):**
```javascript
fetch('http://localhost:3000/usuarios/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    nombre: 'Juan Pérez',
    email: 'juan.perez@example.com'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario actualizado exitosamente",
  "affectedRows": 1
}
```

### 5. Eliminar un usuario
**DELETE** `/usuarios/:id`

**Ejemplo con curl:**
```bash
curl -X DELETE http://localhost:3000/usuarios/1
```

**Ejemplo con JavaScript (fetch):**
```javascript
fetch('http://localhost:3000/usuarios/1', {
  method: 'DELETE'
})
.then(response => response.json())
.then(data => console.log(data));
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario eliminado exitosamente",
  "affectedRows": 1
}
```

### 6. Estado del servidor
**GET** `/health`

**Ejemplo:**
```bash
curl http://localhost:3000/health
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Servidor funcionando correctamente",
  "database": "Conectado"
}
```

## Ejemplo Completo con HTML/JavaScript

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestión de Usuarios</title>
</head>
<body>
    <h1>Gestión de Usuarios</h1>
    
    <h2>Crear Usuario</h2>
    <form id="createForm">
        <input type="text" id="nombre" placeholder="Nombre" required>
        <input type="email" id="email" placeholder="Email" required>
        <button type="submit">Crear Usuario</button>
    </form>
    
    <h2>Lista de Usuarios</h2>
    <button onclick="cargarUsuarios()">Cargar Usuarios</button>
    <div id="usuarios"></div>
    
    <script>
        const API_URL = 'http://localhost:3000/usuarios';
        
        // Crear usuario
        document.getElementById('createForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombre = document.getElementById('nombre').value;
            const email = document.getElementById('email').value;
            
            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ nombre, email })
                });
                const data = await response.json();
                console.log('Usuario creado:', data);
                document.getElementById('createForm').reset();
                cargarUsuarios();
            } catch (error) {
                console.error('Error:', error);
            }
        });
        
        // Cargar usuarios
        async function cargarUsuarios() {
            try {
                const response = await fetch(API_URL);
                const data = await response.json();
                const div = document.getElementById('usuarios');
                div.innerHTML = '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
            } catch (error) {
                console.error('Error:', error);
            }
        }
        
        // Cargar usuarios al iniciar
        cargarUsuarios();
    </script>
</body>
</html>
```

## Notas Importantes

1. **CORS habilitado**: El servidor tiene CORS habilitado para permitir peticiones desde el navegador.

2. **Formato JSON**: Todas las peticiones POST y PUT deben enviar datos en formato JSON con el header `Content-Type: application/json`.

3. **Manejo de errores**: El servidor devuelve códigos de estado HTTP apropiados:
   - `200`: Operación exitosa
   - `201`: Recurso creado exitosamente
   - `400`: Error en la petición (datos faltantes o inválidos)
   - `404`: Recurso no encontrado
   - `500`: Error interno del servidor

4. **Base de datos**: Asegúrate de que la tabla `usuario` existe en la base de datos `jueves` con al menos las columnas `id`, `nombre`, y `email`.

