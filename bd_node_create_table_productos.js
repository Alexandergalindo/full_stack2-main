const mysql = require("mysql2");

var con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "jueves"
});

con.connect((err)=>{
    if(err) throw err;
    console.log("Conexion a BDD exitosa");

    //Query: Create Table productos
    var query = `CREATE TABLE IF NOT EXISTS productos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        descripcion TEXT,
        precio DECIMAL(10, 2) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
    
    con.query(query, (err, result)=>{
        if(err) throw err;
        console.log("Tabla 'productos' creada exitosamente!");
        con.end();
    });
});

