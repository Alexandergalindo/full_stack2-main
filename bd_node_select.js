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

    //Query: Select
    var query = "SELECT * FROM usuario";
    con.query(query, (err, result)=>{
        if(err) throw err;
        console.log(result);
    });

});
