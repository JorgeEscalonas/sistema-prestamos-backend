import { Cliente, Prestamo } from "../models/index.js";

export const crearClienteService = async ({ nombre, cedula, telefono }) => {
  if (!nombre || !cedula || !telefono) {
    throw { status: 400, message: "Todos los campos son obligatorios." };
  }

  const existeCedula = await Cliente.findOne({ where: { cedula } });
  if (existeCedula) {
    throw { status: 409, message: "La cédula ya está registrada." };
  }

  return await Cliente.create({ nombre, cedula, telefono });
};

export const obtenerClientesService = async () => {
  return await Cliente.findAll({
    order: [["createdAt", "DESC"]],
  });
};

export const editarClienteService = async (id, { nombre, cedula, telefono }) => {
  const cliente = await Cliente.findByPk(id);
  if (!cliente) {
    throw { status: 404, message: "Cliente no encontrado." };
  }

  if (cedula && cedula !== cliente.cedula) {
    const cedulaUsada = await Cliente.findOne({ where: { cedula } });
    if (cedulaUsada) {
      throw { status: 409, message: "La cédula ya está registrada." };
    }
  }

  await cliente.update({
    nombre: nombre ?? cliente.nombre,
    cedula: cedula ?? cliente.cedula,
    telefono: telefono ?? cliente.telefono
  });

  return cliente;
};

export const eliminarClienteService = async (id) => {
  const cliente = await Cliente.findByPk(id);
  if (!cliente) {
    throw { status: 404, message: "Cliente no encontrado." };
  }

  await cliente.destroy();
  return true;
};

export const obtenerPrestamosClienteService = async (id) => {
  const cliente = await Cliente.findByPk(id);
  if (!cliente) {
    throw { status: 404, message: "Cliente no encontrado." };
  }

  return await Prestamo.findAll({
    where: { clienteId: id },
    order: [["createdAt", "DESC"]],
  });
};
