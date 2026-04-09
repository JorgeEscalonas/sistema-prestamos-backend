import {
    getDashboardTotalesService,
    getDashboardMetricasMensualesService,
    getDashboardGraficaFlujoCajaService,
    getDashboardGraficaRentabilidadService,
    getDashboardPrestamosVencidosService
} from "../services/dashboard.service.js";

export const getDashboardTotales = async (req, res) => {
    try {
        const data = await getDashboardTotalesService();
        res.json(data);
    } catch (error) {
        console.error("Error al obtener totales del dashboard:", error);
        res.status(500).json({ message: "Error al obtener totales" });
    }
};

export const getDashboardMetricasMensuales = async (req, res) => {
    try {
        const data = await getDashboardMetricasMensualesService();
        res.json(data);
    } catch (error) {
        console.error("Error al obtener métricas mensuales del dashboard:", error);
        res.status(500).json({ message: "Error al obtener métricas mensuales" });
    }
};

export const getDashboardGraficaFlujoCaja = async (req, res) => {
    try {
        const data = await getDashboardGraficaFlujoCajaService(req.query.periodo);
        res.json(data);
    } catch (error) {
        console.error("Error al obtener gráfica de flujo de caja:", error);
        res.status(500).json({ message: "Error al obtener gráfica de flujo de caja" });
    }
};

export const getDashboardGraficaRentabilidad = async (req, res) => {
    try {
        const data = await getDashboardGraficaRentabilidadService();
        res.json(data);
    } catch (error) {
        console.error("Error al obtener gráfica de rentabilidad:", error);
        res.status(500).json({ message: "Error al obtener gráfica de rentabilidad" });
    }
};

export const getDashboardPrestamosVencidos = async (req, res) => {
    try {
        const data = await getDashboardPrestamosVencidosService();
        res.json(data);
    } catch (error) {
        console.error("Error al obtener préstamos vencidos críticos:", error);
        res.status(500).json({ message: "Error al obtener préstamos vencidos" });
    }
};
