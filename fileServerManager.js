const filesystem = require('fs');
const httpModule = require('http');
const pathModule = require('path');
const EventEmitter = require('events');

const eventEmitter = new EventEmitter();

// Evento disparado cuando un archivo es leído correctamente
eventEmitter.on('archivoLeido', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" ha sido leído correctamente.`);
});

// Evento disparado cuando un archivo es actualizado
eventEmitter.on('archivoActualizado', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" ha sido actualizado.`);
});

// Evento disparado cuando un archivo es eliminado
eventEmitter.on('archivoEliminado', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" ha sido eliminado.`);
});

// Evento disparado cuando un archivo es escrito
eventEmitter.on('archivoEscrito', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" ha sido escrito.`);
});

// Función asincrónica para registrar logs de peticiones HTTP
async function registrarLog(metodo, urlPeticion) {
    const fechaActual = new Date().toISOString();
    const entradaLog = `${fechaActual} - ${metodo} - ${urlPeticion}\n`;
    const rutaLog = pathModule.join(__dirname, 'log.txt');
    try {
        await filesystem.promises.appendFile(rutaLog, entradaLog);
    } catch (error) {
        console.error('Error al escribir en el archivo de log:', error);
    }
}

// Ruta del archivo principal a manejar
const rutaArchivo = pathModule.join(__dirname, 'archivo.txt');

const servidor = httpModule.createServer(async (solicitud, respuesta) => {
    // Registrar cada petición en el log
    await registrarLog(solicitud.method, solicitud.url);

    // Manejo de rutas para /user con distintos métodos HTTP
    if (solicitud.url === '/user' && solicitud.method === 'GET') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ message: 'GET /user recibido' }));
    } else if (solicitud.url === '/user' && solicitud.method === 'POST') {
        respuesta.writeHead(201, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ message: 'POST /user recibido' }));
    } else if (solicitud.url === '/user' && solicitud.method === 'PUT') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ message: 'PUT /user recibido' }));
    } else if (solicitud.url === '/user' && solicitud.method === 'DELETE') {
        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify({ message: 'DELETE /user recibido' }));
    }
    // Ruta principal
    else if (solicitud.url === '/') {
        respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
        respuesta.end('Bienvenido al gestor de archivos.');
    }
    // Manejo de archivo en ruta /file con varios métodos
    else if (solicitud.url === '/file') {
        if (solicitud.method === 'GET') {
            // Leer el archivo y enviarlo en la respuesta
            filesystem.readFile(rutaArchivo, 'utf8', (error, datos) => {
                if (error) {
                    respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                    respuesta.end('Error al leer el archivo');
                    return;
                }

                eventEmitter.emit('archivoLeido', rutaArchivo);

                respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
                respuesta.end(datos);
            });
        } else if (solicitud.method === 'POST') {
            // Escribir (sobrescribir) contenido en el archivo
            let cuerpo = '';
            solicitud.on('data', trozo => {
                cuerpo += trozo.toString();
            });
            solicitud.on('end', () => {
                filesystem.writeFile(rutaArchivo, cuerpo, (error) => {
                    if (error) {
                        respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                        respuesta.end('Error al escribir en el archivo');
                        return;
                    }
                    eventEmitter.emit('archivoEscrito', rutaArchivo);
                    respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
                    respuesta.end('El archivo ha sido escrito');
                });
            });
        } else if (solicitud.method === 'PUT') {
            // Añadir contenido al archivo (append)
            filesystem.appendFile(rutaArchivo, '\nContenido adicional', (error) => {
                if (error) {
                    respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                    respuesta.end('Error al actualizar el archivo');
                    return;
                }

                eventEmitter.emit('archivoActualizado', rutaArchivo);

                respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
                respuesta.end("El archivo ha sido actualizado");
            });
        } else if (solicitud.method === 'DELETE') {
            // Eliminar el archivo
            filesystem.unlink(rutaArchivo, (error) => {
                if (error) {
                    respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
                    respuesta.end('Error al eliminar el archivo');
                    return;
                }

                eventEmitter.emit('archivoEliminado', rutaArchivo);

                respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
                respuesta.end("El archivo ha sido eliminado");
            });
        } else {
            // Método HTTP no permitido
            respuesta.writeHead(405, { 'Content-Type': 'text/plain' });
            respuesta.end('Método no permitido');
        }
    }
    // Ruta para leer el archivo de logs
    else if (solicitud.url === '/leer-log') {
        const rutaLogArchivo = pathModule.join(__dirname, 'log.txt');
        try {
            const datosLog = await filesystem.promises.readFile(rutaLogArchivo, 'utf8');
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(datosLog);
        } catch (error) {
            respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
            respuesta.end('Error al leer el archivo de logs');
        }
    }
    // Ruta no encontrada
    else {
        respuesta.writeHead(404, { 'Content-Type': 'text/plain' });
        respuesta.end('Ruta no encontrada');
    }
});

// Iniciar el servidor en el puerto 3000
servidor.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});
