import { Router, type IRouter } from "express";
import healthRouter from "./health";
import apartmentsRouter from "./apartments";
import tenantsRouter from "./tenants";
import contractsRouter from "./contracts";
import paymentsRouter from "./payments";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(apartmentsRouter);
router.use(tenantsRouter);
router.use(contractsRouter);
router.use(paymentsRouter);

export default router;
