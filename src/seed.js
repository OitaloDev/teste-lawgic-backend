// backend/src/seed.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.formField.deleteMany();

  await prisma.formField.createMany({
    data: [
      { step: "CRIACAO", name: "titulo", label: "Título", type: "text", required: true, editable: true, order: 1 },
      { step: "CRIACAO", name: "descricao", label: "Descrição", type: "textarea", required: true, editable: true, order: 2 },
      { step: "CRIACAO", name: "dataAudiencia", label: "Data da audiência", type: "date", required: true, editable: true, order: 3 },
    ]
  });

  await prisma.formField.createMany({
    data: [
      { step: "NOTIFICADO", name: "titulo", label: "Título", type: "text", required: true, editable: true, order: 1 },
      { step: "NOTIFICADO", name: "descricao", label: "Descrição", type: "textarea", required: true, editable: true, order: 2 },
      { step: "NOTIFICADO", name: "dataAudiencia", label: "Data da audiência", type: "date", required: true, editable: true, order: 3 },
      { step: "NOTIFICADO", name: "nome", label: "Nome do(a) notificado(a)", type: "text", required: true, editable: true, order: 4 },
      { step: "NOTIFICADO", name: "email", label: "Email", type: "email", required: true, editable: true, order: 5, pattern: "^\\\S+@\\\S+\\\.\\\S+$" },
      { step: "NOTIFICADO", name: "telefone", label: "Telefone", type: "tel", required: true, editable: true, order: 6 },
      { step: "NOTIFICADO", name: "endereco", label: "Endereço completo", type: "text", required: true, editable: true, order: 7 },
    ]
  });

  await prisma.formField.createMany({
    data: [
      { step: "VALIDACAO", name: "titulo", label: "Título", type: "text", required: true, editable: false, order: 1 },
      { step: "VALIDACAO", name: "descricao", label: "Descrição", type: "textarea", required: true, editable: false, order: 2 },
      { step: "VALIDACAO", name: "dataAudiencia", label: "Data da audiência", type: "date", required: true, editable: false, order: 3 },
      { step: "VALIDACAO", name: "nome", label: "Nome do(a) notificado(a)", type: "text", required: true, editable: false, order: 4 },
      { step: "VALIDACAO", name: "email", label: "Email", type: "email", required: true, editable: false, order: 5 },
      { step: "VALIDACAO", name: "telefone", label: "Telefone", type: "tel", required: true, editable: false, order: 6 },
      { step: "VALIDACAO", name: "endereco", label: "Endereço completo", type: "text", required: true, editable: false, order: 7 },
    ]
  });

  console.log("Seed concluído.");
}

main().then(() => prisma.$disconnect()).catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
