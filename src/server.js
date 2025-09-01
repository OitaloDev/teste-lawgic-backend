// backend/src/server.js
import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

function parseDateOrThrow(value) {
  const d = new Date(value);
  if (isNaN(d.getTime())) throw new Error("Data inválida");
  return d;
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/notifications", async (_req, res) => {
  const items = await prisma.notification.findMany({ orderBy: { id: "desc" } });
  res.json(items);
});

app.get("/api/notifications/:id", async (req, res) => {
  const id = Number(req.params.id);
  const n = await prisma.notification.findUnique({ where: { id } });
  if (!n) return res.status(404).json({ error: "Notificação não encontrada" });
  res.json(n);
});

app.post("/api/notifications", async (req, res) => {
  try {
    const schema = z.object({
      titulo: z.string().min(3),
      descricao: z.string().min(3),
      dataAudiencia: z.string()
    });
    const body = schema.parse(req.body);
    const created = await prisma.notification.create({
      data: {
        titulo: body.titulo,
        descricao: body.descricao,
        dataAudiencia: parseDateOrThrow(body.dataAudiencia),
        status: "EM_ANDAMENTO"
      }
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message || "Erro ao criar" });
  }
});

app.put("/api/notifications/:id/notificado", async (req, res) => {
  const id = Number(req.params.id);
  const exists = await prisma.notification.findUnique({ where: { id } });
  if (!exists) return res.status(404).json({ error: "Notificação não encontrada" });

  const schema = z.object({
    titulo: z.string().min(3),
    descricao: z.string().min(3),
    dataAudiencia: z.string(),
    nome: z.string().min(3),
    email: z.string().email(),
    telefone: z.string().min(6),
    endereco: z.string().min(5)
  });

  try {
    const body = schema.parse(req.body);
    const updated = await prisma.notification.update({
      where: { id },
      data: {
        titulo: body.titulo,
        descricao: body.descricao,
        dataAudiencia: parseDateOrThrow(body.dataAudiencia),
        nome: body.nome,
        email: body.email,
        telefone: body.telefone,
        endereco: body.endereco,
        status: "VALIDACAO"
      }
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message || "Erro ao atualizar notificado" });
  }
});

app.post("/api/notifications/:id/validate", async (req, res) => {
  const id = Number(req.params.id);
  const exists = await prisma.notification.findUnique({ where: { id } });
  if (!exists) return res.status(404).json({ error: "Notificação não encontrada" });

  try {
    const schema = z.object({ needsMoreInfo: z.boolean() });
    const { needsMoreInfo } = schema.parse(req.body);
    const updated = await prisma.notification.update({
      where: { id },
      data: { status: needsMoreInfo ? "EM_ANDAMENTO" : "CONCLUIDO" }
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message || "Erro na validação" });
  }
});

app.get("/api/forms/:step", async (req, res) => {
  const step = String(req.params.step || "").toUpperCase();
  if (!["CRIACAO", "NOTIFICADO", "VALIDACAO"].includes(step)) {
    return res.status(400).json({ error: "Step inválido" });
  }
  const fields = await prisma.formField.findMany({ where: { step }, orderBy: { order: "asc" } });
  res.json(fields);
});

app.get("/api/notifications/:id/form", async (req, res) => {
  const id = Number(req.params.id);
  const n = await prisma.notification.findUnique({ where: { id } });
  if (!n) return res.status(404).json({ error: "Notificação não encontrada" });

  let step = "CRIACAO";
  if (n.status === "EM_ANDAMENTO") step = "NOTIFICADO";
  if (n.status === "VALIDACAO") step = "VALIDACAO";
  if (n.status === "CONCLUIDO") step = "VALIDACAO";

  const fields = await prisma.formField.findMany({ where: { step }, orderBy: { order: "asc" } });

  const values = {
    titulo: n.titulo,
    descricao: n.descricao,
    dataAudiencia: n.dataAudiencia.toISOString().slice(0, 10),
    nome: n.nome || "",
    email: n.email || "",
    telefone: n.telefone || "",
    endereco: n.endereco || ""
  };

  res.json({ step, fields, values, status: n.status });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log("Backend listening on", PORT));
