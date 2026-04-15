import { Router } from "express";
import { db } from "@workspace/db";
import { contractsTable, apartmentsTable, tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateContractBody, UpdateContractBody } from "@workspace/api-zod";

const router = Router();

function formatContract(c: typeof contractsTable.$inferSelect, apartment?: typeof apartmentsTable.$inferSelect | null, tenant?: typeof tenantsTable.$inferSelect | null) {
  return {
    ...c,
    monthlyRent: parseFloat(c.monthlyRent),
    depositAmount: parseFloat(c.depositAmount),
    apartment: apartment ? { ...apartment, area: parseFloat(apartment.area), monthlyRent: parseFloat(apartment.monthlyRent) } : null,
    tenant: tenant ?? null,
  };
}

router.get("/contracts", async (req, res) => {
  try {
    const contracts = await db
      .select()
      .from(contractsTable)
      .leftJoin(apartmentsTable, eq(contractsTable.apartmentId, apartmentsTable.id))
      .leftJoin(tenantsTable, eq(contractsTable.tenantId, tenantsTable.id))
      .orderBy(contractsTable.createdAt);

    const result = contracts.map(({ contracts, apartments, tenants }) =>
      formatContract(contracts, apartments, tenants)
    );
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list contracts");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/contracts", async (req, res) => {
  try {
    const body = CreateContractBody.parse(req.body);
    const [contract] = await db.insert(contractsTable).values({
      apartmentId: body.apartmentId,
      tenantId: body.tenantId,
      startDate: body.startDate,
      endDate: body.endDate,
      monthlyRent: String(body.monthlyRent),
      depositAmount: String(body.depositAmount),
      paymentDayOfMonth: body.paymentDayOfMonth,
      status: body.status,
      notes: body.notes ?? null,
    }).returning();

    if (body.status === "active") {
      await db.update(apartmentsTable).set({ status: "rented", updatedAt: new Date() }).where(eq(apartmentsTable.id, body.apartmentId));
    }

    const [apartment] = await db.select().from(apartmentsTable).where(eq(apartmentsTable.id, contract.apartmentId));
    const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, contract.tenantId));

    res.status(201).json(formatContract(contract, apartment, tenant));
  } catch (err) {
    req.log.error({ err }, "Failed to create contract");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/contracts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
      .select()
      .from(contractsTable)
      .leftJoin(apartmentsTable, eq(contractsTable.apartmentId, apartmentsTable.id))
      .leftJoin(tenantsTable, eq(contractsTable.tenantId, tenantsTable.id))
      .where(eq(contractsTable.id, id));

    if (!row) return res.status(404).json({ error: "Contract not found" });
    res.json(formatContract(row.contracts, row.apartments, row.tenants));
  } catch (err) {
    req.log.error({ err }, "Failed to get contract");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/contracts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateContractBody.parse(req.body);
    const [contract] = await db.update(contractsTable).set({
      apartmentId: body.apartmentId,
      tenantId: body.tenantId,
      startDate: body.startDate,
      endDate: body.endDate,
      monthlyRent: String(body.monthlyRent),
      depositAmount: String(body.depositAmount),
      paymentDayOfMonth: body.paymentDayOfMonth,
      status: body.status,
      notes: body.notes ?? null,
      updatedAt: new Date(),
    }).where(eq(contractsTable.id, id)).returning();

    if (!contract) return res.status(404).json({ error: "Contract not found" });

    const [apartment] = await db.select().from(apartmentsTable).where(eq(apartmentsTable.id, contract.apartmentId));
    const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, contract.tenantId));

    res.json(formatContract(contract, apartment, tenant));
  } catch (err) {
    req.log.error({ err }, "Failed to update contract");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/contracts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [contract] = await db.select().from(contractsTable).where(eq(contractsTable.id, id));
    if (contract) {
      await db.update(apartmentsTable).set({ status: "available", updatedAt: new Date() }).where(eq(apartmentsTable.id, contract.apartmentId));
    }
    await db.delete(contractsTable).where(eq(contractsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete contract");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
