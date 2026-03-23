import {
  crearPrestamoService,
  obtenerPrestamosService,
  editarPrestamoService,
  eliminarPrestamoService
} from "../services/prestamo.service.js";

export const crearPrestamo = async (req, res, next) => {
  try {
    const prestamo = await crearPrestamoService(req.body);

    return res.status(201).json({
      message: "Préstamo creado correctamente.",
      prestamo
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    next(err);
  }
};

export const obtenerPrestamos = async (req, res, next) => {
  try {
    const prestamos = await obtenerPrestamosService({ 
      clienteId: req.query.clienteId, 
      limit: req.query.limit 
    });

    return res.status(200).json(prestamos);
  } catch (err) {
    next(err);
  }
};

export const editarPrestamo = async (req, res, next) => {
  try {
    const prestamo = await editarPrestamoService(req.params.id, req.body);

    return res.status(200).json({
      message: "Préstamo actualizado correctamente.",
      prestamo
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    next(err);
  }
};

export const eliminarPrestamo = async (req, res, next) => {
  try {
    await eliminarPrestamoService(req.params.id);

    return res.status(200).json({ message: "Préstamo eliminado correctamente." });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    next(err);
  }
};
