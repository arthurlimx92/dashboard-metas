const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors()); 
app.use(express.json());

let metas = [];

app.get('/metas', (req, res) => {
  res.json(metas);
});

app.post('/metas', (req, res) => {
  metas.push(req.body);
  res.json({ mensagem: 'Meta salva com sucesso!' }); 
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

