import { Router } from "express";
import {
    getDashboardTotales,
    getDashboardMetricasMensuales,
    getDashboardGraficaFlujoCaja,
    getDashboardGraficaRentabilidad,
    getDashboardPrestamosVencidos
} from "../controllers/dashboard.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Endpoints especializados para el panel de administración
 */

/**
 * @swagger
 * /dashboard/totales:
 *   get:
 *     summary: Resumen General (KPI Cards)
 *     description: Obtiene los totales acumulados de la cartera para alimentar las tarjetas superiores del dashboard.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 montoPrestado:
 *                   type: number
 *                   example: 50000.00
 *                 totalRecaudado:
 *                   type: number
 *                   example: 20000.00
 *                 saldoPendiente:
 *                   type: number
 *                   example: 35000.00
 *                 totalVencidos:
 *                   type: integer
 *                   example: 5
 *                 totalActivos:
 *                   type: integer
 *                   example: 12
 *                 totalPagados:
 *                   type: integer
 *                   example: 8
 */
router.get("/totales", getDashboardTotales);

/**
 * @swagger
 * /dashboard/metricas-mensuales:
 *   get:
 *     summary: Métricas de Crecimiento Mensual
 *     description: Comparativa del rendimiento del mes actual vs el anterior.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 clientes:
 *                   type: object
 *                   properties:
 *                     cantidad:
 *                       type: integer
 *                     porcentaje:
 *                       type: number
 *                     mesAnterior:
 *                       type: integer
 *                 prestamos:
 *                   type: object
 *                   properties:
 *                     cantidad:
 *                       type: integer
 *                     porcentaje:
 *                       type: number
 *                     mesAnterior:
 *                       type: integer
 */
router.get("/metricas-mensuales", getDashboardMetricasMensuales);

/**
 * @swagger
 * /dashboard/grafica-flujo-caja:
 *   get:
 *     summary: Gráfica de Flujo de Caja (Ingresos vs Egresos)
 *     description: Retorna el histórico de entradas y salidas agrupadas por periodo.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: periodo
 *         schema:
 *           type: string
 *           enum: [mensual, trimestral, anual]
 *         description: Periodo de agrupación.
 *     responses:
 *       200:
 *         description: Datos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   mes:
 *                     type: string
 *                   entrada:
 *                     type: number
 *                   salida:
 *                     type: number
 */
router.get("/grafica-flujo-caja", getDashboardGraficaFlujoCaja);

/**
 * @swagger
 * /dashboard/grafica-rentabilidad:
 *   get:
 *     summary: Gráfica de Rentabilidad (Intereses Ganados)
 *     description: Retorna el histórico de intereses ganados por mes del año actual.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   mes:
 *                     type: string
 *                   intereses:
 *                     type: number
 */
router.get("/grafica-rentabilidad", getDashboardGraficaRentabilidad);

/**
 * @swagger
 * /dashboard/prestamos-vencidos:
 *   get:
 *     summary: Alertas de Préstamos Vencidos Críticos
 *     description: Lista los 10 préstamos pendientes más antiguos (más de un mes de atraso).
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   cliente:
 *                     type: object
 *                   saldoPendiente:
 *                     type: number
 *                   diasAtraso:
 *                     type: integer
 *                   ultimaFechaPago:
 *                     type: string
 *                     format: date-time
 */
router.get("/prestamos-vencidos", getDashboardPrestamosVencidos);

export default router;
