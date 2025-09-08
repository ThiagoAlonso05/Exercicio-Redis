const express = require("express");
const { createClient } = require("redis");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Conectando ao Redis
const client = createClient({
  url: "redis://redis:6379"
});

client.on("error", (err) => {
  console.error("Erro ao conectar no Redis:", err);
});

(async () => {
  await client.connect();
  console.log("✅ Conectado ao Redis");
})();

// Receber pedido
app.post("/pedido", async (req, res) => {
  try {
    const pedido = {
      itens: req.body.itens,
      data: new Date().toISOString()
    };

    // Armazena
    await client.lPush("pedidos", JSON.stringify(pedido));

    res.json({ status: "ok", pedido });
  } catch (error) {
    console.error("Erro ao salvar pedido:", error);
    res.status(500).json({ status: "erro", mensagem: "Não foi possível salvar o pedido" });
  }
});

// Lista de pedidos
app.get("/pedidos", async (req, res) => {
  try {
    const dados = await client.lRange("pedidos", 0, -1);
    const pedidos = dados.map(JSON.parse);
    res.json(pedidos);
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error);
    res.status(500).json({ status: "erro", mensagem: "Não foi possível buscar pedidos" });
  }
});

app.listen(3000, "0.0.0.0", () => {
  console.log("🚀 Servidor rodando na porta 3000");
});