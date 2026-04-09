import { Pago, Prestamo, Cliente, sequelize } from "../models/index.js";

export const crearPagoService = async ({ prestamoId, monto }) => {
  if (!prestamoId || !monto) {
    throw { status: 400, message: "prestamoId y monto son obligatorios" };
  }

  const t = await sequelize.transaction();
  try {
    const prestamo = await Prestamo.findByPk(prestamoId, { transaction: t });
    if (!prestamo) {
      throw { status: 404, message: "El préstamo no existe" };
    }

    if (monto > prestamo.saldoPendiente) {
      throw {
        status: 400,
        message: `El monto supera el saldo pendiente (${prestamo.saldoPendiente})`,
      };
    }

    const pago = await Pago.create({
      prestamoId,
      monto,
    }, { transaction: t });

    prestamo.saldoPendiente -= monto;
    if (prestamo.saldoPendiente <= 0) {
      prestamo.saldoPendiente = 0;
      prestamo.estado = "pagado";
    }

    await prestamo.save({ transaction: t });
    await t.commit();

    return {
      pago,
      nuevoSaldo: prestamo.saldoPendiente,
      estadoPrestamo: prestamo.estado,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const obtenerPagosPorPrestamoService = async (prestamoId) => {
  return await Pago.findAll({
    where: { prestamoId },
    include: [{ model: Prestamo, include: [{ model: Cliente }] }],
    order: [["fechaPago", "DESC"]],
  });
};

export const obtenerTodosPagosService = async (limit) => {
  return await Pago.findAll({
    include: [{ model: Prestamo, include: [{ model: Cliente }] }],
    order: [["fechaPago", "DESC"]],
    limit: limit ? parseInt(limit) : undefined,
  });
};

export const obtenerPagoPorIdService = async (id) => {
  const pago = await Pago.findByPk(id);
  if (!pago) {
    throw { status: 404, message: "Pago no encontrado" };
  }
  return pago;
};

export const actualizarPagoService = async (id, { monto }) => {
  if (!monto) {
    throw { status: 400, message: "El monto es obligatorio" };
  }

  const t = await sequelize.transaction();
  try {
    const pago = await Pago.findByPk(id, { transaction: t });
    if (!pago) {
      throw { status: 404, message: "Pago no encontrado" };
    }

    const prestamo = await Prestamo.findByPk(pago.prestamoId, { transaction: t });
    if (!prestamo) {
      throw { status: 404, message: "Préstamo asociado no encontrado" };
    }

    const diferenciaMonto = monto - pago.monto;

    if (prestamo.saldoPendiente - diferenciaMonto < 0) {
      throw {
        status: 400,
        message: `El nuevo monto causaría un saldo negativo. Saldo actual: ${prestamo.saldoPendiente}`,
      };
    }

    await pago.update({ monto }, { transaction: t });

    prestamo.saldoPendiente -= diferenciaMonto;

    if (prestamo.saldoPendiente <= 0) {
      prestamo.saldoPendiente = 0;
      prestamo.estado = "pagado";
    } else if (prestamo.estado === "pagado") {
      prestamo.estado = "activo";
    }

    await prestamo.save({ transaction: t });
    await t.commit();

    return {
      pago,
      nuevoSaldo: prestamo.saldoPendiente,
      estadoPrestamo: prestamo.estado,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const eliminarPagoService = async (id) => {
  const t = await sequelize.transaction();
  try {
    const pago = await Pago.findByPk(id, { transaction: t });
    if (!pago) {
      throw { status: 404, message: "Pago no encontrado" };
    }

    const prestamo = await Prestamo.findByPk(pago.prestamoId, { transaction: t });
    if (!prestamo) {
      throw { status: 404, message: "Préstamo asociado no encontrado" };
    }

    prestamo.saldoPendiente += pago.monto;

    if (prestamo.estado === "pagado" && prestamo.saldoPendiente > 0) {
      prestamo.estado = "activo";
    }

    await prestamo.save({ transaction: t });
    await pago.destroy({ transaction: t });
    
    await t.commit();

    return {
      nuevoSaldo: prestamo.saldoPendiente,
      estadoPrestamo: prestamo.estado,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};
