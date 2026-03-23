import { Prestamo, Cliente } from "../models/index.js";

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
    const totalPrestamos = await Prestamo.count();
    const totalPendientes = await Prestamo.count({ where: { estado: "pendiente" } });
    const totalPagados = await Prestamo.count({ where: { estado: "pagado" } });
    const montoPrestado = await Prestamo.sum("montoPrestado") || 0;
    const saldoPendiente = await Prestamo.sum("saldoPendiente") || 0;

    return {
        totalPrestamos,
        totalPendientes,
        totalPagados,
        montoPrestado,
        saldoPendiente
    };
};
