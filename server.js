const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Servir arquivos estáticos da pasta html
app.use(express.static(path.join(__dirname, "html")));

// Configuração do PostgreSQL (AWS RDS)
const pool = new Pool({
  user: "henriquePostgres",
  host: "easystorage-1.c9ie0wgqqtfv.us-east-2.rds.amazonaws.com",
  database: "easystoragedb",
  password: "pim5550101",
  port: 5432,
  ssl: { rejectUnauthorized: false }
});

// Teste de conexão
app.get("/", (req, res) => {
  res.send("API EasyStorage rodando 🚀");
});


// ===================== ROTAS USUÁRIO ===================== //

// Cadastro de usuário
app.post("/usuario", async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO usuario (nome, email, senha)
       VALUES ($1, $2, $3)
       RETURNING id_usuario, nome, email`,
      [nome, email, senha]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === "23505") { // violação de UNIQUE no email
      res.status(400).send("Email já cadastrado");
    } else {
      res.status(500).send("Erro ao cadastrar usuário");
    }
  }
});

// Listar usuários
app.get("/usuario", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM usuario");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao buscar usuários");
  }
});

// Login de usuário
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  try {
    const result = await pool.query(
      `SELECT id_usuario, nome, email
       FROM usuario
       WHERE email = $1 AND senha = $2`,
      [email, senha]
    );

    if (result.rows.length > 0) {
      res.json({ sucesso: true, usuario: result.rows[0] });
    } else {
      res.status(401).json({ sucesso: false, mensagem: "Credenciais inválidas" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro no login");
  }
});


// ===================== ROTAS ITENS ===================== //

// Criar item
app.post("/itens", async (req, res) => {
  const { codigo, nome, descricao, condicao } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO item (codigo, nome, descricao, condicao, data_entrada) VALUES ($1, $2, $3, $4, NOW()) RETURNING *",
      [codigo, nome, descricao, condicao]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao cadastrar item");
  }
});

// Listar todos os itens
app.get("/itens", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM item ORDER BY data_entrada DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao buscar itens");
  }
});

// Atualizar item
app.put("/itens/:id", async (req, res) => {
  const { id } = req.params;
  const { codigo, nome, descricao, condicao } = req.body;
  try {
    const result = await pool.query(
      "UPDATE item SET codigo=$1, nome=$2, descricao=$3, condicao=$4 WHERE id_item=$5 RETURNING *",
      [codigo, nome, descricao, condicao, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao atualizar item");
  }
});

// Deletar item (move para a tabela de saída)
app.delete("/itens/:id", async (req, res) => {
  const { id } = req.params;
  try {
    // Busca o item antes de remover
    const result = await pool.query("SELECT * FROM item WHERE id_item=$1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).send("Item não encontrado");
    }
    const item = result.rows[0];

    // Insere na tabela saida
    await pool.query(
      "INSERT INTO saida (codigo, nome, descricao, condicao, data_saida) VALUES ($1, $2, $3, $4, NOW())",
      [item.codigo, item.nome, item.descricao, item.condicao]
    );

    // Remove da tabela item
    await pool.query("DELETE FROM item WHERE id_item=$1", [id]);

    res.json({ sucesso: true, mensagem: "Item movido para saída" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao deletar item");
  }
});


// ===================== ROTAS SAÍDA ===================== //

// Listar itens removidos
app.get("/saida", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM saida ORDER BY data_saida DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao buscar itens removidos");
  }
});

// Excluir permanentemente um item da saída
app.delete("/saida/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM saida WHERE id_saida=$1", [id]);
    res.json({ sucesso: true, mensagem: "Item excluído definitivamente" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao excluir item da saída");
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});