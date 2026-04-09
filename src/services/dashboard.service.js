import { Prestamo, Cliente, Pago, Tasa } from "../models/index.js";
import { Op } from "sequelize";

export const getDashboardTotalesService = async () => {
    const now = new Date();
    const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const montoPrestado = await Prestamo.sum("montoPrestado") || 0;
    const totalRecaudado = await Pago.sum("monto") || 0;
    const saldoPendiente = await Prestamo.sum("saldoPendiente") || 0;

    const totalVencidos = await Prestamo.count({
        where: {
            estado: "pendiente",
            createdAt: { [Op.lt]: startCurrentMonth }
        }
    });

    const totalActivos = await Prestamo.count({
        where: { estado: "pendiente" }
    });

    const totalPagados = await Prestamo.count({
        where: { estado: "pagado" }
    });

    return {
        montoPrestado,
        totalRecaudado,
        saldoPendiente,
        totalVencidos,
        totalActivos,
        totalPagados
    };
};

export const getDashboardMetricasMensualesService = async () => {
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

export const getDashboardGraficaFlujoCajaService = async (periodo = 'mensual') => {
    const pagos = await Pago.findAll({ order: [['createdAt', 'ASC']] });
    const prestamos = await Prestamo.findAll({ order: [['createdAt', 'ASC']] });

    const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const agruparPorFecha = (items, tipoDato) => {
        const grupos = {};
        items.forEach(item => {
            const fecha = new Date(item.createdAt);
            const year = fecha.getFullYear();
            let key = "";
            let displayKey = "";

            if (periodo === 'anual') {
                key = `${year}`;
                displayKey = key;
            } else if (periodo === 'trimestral') {
                const q = Math.floor(fecha.getMonth() / 3) + 1;
                key = `${year}-Q${q}`;
                displayKey = key;
            } else {
                const mesIdx = fecha.getMonth();
                key = `${year}-${String(mesIdx + 1).padStart(2, '0')}`;
                displayKey = mesesNombres[mesIdx];
            }

            if (!grupos[key]) grupos[key] = { value: 0, label: displayKey };
            const valor = tipoDato === 'prestamo' ? parseFloat(item.montoPrestado) : parseFloat(item.monto);
            grupos[key].value += valor;
        });
        return grupos;
    };

    const ingresos = agruparPorFecha(pagos, 'pago');
    const egresos = agruparPorFecha(prestamos, 'prestamo');
    const allKeys = [...new Set([...Object.keys(ingresos), ...Object.keys(egresos)])].sort();

    return allKeys.map(key => ({
        mes: ingresos[key]?.label || egresos[key]?.label || key,
        entrada: ingresos[key]?.value || 0,
        salida: egresos[key]?.value || 0
    }));
};

export const getDashboardGraficaRentabilidadService = async () => {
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
        intereses: 0
    }));

    prestamos.forEach(p => {
        const mesIndex = p.createdAt.getMonth();
        const inversion = parseFloat(p.montoPrestado);
        const ganancia = parseFloat(p.montoTotal) - inversion;
        datosAnuales[mesIndex].intereses += ganancia;
    });

    return datosAnuales;
};

export const getDashboardPrestamosVencidosService = async () => {
    const now = new Date();
    const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const prestamos = await Prestamo.findAll({
        where: {
            estado: "pendiente",
            createdAt: { [Op.lt]: startCurrentMonth }
        },
        include: [
            { model: Cliente, attributes: ["nombre", "cedula"] },
            { model: Pago, attributes: ["fechaPago"], order: [['fechaPago', 'DESC']], limit: 1 }
        ],
        order: [['createdAt', 'ASC']],
        limit: 10
    });

    return prestamos.map(p => {
        const diasAtraso = Math.floor((now - new Date(p.createdAt)) / (1000 * 60 * 60 * 24));
        const ultimaFechaPago = p.Pagos && p.Pagos.length > 0 ? p.Pagos[0].fechaPago : null;
        
        return {
            id: p.id,
            cliente: p.Cliente,
            saldoPendiente: p.saldoPendiente,
            diasAtraso,
            ultimaFechaPago
        };
    });
};
