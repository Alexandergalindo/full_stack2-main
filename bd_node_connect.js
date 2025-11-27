const mysql = require("mysql2");

var con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root"
});

con.connect((err)=>{
    if(err) throw err;
    console.log("Conexion a BDD exitosa");

    //Crear una BD
    con.query("CREATE DATABASE jueves", (err, result)=>{
        if(err) throw err;
        console.log("BD Creada!");
    });
    
});