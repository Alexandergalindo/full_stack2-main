const filesystem = require('fs');

// Operaciones CRUD con archivos

// Crear un archivo con contenido inicial
filesystem.writeFile('archivo.txt', 'Inicio...', (error) => {
  if (error) throw error;
  console.log('El archivo ha sido creado');
});

// Leer el contenido del archivo
filesystem.readFile('archivo.txt', 'utf8', (error, contenido) => {
  if (error) throw error;
  console.log('Contenido del archivo:', contenido);
});

// Añadir contenido adicional al archivo existente
filesystem.appendFile('archivo.txt', '\nContenido adicional', (error) => {
  if (error) throw error;
  console.log('El archivo ha sido actualizado');
});

/*

// Eliminar el archivo
filesystem.unlink('archivo.txt', (error) => {
  if (error) throw error;
  console.log('El archivo ha sido eliminado');
});
*/

// Aquí podrías verificar si un archivo existe usando filesystem.existsSync o filesystem.access
