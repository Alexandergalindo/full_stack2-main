const httpModule = require('http');
const mathModule = require('./math');
const { stringify: convertirAString } = require('querystring');

// Resultado de sumar 5 y 3 usando el módulo math
const resultadoSuma = mathModule.add(5, 3);

// Crear el servidor HTTP
const servidor = httpModule.createServer((request, response) => {
  // Configurar cabecera y tipo de contenido de la respuesta
  response.writeHead(200, { 'Content-Type': 'text/plain' });
  // Enviar mensaje de saludo al cliente
  response.end('Hola mundo desde el servidor con node js\n'); 
});

// Iniciar el servidor en el puerto 3000
servidor.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});
