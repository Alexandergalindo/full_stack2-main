const httpModule = require('http');
const urlModule = require('url');
const fsPromises = require('fs').promises;
const pathModule = require('path');
const mysql = require('mysql2');

// Configuración de conexión a MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'jueves'
});

// Conectar a la base de datos
db.connect((err) => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
        return;
    }
    console.log('Conectado a la base de datos MySQL');
});

// Función para registrar logs de peticiones
async function registrarLog(method, url) {
    const timestamp = new Date().toISOString();
    const mensajeLog = `[${timestamp}] Método: ${method} | URL: ${url}\n`;
    const rutaArchivoLog = pathModule.join(__dirname, 'log.txt');

    try {
        await fsPromises.appendFile(rutaArchivoLog, mensajeLog);
    } catch (error) {
        console.error('Error al escribir en el archivo de log:', error);
    }
}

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
                resolve({});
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
    res.end(JSON.stringify(data, null, 2));
}

// Crear servidor HTTP
const servidor = httpModule.createServer(async (solicitud, respuesta) => {
    // Parsear URL y query parameters
    const parsedUrl = urlModule.parse(solicitud.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;
    const method = solicitud.method;

    // Registrar log de la petición
    await registrarLog(method, solicitud.url);

    // Manejar CORS preflight
    if (method === 'OPTIONS') {
        sendJSON(respuesta, 200, { message: 'OK' });
        return;
    }

    try {
        // ========== GET /productos - Obtener todos los productos ==========
        if (pathname === '/productos' && method === 'GET') {
            // Si hay query parameter 'id', obtener producto específico
            if (query.id) {
                const productoId = parseInt(query.id);
                if (isNaN(productoId)) {
                    sendJSON(respuesta, 400, { 
                        error: 'ID inválido',
                        message: 'El parámetro id debe ser un número válido'
                    });
                    return;
                }

                const sql = 'SELECT * FROM productos WHERE id = ?';
                db.query(sql, [productoId], (err, results) => {
                    if (err) {
                        console.error('Error en SELECT:', err);
                        sendJSON(respuesta, 500, { 
                            error: 'Error en la base de datos', 
                            details: err.message 
                        });
                        return;
                    }
                    if (results.length === 0) {
                        sendJSON(respuesta, 404, { 
                            error: 'Producto no encontrado',
                            message: `No se encontró un producto con id ${productoId}`
                        });
                        return;
                    }
                    sendJSON(respuesta, 200, {
                        success: true,
                        message: 'Producto obtenido exitosamente',
                        data: results[0]
                    });
                });
            } else {
                // Obtener todos los productos
                const sql = 'SELECT * FROM productos ORDER BY id DESC';
                db.query(sql, (err, results) => {
                    if (err) {
                        console.error('Error en SELECT:', err);
                        sendJSON(respuesta, 500, { 
                            error: 'Error en la base de datos', 
                            details: err.message 
                        });
                        return;
                    }
                    sendJSON(respuesta, 200, {
                        success: true,
                        message: 'Productos obtenidos exitosamente',
                        data: results,
                        total: results.length
                    });
                });
            }
        }

        // ========== POST /productos - Crear un nuevo producto ==========
        else if (pathname === '/productos' && method === 'POST') {
            const body = await parseBody(solicitud);
            
            // Validar campos requeridos
            if (!body.nombre || !body.precio) {
                sendJSON(respuesta, 400, { 
                    error: 'Campos requeridos faltantes',
                    message: 'Los campos nombre y precio son obligatorios'
                });
                return;
            }

            const nombre = body.nombre;
            const descripcion = body.descripcion || '';
            const precio = parseFloat(body.precio);
            const stock = parseInt(body.stock) || 0;

            if (isNaN(precio) || precio < 0) {
                sendJSON(respuesta, 400, { 
                    error: 'Precio inválido',
                    message: 'El precio debe ser un número válido mayor o igual a 0'
                });
                return;
            }

            const sql = 'INSERT INTO productos (nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?)';
            db.query(sql, [nombre, descripcion, precio, stock], (err, result) => {
                if (err) {
                    console.error('Error en INSERT:', err);
                    sendJSON(respuesta, 500, { 
                        error: 'Error en la base de datos', 
                        details: err.message 
                    });
                    return;
                }
                sendJSON(respuesta, 201, {
                    success: true,
                    message: 'Producto creado exitosamente',
                    data: {
                        id: result.insertId,
                        nombre: nombre,
                        descripcion: descripcion,
                        precio: precio,
                        stock: stock
                    }
                });
            });
        }

        // ========== PUT /productos - Actualizar un producto ==========
        else if (pathname === '/productos' && method === 'PUT') {
            const body = await parseBody(solicitud);
            
            if (!body.id) {
                sendJSON(respuesta, 400, { 
                    error: 'ID requerido',
                    message: 'Debe proporcionar el id del producto a actualizar'
                });
                return;
            }

            const productoId = parseInt(body.id);
            if (isNaN(productoId)) {
                sendJSON(respuesta, 400, { 
                    error: 'ID inválido',
                    message: 'El id debe ser un número válido'
                });
                return;
            }

            // Construir la consulta dinámicamente con los campos proporcionados
            const updates = [];
            const values = [];
            
            if (body.nombre !== undefined) {
                updates.push('nombre = ?');
                values.push(body.nombre);
            }
            if (body.descripcion !== undefined) {
                updates.push('descripcion = ?');
                values.push(body.descripcion);
            }
            if (body.precio !== undefined) {
                const precio = parseFloat(body.precio);
                if (isNaN(precio) || precio < 0) {
                    sendJSON(respuesta, 400, { 
                        error: 'Precio inválido',
                        message: 'El precio debe ser un número válido mayor o igual a 0'
                    });
                    return;
                }
                updates.push('precio = ?');
                values.push(precio);
            }
            if (body.stock !== undefined) {
                const stock = parseInt(body.stock);
                if (isNaN(stock)) {
                    sendJSON(respuesta, 400, { 
                        error: 'Stock inválido',
                        message: 'El stock debe ser un número entero válido'
                    });
                    return;
                }
                updates.push('stock = ?');
                values.push(stock);
            }

            if (updates.length === 0) {
                sendJSON(respuesta, 400, { 
                    error: 'Campos requeridos',
                    message: 'Debe proporcionar al menos un campo para actualizar (nombre, descripcion, precio, stock)'
                });
                return;
            }

            values.push(productoId);
            const sql = `UPDATE productos SET ${updates.join(', ')} WHERE id = ?`;
            
            db.query(sql, values, (err, result) => {
                if (err) {
                    console.error('Error en UPDATE:', err);
                    sendJSON(respuesta, 500, { 
                        error: 'Error en la base de datos', 
                        details: err.message 
                    });
                    return;
                }
                if (result.affectedRows === 0) {
                    sendJSON(respuesta, 404, { 
                        error: 'Producto no encontrado',
                        message: `No se encontró un producto con id ${productoId}`
                    });
                    return;
                }
                sendJSON(respuesta, 200, {
                    success: true,
                    message: 'Producto actualizado exitosamente',
                    affectedRows: result.affectedRows
                });
            });
        }

        // ========== DELETE /productos - Eliminar un producto ==========
        else if (pathname === '/productos' && method === 'DELETE') {
            // El id puede venir en query parameter o en el body
            let productoId;
            
            if (query.id) {
                productoId = parseInt(query.id);
            } else {
                const body = await parseBody(solicitud);
                if (body.id) {
                    productoId = parseInt(body.id);
                }
            }

            if (!productoId || isNaN(productoId)) {
                sendJSON(respuesta, 400, { 
                    error: 'ID requerido',
                    message: 'Debe proporcionar el id del producto a eliminar (en query parameter ?id=X o en el body)'
                });
                return;
            }

            const sql = 'DELETE FROM productos WHERE id = ?';
            db.query(sql, [productoId], (err, result) => {
                if (err) {
                    console.error('Error en DELETE:', err);
                    sendJSON(respuesta, 500, { 
                        error: 'Error en la base de datos', 
                        details: err.message 
                    });
                    return;
                }
                if (result.affectedRows === 0) {
                    sendJSON(respuesta, 404, { 
                        error: 'Producto no encontrado',
                        message: `No se encontró un producto con id ${productoId}`
                    });
                    return;
                }
                sendJSON(respuesta, 200, {
                    success: true,
                    message: 'Producto eliminado exitosamente',
                    affectedRows: result.affectedRows
                });
            });
        }

        // ========== Ruta no encontrada ==========
        else {
            sendJSON(respuesta, 404, {
                error: 'Recurso no encontrado',
                message: 'La ruta solicitada no existe',
                path: pathname,
                method: method
            });
        }

    } catch (error) {
        console.error('Error en el servidor:', error);
        sendJSON(respuesta, 500, {
            error: 'Error interno del servidor',
            details: error.message
        });
    }
});

// Iniciar el servidor
const PORT = 3000;
servidor.listen(PORT, () => {
    console.log('========================================');
    console.log('Servidor API de Productos iniciado');
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log('========================================');
    console.log('Endpoints disponibles:');
    console.log('  GET    /productos        - Obtener todos los productos');
    console.log('  GET    /productos?id=3   - Obtener un producto específico');
    console.log('  POST   /productos        - Crear un nuevo producto');
    console.log('  PUT    /productos        - Actualizar un producto (requiere id en body)');
    console.log('  DELETE /productos?id=3   - Eliminar un producto');
    console.log('========================================');
});

