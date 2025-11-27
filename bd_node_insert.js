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

    //Query: Create user
    var query = "INSERT INTO usuario (nombre, email) VALUES ('pepe2', 'pepe@ciaf.edu.co')";
    con.query(query, (err, result)=>{
        if(err) throw err;
        console.log("Usuario Creado!");
    });

});