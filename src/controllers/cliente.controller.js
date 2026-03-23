import {
    crearClienteService,
    obtenerClientesService,
    editarClienteService,
    eliminarClienteService,
    obtenerPrestamosClienteService
} from "../services/cliente.service.js";

export const crearCliente = async (req, res, next) => {
  try {
    const cliente = await crearClienteService(req.body);
    return res.status(201).json({ message: "Cliente creado correctamente.", cliente });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}

export const obtenerClientes = async (req, res, next) => {
  try {
    const clientes = await obtenerClientesService();
    return res.status(200).json(clientes);
  } catch (err) {
    next(err);
  }
}

export const editarCliente = async (req, res, next) => {
  try {
    const cliente = await editarClienteService(req.params.id, req.body);
    return res.status(200).json({ message: "Cliente actualizado correctamente.", cliente });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}

export const eliminarCliente = async (req, res, next) => {
  try {
    await eliminarClienteService(req.params.id);
    return res.status(200).json({ message: "Cliente eliminado correctamente." });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}

export const obtenerPrestamosCliente = async (req, res, next) => {
  try {
    const prestamos = await obtenerPrestamosClienteService(req.params.id);
    return res.status(200).json(prestamos);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}