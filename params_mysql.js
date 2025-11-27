// Import the required modules
const http = require('http');
const url = require('url');
const mysql = require('mysql2');

// Create a MySQL connection pool (mejor que connection simple)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root', // Tu contraseña de MySQL
  database: 'jueves' // Nombre de tu base de datos
});

// Conectar a la base de datos
db.connect((err) => {
  if (err) {
    console.error('Error conectando a MySQL:', err);
    return;
  }
  console.log('Conectado a la base de datos MySQL');
});

// Función auxiliar para parsear el body de las peticiones
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        resolve(parsed);
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

// Función auxiliar para enviar respuestas JSON
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

// Crear el servidor HTTP
const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;

  // Manejar CORS preflight
  if (method === 'OPTIONS') {
    sendJSON(res, 200, { message: 'OK' });
    return;
  }

  try {
    // ========== RUTAS PARA USUARIOS ==========
    
    // GET /usuarios - Obtener todos los usuarios
    if (pathname === '/usuarios' && method === 'GET') {
      const sql = 'SELECT * FROM usuario';
      db.query(sql, (err, results) => {
        if (err) {
          console.error('Error en SELECT:', err);
          sendJSON(res, 500, { error: 'Error en la base de datos', details: err.message });
          return;
        }
        sendJSON(res, 200, {
          success: true,
          message: 'Usuarios obtenidos exitosamente',
          data: results,
          total: results.length
        });
      });
    }
    
    // GET /usuarios/:id - Obtener un usuario por ID
    else if (pathname.startsWith('/usuarios/') && method === 'GET') {
      const userId = pathname.split('/')[2];
      if (!userId) {
        sendJSON(res, 400, { error: 'ID de usuario requerido' });
        return;
      }
      
      const sql = 'SELECT * FROM usuario WHERE id = ?';
      db.query(sql, [userId], (err, results) => {
        if (err) {
          console.error('Error en SELECT:', err);
          sendJSON(res, 500, { error: 'Error en la base de datos', details: err.message });
          return;
        }
        if (results.length === 0) {
          sendJSON(res, 404, { error: 'Usuario no encontrado' });
          return;
        }
        sendJSON(res, 200, {
          success: true,
          message: 'Usuario obtenido exitosamente',
          data: results[0]
        });
      });
    }
    
    // POST /usuarios - Crear un nuevo usuario
    else if (pathname === '/usuarios' && method === 'POST') {
      const body = await parseBody(req);
      
      if (!body.nombre || !body.email) {
        sendJSON(res, 400, { error: 'Los campos nombre y email son requeridos' });
        return;
      }
      
      const sql = 'INSERT INTO usuario (nombre, email) VALUES (?, ?)';
      db.query(sql, [body.nombre, body.email], (err, result) => {
        if (err) {
          console.error('Error en INSERT:', err);
          sendJSON(res, 500, { error: 'Error en la base de datos', details: err.message });
          return;
        }
        sendJSON(res, 201, {
          success: true,
          message: 'Usuario creado exitosamente',
          data: {
            id: result.insertId,
            nombre: body.nombre,
            email: body.email
          }
        });
      });
    }
    
    // PUT /usuarios/:id - Actualizar un usuario
    else if (pathname.startsWith('/usuarios/') && method === 'PUT') {
      const userId = pathname.split('/')[2];
      if (!userId) {
        sendJSON(res, 400, { error: 'ID de usuario requerido' });
        return;
      }
      
      const body = await parseBody(req);
      
      if (!body.nombre && !body.email) {
        sendJSON(res, 400, { error: 'Al menos uno de los campos (nombre, email) debe ser proporcionado' });
        return;
      }
      
      // Construir la consulta dinámicamente
      const updates = [];
      const values = [];
      
      if (body.nombre) {
        updates.push('nombre = ?');
        values.push(body.nombre);
      }
      if (body.email) {
        updates.push('email = ?');
        values.push(body.email);
      }
      
      values.push(userId);
      const sql = `UPDATE usuario SET ${updates.join(', ')} WHERE id = ?`;
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Error en UPDATE:', err);
          sendJSON(res, 500, { error: 'Error en la base de datos', details: err.message });
          return;
        }
        if (result.affectedRows === 0) {
          sendJSON(res, 404, { error: 'Usuario no encontrado' });
          return;
        }
        sendJSON(res, 200, {
          success: true,
          message: 'Usuario actualizado exitosamente',
          affectedRows: result.affectedRows
        });
      });
    }
    
    // DELETE /usuarios/:id - Eliminar un usuario
    else if (pathname.startsWith('/usuarios/') && method === 'DELETE') {
      const userId = pathname.split('/')[2];
      if (!userId) {
        sendJSON(res, 400, { error: 'ID de usuario requerido' });
        return;
      }
      
      const sql = 'DELETE FROM usuario WHERE id = ?';
      db.query(sql, [userId], (err, result) => {
        if (err) {
          console.error('Error en DELETE:', err);
          sendJSON(res, 500, { error: 'Error en la base de datos', details: err.message });
          return;
        }
        if (result.affectedRows === 0) {
          sendJSON(res, 404, { error: 'Usuario no encontrado' });
          return;
        }
        sendJSON(res, 200, {
          success: true,
          message: 'Usuario eliminado exitosamente',
          affectedRows: result.affectedRows
        });
      });
    }
    
    // Ruta de salud del servidor
    else if (pathname === '/health' && method === 'GET') {
      sendJSON(res, 200, {
        success: true,
        message: 'Servidor funcionando correctamente',
        database: 'Conectado'
      });
    }
    
    // Ruta no encontrada
    else {
      sendJSON(res, 404, {
        error: 'Ruta no encontrada',
        path: pathname,
        method: method
      });
    }
    
  } catch (error) {
    console.error('Error en el servidor:', error);
    sendJSON(res, 500, {
      error: 'Error interno del servidor',
      details: error.message
    });
  }
});

// Iniciar el servidor
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Servidor HTTP ejecutándose en http://localhost:${PORT}`);
  console.log('Endpoints disponibles:');
  console.log('  GET    /usuarios        - Obtener todos los usuarios');
  console.log('  GET    /usuarios/:id    - Obtener un usuario por ID');
  console.log('  POST   /usuarios        - Crear un nuevo usuario');
  console.log('  PUT    /usuarios/:id    - Actualizar un usuario');
  console.log('  DELETE /usuarios/:id    - Eliminar un usuario');
  console.log('  GET    /health          - Estado del servidor');
});