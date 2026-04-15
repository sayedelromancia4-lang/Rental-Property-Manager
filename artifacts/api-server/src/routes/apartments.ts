import { Router } from "express";
import { db } from "@workspace/db";
import { apartmentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateApartmentBody, UpdateApartmentBody } from "@workspace/api-zod";

const router = Router();

router.get("/apartments", async (req, res) => {
  try {
    const apartments = await db.select().from(apartmentsTable).orderBy(apartmentsTable.unitNumber);
    const result = apartments.map((a) => ({
      ...a,
      area: parseFloat(a.area),
      monthlyRent: parseFloat(a.monthlyRent),
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list apartments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/apartments", async (req, res) => {
  try {
    const body = CreateApartmentBody.parse(req.body);
    const [apartment] = await db.insert(apartmentsTable).values({
      unitNumber: body.unitNumber,
      floor: body.floor,
      bedrooms: body.bedrooms,
      bathrooms: body.bathrooms,
      area: String(body.area),
      status: body.status,
      monthlyRent: String(body.monthlyRent),
      description: body.description ?? null,
    }).returning();
    res.status(201).json({ ...apartment, area: parseFloat(apartment.area), monthlyRent: parseFloat(apartment.monthlyRent) });
  } catch (err) {
    req.log.error({ err }, "Failed to create apartment");
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/apartments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [apartment] = await db.select().from(apartmentsTable).where(eq(apartmentsTable.id, id));
    if (!apartment) return res.status(404).json({ error: "Apartment not found" });
    res.json({ ...apartment, area: parseFloat(apartment.area), monthlyRent: parseFloat(apartment.monthlyRent) });
  } catch (err) {
    req.log.error({ err }, "Failed to get apartment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/apartments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateApartmentBody.parse(req.body);
    const [apartment] = await db.update(apartmentsTable).set({
      unitNumber: body.unitNumber,
      floor: body.floor,
      bedrooms: body.bedrooms,
      bathrooms: body.bathrooms,
      area: String(body.area),
      status: body.status,
      monthlyRent: String(body.monthlyRent),
      description: body.description ?? null,
      updatedAt: new Date(),
    }).where(eq(apartmentsTable.id, id)).returning();
    if (!apartment) return res.status(404).json({ error: "Apartment not found" });
    res.json({ ...apartment, area: parseFloat(apartment.area), monthlyRent: parseFloat(apartment.monthlyRent) });
  } catch (err) {
    req.log.error({ err }, "Failed to update apartment");
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/apartments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(apartmentsTable).where(eq(apartmentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete apartment");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
