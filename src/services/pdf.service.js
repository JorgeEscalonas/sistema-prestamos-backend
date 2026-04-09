import { Prestamo, Cliente } from "../models/index.js";
import { Op } from "sequelize";

export const getDatosPdfPendientesService = async () => {
    return await Prestamo.findAll({
        where: { estado: "pendiente" },
        include: [{ model: Cliente }],
    });
};

export const getDatosPdfPagadosService = async () => {
    return await Prestamo.findAll({
        where: { estado: "pagado" },
        include: [{ model: Cliente }],
    });
};

export const getDatosPdfGeneralService = async () => {
    const now = new Date();
    const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalPrestamos = await Prestamo.count();
    const totalPendientes = await Prestamo.count({ where: { estado: "pendiente" } });
    const totalPagados = await Prestamo.count({ where: { estado: "pagado" } });

    const totalVencidos = await Prestamo.count({
        where: {
            estado: "pendiente",
            createdAt: { [Op.lt]: startCurrentMonth }
        }
    });

    const montoPrestado = await Prestamo.sum("montoPrestado") || 0;
    const saldoPendiente = await Prestamo.sum("saldoPendiente") || 0;

    return {
        totalPrestamos,
        totalPendientes,
        totalPagados,
        totalVencidos,
        montoPrestado,
        saldoPendiente
    };
};
