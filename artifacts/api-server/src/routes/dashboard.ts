import { Router } from "express";
import { db } from "@workspace/db";
import { apartmentsTable, contractsTable, paymentsTable, tenantsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const endOfMonthStr = endOfMonth.toISOString().split("T")[0];
    const startOfMonthStr = startOfMonth.toISOString().split("T")[0];
    const todayStr = today.toISOString().split("T")[0];

    const apartments = await db.select().from(apartmentsTable);
    const totalApartments = apartments.length;
    const rentedApartments = apartments.filter((a) => a.status === "rented").length;
    const availableApartments = apartments.filter((a) => a.status === "available").length;
    const maintenanceApartments = apartments.filter((a) => a.status === "maintenance").length;

    const activeContracts = await db.select().from(contractsTable).where(eq(contractsTable.status, "active"));
    const totalMonthlyRevenue = activeContracts.reduce((sum, c) => sum + parseFloat(c.monthlyRent), 0);

    const expiringContracts = activeContracts.filter((c) => c.endDate <= endOfMonthStr && c.endDate >= todayStr);

    const paymentsThisMonth = await db.select().from(paymentsTable).where(
      and(gte(paymentsTable.dueDate, startOfMonthStr), lte(paymentsTable.dueDate, endOfMonthStr))
    );

    const totalCollectedThisMonth = paymentsThisMonth.filter((p) => p.status === "paid").reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const totalPendingThisMonth = paymentsThisMonth.filter((p) => p.status === "pending").reduce((sum, p) => sum + parseFloat(p.amount), 0);

    const overduePayments = await db.select().from(paymentsTable).where(eq(paymentsTable.status, "overdue"));
    const totalOverdue = overduePayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

    res.json({
      totalApartments,
      rentedApartments,
      availableApartments,
      maintenanceApartments,
      totalMonthlyRevenue,
      totalCollectedThisMonth,
      totalPendingThisMonth,
      totalOverdue,
      activeContracts: activeContracts.length,
      expiringContractsThisMonth: expiringContracts.length,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/upcoming-payments", async (req, res) => {
  try {
    const today = new Date();
    const in30Days = new Date(today);
    in30Days.setDate(today.getDate() + 30);
    const todayStr = today.toISOString().split("T")[0];
    const in30DaysStr = in30Days.toISOString().split("T")[0];

    const payments = await db
      .select()
      .from(paymentsTable)
      .leftJoin(contractsTable, eq(paymentsTable.contractId, contractsTable.id))
      .leftJoin(apartmentsTable, eq(contractsTable.apartmentId, apartmentsTable.id))
      .leftJoin(tenantsTable, eq(contractsTable.tenantId, tenantsTable.id))
      .where(
        and(
          gte(paymentsTable.dueDate, todayStr),
          lte(paymentsTable.dueDate, in30DaysStr)
        )
      )
      .orderBy(paymentsTable.dueDate);

    const overduePayments = await db
      .select()
      .from(paymentsTable)
      .leftJoin(contractsTable, eq(paymentsTable.contractId, contractsTable.id))
      .leftJoin(apartmentsTable, eq(contractsTable.apartmentId, apartmentsTable.id))
      .leftJoin(tenantsTable, eq(contractsTable.tenantId, tenantsTable.id))
      .where(eq(paymentsTable.status, "overdue"))
      .orderBy(paymentsTable.dueDate);

    const allPayments = [...overduePayments, ...payments];

    const result = allPayments.map(({ payments, contracts, apartments, tenants }) => ({
      contractId: payments.contractId,
      apartmentUnit: apartments?.unitNumber ?? "غير محدد",
      tenantName: tenants?.name ?? "غير محدد",
      dueDate: payments.dueDate,
      amount: parseFloat(payments.amount),
      status: payments.status,
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get upcoming payments");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
