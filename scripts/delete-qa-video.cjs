const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const user = await p.user.findUnique({ where: { email: "qa-video@example.com" }, include: { children: true } });
  if (!user) { console.log("no qa user"); return; }
  const kids = await p.child.deleteMany({ where: { parentId: user.id } });
  await p.user.delete({ where: { id: user.id } });
  console.log("deleted qa-video@example.com +", kids.count, "children");
})().catch(e => { console.error(e.message); process.exit(1); }).finally(() => p.$disconnect());
