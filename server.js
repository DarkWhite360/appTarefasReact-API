require('dotenv').config();

const express = require("express");
const cors = require("cors");

const tarefaRoutes = require("./src/routes/tarefaRoutes.js")
const responsavelRoutes = require("./src/routes/responsavelRoutes.js")

const {sequelize} = require ("./src/models/index.js");

const app = new express();

app.use(express.json());
//app.use(cors());

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/tarefas", tarefaRoutes);
app.use("/responsaveis", responsavelRoutes);

app.get("/", (req, res)=> {
    res.status(200).json({
        mensagem: "Rota Inicial"
    });
});

app.use((req, res)=> {
    res.status(404).json({
        erro: "Essa rota não existe!!!"
    })
})

const port = process.env.PORT || 5000;

async function iniciarServidor(){
    try{
        await sequelize.authenticate()
        console.log("Conexão com o banco de dados estabelecida com sucesso.");
        
        await sequelize.sync();
        //await sequelize.sync({alter: true});
        //await sequelize.sync({force: true});

        console.log("Tabelas sincronizadas com sucesso.");

        if (process.env.NODE_ENV !== "production") {
            app.listen(port, ()=> {
                console.log(`Servido rodando no link: http://localhost:${port}`);
            });
        }
        
    } catch(error){
        console.log("Não foi possível conectar ao banco de dados", error)
    }
}

iniciarServidor();
module.export = app;


