import { Router } from "express";
import { db } from "@workspace/db";
import { paymentsTable, contractsTable, apartmentsTable, tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePaymentBody, UpdatePaymentBody } from "@workspace/api-zod";

const router = Router();

async function formatPayment(p: typeof paymentsTable.$inferSelect) {
  const [contractRow] = await db
    .select()
    .from(contractsTable)
    .leftJoin(apartmentsTable, eq(contractsTable.apartmentId, apartmentsTable.id))
    .leftJoin(tenantsTable, eq(contractsTable.tenantId, tenantsTable.id))
    .where(eq(contractsTable.id, p.contractId));

  const contract = contractRow ? {
    ...contractRow.contracts,
    monthlyRent: parseFloat(contractRow.contracts.monthlyRent),
    depositAmount: parseFloat(contractRow.contracts.depositAmount),
    apartment: contractRow.apartments ? { ...contractRow.apartments, area: parseFloat(contractRow.apartments.area), monthlyRent: parseFloat(contractRow.apartments.monthlyRent) } : null,
    tenant: contractRow.tenants ?? null,
  } : null;

  return {
    ...p,
    amount: parseFloat(p.amount),
    contract,
  };
}

router.get("/payments", async (req, res) => {
  try {
    const payments = await db.select().from(paymentsTable).orderBy(paymentsTable.dueDate);
    const result = await Promise.all(payments.map(formatPayment));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list payments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/payments", async (req, res) => {
  try {
    const body = CreatePaymentBody.parse(req.body);
    const [payment] = await db.insert(paymentsTable).values({
      contractId: body.contractId,
      amount: String(body.amount),
      dueDate: body.dueDate,
      paidDate: body.paidDate ?? null,
      status: body.status,
      paymentMethod: body.paymentMethod ?? null,
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json(await formatPayment(payment));
  } catch (err) {
    req.log.error({ err }, "Failed to create payment");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/payments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, id));
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(await formatPayment(payment));
  } catch (err) {
    req.log.error({ err }, "Failed to get payment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/payments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdatePaymentBody.parse(req.body);
    const [payment] = await db.update(paymentsTable).set({
      contractId: body.contractId,
      amount: String(body.amount),
      dueDate: body.dueDate,
      paidDate: body.paidDate ?? null,
      status: body.status,
      paymentMethod: body.paymentMethod ?? null,
      notes: body.notes ?? null,
      updatedAt: new Date(),
    }).where(eq(paymentsTable.id, id)).returning();
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(await formatPayment(payment));
  } catch (err) {
    req.log.error({ err }, "Failed to update payment");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/payments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(paymentsTable).where(eq(paymentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete payment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/contracts/:id/payments", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const payments = await db.select().from(paymentsTable).where(eq(paymentsTable.contractId, id)).orderBy(paymentsTable.dueDate);
    const result = payments.map((p) => ({ ...p, amount: parseFloat(p.amount) }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get contract payments");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
