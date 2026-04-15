import { Router } from "express";
import { db } from "@workspace/db";
import { tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateTenantBody, UpdateTenantBody } from "@workspace/api-zod";

const router = Router();

router.get("/tenants", async (req, res) => {
  try {
    const tenants = await db.select().from(tenantsTable).orderBy(tenantsTable.name);
    res.json(tenants);
  } catch (err) {
    req.log.error({ err }, "Failed to list tenants");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/tenants", async (req, res) => {
  try {
    const body = CreateTenantBody.parse(req.body);
    const [tenant] = await db.insert(tenantsTable).values({
      name: body.name,
      phone: body.phone,
      email: body.email ?? null,
      nationalId: body.nationalId,
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json(tenant);
  } catch (err) {
    req.log.error({ err }, "Failed to create tenant");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/tenants/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, id));
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });
    res.json(tenant);
  } catch (err) {
    req.log.error({ err }, "Failed to get tenant");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/tenants/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateTenantBody.parse(req.body);
    const [tenant] = await db.update(tenantsTable).set({
      name: body.name,
      phone: body.phone,
      email: body.email ?? null,
      nationalId: body.nationalId,
      notes: body.notes ?? null,
      updatedAt: new Date(),
    }).where(eq(tenantsTable.id, id)).returning();
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });
    res.json(tenant);
  } catch (err) {
    req.log.error({ err }, "Failed to update tenant");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/tenants/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(tenantsTable).where(eq(tenantsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete tenant");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
