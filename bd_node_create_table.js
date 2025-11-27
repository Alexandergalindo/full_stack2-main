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

    //Query: Create Table
    var query = "CREATE TABLE usuario (nombre VARCHAR(255), email VARCHAR(255))";
    con.query(query, (err, result)=>{
        if(err) throw err;
        console.log("Table Creada!");
    });

});