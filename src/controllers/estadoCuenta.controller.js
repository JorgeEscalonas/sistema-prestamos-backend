import {
    getPrestamosPendientesService,
    getPrestamosPagadosService,
    getTotalesGeneralesService,
    getMetricasMensualesService,
    getGraficaRentabilidadAnualService,
    getGraficaFlujoCajaService
} from "../services/estadoCuenta.service.js";

export const getPrestamosPendientes = async (req, res) => {
    try {
        const prestamos = await getPrestamosPendientesService();
        res.json(prestamos);
    } catch (error) {
        console.error("Error al obtener préstamos pendientes:", error);
        res.status(500).json({ message: "Error al obtener préstamos pendientes" });
    }
}

export const getPrestamosPagados = async (req, res) => {
    try {
        const prestamos = await getPrestamosPagadosService();
        res.json(prestamos);
    } catch (error) {
        console.error("Error al obtener préstamos pagados:", error);
        res.status(500).json({ message: "Error al obtener préstamos pagados" });
    }
}

export const getTotalesGenerales = async (req, res) => {
    try {
        const totales = await getTotalesGeneralesService();
        res.json(totales);
    } catch (error) {
        console.error("Error al obtener totales generales:", error);
        res.status(500).json({ message: "Error al obtener totales generales" });
    }
}

export const getMetricasMensuales = async (req, res) => {
    try {
        const metricas = await getMetricasMensualesService();
        res.json(metricas);
    } catch (error) {
        console.error("Error obteniendo métricas mensuales:", error);
        res.status(500).json({ message: "Error calculando métricas mensuales" });
    }
};

export const getGraficaRentabilidadAnual = async (req, res) => {
    try {
        const data = await getGraficaRentabilidadAnualService();
        res.json(data);
    } catch (error) {
        console.error("Error generando gráfica anual:", error);
        res.status(500).json({ message: "Error generando gráfica anual" });
    }
};

export const getGraficaFlujoCaja = async (req, res) => {
    try {
        const data = await getGraficaFlujoCajaService(req.query.periodo);
        res.json(data);
    } catch (error) {
        console.error("Error generando gráfica flujo caja:", error);
        res.status(500).json({ message: "Error generando gráfica flujo caja" });
    }
};
