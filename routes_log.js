const httpModule = require('http');
const fsPromises = require('fs').promises; // Usamos promesas para operaciones con archivos
const pathModule = require('path');
const osModule = require('os');
const EventEmitter = require('events');

const emisorEventos = new EventEmitter();

// Listener para cuando un archivo es leído con éxito
emisorEventos.on('archivoLeido', (nombreArchivo) => {
    console.log(`El archivo "${nombreArchivo}" ha sido leído correctamente.`);
});

// Función asíncrona para registrar logs de cada petición
async function registrarPeticion(solicitud) {
    const mensajeLog = `[${new Date().toISOString()}] ${solicitud.method} ${solicitud.url}\n`;
    const rutaArchivoLog = pathModule.join(__dirname, 'log.txt');

    try {
        await fsPromises.appendFile(rutaArchivoLog, mensajeLog);
    } catch (error) {
        console.error('Error al escribir en el archivo de log:', error);
    }
}

// Crear servidor HTTP
const servidor = httpModule.createServer(async (solicitud, respuesta) => {
    // Registrar cada petición
    await registrarPeticion(solicitud);

    if (solicitud.url === '/') {
        const rutaArchivoMensaje = pathModule.join(__dirname, 'message.txt');

        try {
            const contenido = await fsPromises.readFile(rutaArchivoMensaje, 'utf8');
            emisorEventos.emit('archivoLeido', 'message.txt');
            respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
            respuesta.end(contenido);
        } catch (error) {
            respuesta.writeHead(500, { 'Content-Type': 'text/plain' });
            respuesta.end('Error al leer el archivo.');
        }

    } else if (solicitud.url === '/info') {
        // Obtener información del sistema
        const infoSistema = {
            plataforma: osModule.platform(),
            arquitectura: osModule.arch(),
            memoriaLibre: osModule.freemem(),
            memoriaTotal: osModule.totalmem(),
            tiempoActivo: osModule.uptime()
        };

        respuesta.writeHead(200, { 'Content-Type': 'application/json' });
        respuesta.end(JSON.stringify(infoSistema, null, 2));

    } else if (solicitud.url === '/time') {
        // Obtener hora actual del servidor
        const horaActual = new Date().toLocaleString();

        respuesta.writeHead(200, { 'Content-Type': 'text/plain' });
        respuesta.end(`Hora actual del servidor: ${horaActual}`);

    } else {
        // Ruta no encontrada
        respuesta.writeHead(404, { 'Content-Type': 'text/plain' });
        respuesta.end('Página no encontrada');
    }
});

// Iniciar el servidor en el puerto 3000
servidor.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000/');
});
