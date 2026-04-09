import { Prestamo, Cliente, Pago } from "../models/index.js";
import { Op } from "sequelize";

export const getPrestamosPendientesService = async () => {
    return await Prestamo.findAll({
        where: { estado: 'pendiente' },
        include: [{ model: Cliente }],
    });
};

export const getPrestamosPagadosService = async () => {
    return await Prestamo.findAll({
        where: { estado: 'pagado' },
        include: [{ model: Cliente }],
    });
};

export const getTotalesGeneralesService = async () => {
    const now = new Date();
    const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalPrestamos = await Prestamo.count();
    const totalPendientes = await Prestamo.count({
        where: { estado: "pendiente" },
    });
    const totalPagados = await Prestamo.count({
        where: { estado: "pagado" },
    });

    // Se consideran vencidos los que siguen pendientes y son de meses anteriores
    const totalVencidos = await Prestamo.count({
        where: {
            estado: "pendiente",
            createdAt: { [Op.lt]: startCurrentMonth }
        }
    });

    const montoPrestado = await Prestamo.sum("montoPrestado");
    const saldoPendiente = await Prestamo.sum("saldoPendiente");
    const totalRecaudado = await Pago.sum("monto");

    return {
        totalPrestamos,
        totalPendientes,
        totalPagados,
        totalVencidos,
        montoPrestado: montoPrestado || 0,
        saldoPendiente: saldoPendiente || 0,
        totalRecaudado: totalRecaudado || 0,
    };
};

export const getMetricasMensualesService = async () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const startCurrent = new Date(currentYear, currentMonth, 1);
    const endCurrent = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

    const startLast = new Date(currentYear, currentMonth - 1, 1);
    const endLast = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    const clientesMesActual = await Cliente.count({
        where: { createdAt: { [Op.between]: [startCurrent, endCurrent] } }
    });
    const clientesMesAnterior = await Cliente.count({
        where: { createdAt: { [Op.between]: [startLast, endLast] } }
    });

    let clientesPorcentaje = 0;
    if (clientesMesAnterior === 0) {
        clientesPorcentaje = clientesMesActual > 0 ? 100 : 0;
    } else {
        clientesPorcentaje = ((clientesMesActual - clientesMesAnterior) / clientesMesAnterior) * 100;
    }

    const prestamosMesActual = await Prestamo.count({
        where: { createdAt: { [Op.between]: [startCurrent, endCurrent] } }
    });
    const prestamosMesAnterior = await Prestamo.count({
        where: { createdAt: { [Op.between]: [startLast, endLast] } }
    });

    let prestamosPorcentaje = 0;
    if (prestamosMesAnterior === 0) {
        prestamosPorcentaje = prestamosMesActual > 0 ? 100 : 0;
    } else {
        prestamosPorcentaje = ((prestamosMesActual - prestamosMesAnterior) / prestamosMesAnterior) * 100;
    }

    return {
        clientes: {
            cantidad: clientesMesActual,
            porcentaje: parseFloat(clientesPorcentaje.toFixed(2)),
            mesAnterior: clientesMesAnterior
        },
        prestamos: {
            cantidad: prestamosMesActual,
            porcentaje: parseFloat(prestamosPorcentaje.toFixed(2)),
            mesAnterior: prestamosMesAnterior
        }
    };
};

export const getGraficaRentabilidadAnualService = async () => {
    const currentYear = new Date().getFullYear();
    const prestamos = await Prestamo.findAll({
        where: {
            createdAt: {
                [Op.between]: [new Date(`${currentYear}-01-01`), new Date(`${currentYear}-12-31`)]
            }
        }
    });

    const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const datosAnuales = Array.from({ length: 12 }, (_, i) => ({
        mes: mesesNombres[i],
        inversion: 0,
        ganancia: 0
    }));

    prestamos.forEach(p => {
        const mesIndex = p.createdAt.getMonth();
        const inversion = parseFloat(p.montoPrestado);
        const ganancia = parseFloat(p.montoTotal) - inversion;
        datosAnuales[mesIndex].inversion += inversion;
        datosAnuales[mesIndex].ganancia += ganancia;
    });

    return datosAnuales;
};

export const getGraficaFlujoCajaService = async (periodo) => {
    const pagos = await Pago.findAll({ order: [['createdAt', 'ASC']] });
    const prestamos = await Prestamo.findAll({ order: [['createdAt', 'ASC']] });

    const agruparPorFecha = (items, tipoDato) => {
        const grupos = {};
        items.forEach(item => {
            const fecha = new Date(item.createdAt);
            const year = fecha.getFullYear();
            let key = "";

            if (periodo === 'anual') {
                key = `${year}`;
            } else if (periodo === 'trimestral') {
                const q = Math.floor(fecha.getMonth() / 3) + 1;
                key = `${year}-Q${q}`;
            } else {
                const mes = String(fecha.getMonth() + 1).padStart(2, '0');
                key = `${year}-${mes}`;
            }

            if (!grupos[key]) grupos[key] = 0;
            const valor = tipoDato === 'prestamo' ? parseFloat(item.montoPrestado) : parseFloat(item.monto);
            grupos[key] += valor;
        });
        return grupos;
    };

    const ingresos = agruparPorFecha(pagos, 'pago');
    const egresos = agruparPorFecha(prestamos, 'prestamo');
    const allKeys = [...new Set([...Object.keys(ingresos), ...Object.keys(egresos)])].sort();

    return allKeys.map(key => ({
        periodo: key,
        ingresos: ingresos[key] || 0,
        egresos: egresos[key] || 0
    }));
};
