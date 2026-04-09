import { Prestamo, Cliente, sequelize } from "../models/index.js";

export const crearPrestamoService = async ({ clienteId, montoPrestado, porcentaje }) => {
  if (!clienteId || !montoPrestado || !porcentaje) {
    throw { status: 400, message: "Todos los campos son obligatorios." };
  }

  const t = await sequelize.transaction();
  try {
    const cliente = await Cliente.findByPk(clienteId, { transaction: t });
    if (!cliente) {
      throw { status: 404, message: "Cliente no encontrado." };
    }

    const montoTotal = montoPrestado + (montoPrestado * (porcentaje / 100));

    const prestamo = await Prestamo.create({
      clienteId,
      montoPrestado,
      porcentaje,
      montoTotal,
      saldoPendiente: montoTotal,
      estado: "pendiente",
    }, { transaction: t });
    
    await t.commit();
    return prestamo;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const obtenerPrestamosService = async ({ clienteId, limit }) => {
  if (clienteId) {
    return await Prestamo.findAll({
      where: { clienteId },
      include: [{ model: Cliente }],
      order: [["createdAt", "DESC"]],
    });
  }
  
  return await Prestamo.findAll({
    include: [{ model: Cliente }],
    order: [["createdAt", "DESC"]],
    limit: limit ? parseInt(limit) : undefined,
  });
};

export const editarPrestamoService = async (id, { montoPrestado, porcentaje }) => {
  const t = await sequelize.transaction();
  try {
    const prestamo = await Prestamo.findByPk(id, { transaction: t });
    if (!prestamo) {
      throw { status: 404, message: "Préstamo no encontrado." };
    }

    let montoTotal = prestamo.montoTotal;

    if (montoPrestado || porcentaje) {
      const nuevoMonto = montoPrestado ?? prestamo.montoPrestado;
      const nuevoPorcentaje = porcentaje ?? prestamo.porcentaje;
      montoTotal = nuevoMonto + nuevoMonto * (nuevoPorcentaje / 100);
    }

    await prestamo.update({
      montoPrestado: montoPrestado ?? prestamo.montoPrestado,
      porcentaje: porcentaje ?? prestamo.porcentaje,
      montoTotal,
      saldoPendiente: montoTotal, // reiniciar saldo si editas
      estado: "pendiente",
    }, { transaction: t });

    await t.commit();
    return prestamo;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const eliminarPrestamoService = async (id) => {
  const t = await sequelize.transaction();
  try {
    const prestamo = await Prestamo.findByPk(id, { transaction: t });
    if (!prestamo) {
      throw { status: 404, message: "Préstamo no encontrado." };
    }

    await prestamo.destroy({ transaction: t });
    await t.commit();
    return true;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};
