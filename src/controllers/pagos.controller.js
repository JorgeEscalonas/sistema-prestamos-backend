import {
  crearPagoService,
  obtenerPagosPorPrestamoService,
  obtenerTodosPagosService,
  obtenerPagoPorIdService,
  actualizarPagoService,
  eliminarPagoService
} from "../services/pago.service.js";

export const crearPago = async (req, res) => {
  try {
    const response = await crearPagoService(req.body);

    return res.json({
      mensaje: "Pago registrado con éxito",
      ...response
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error creating payment:", error);
    return res.status(500).json({ error: "Error al registrar pago" });
  }
};

export const obtenerPagosPorPrestamo = async (req, res) => {
  try {
    const pagos = await obtenerPagosPorPrestamoService(req.params.prestamoId);
    return res.json(pagos);
  } catch (error) {
    console.error("Error fetching payments:", error);
    return res.status(500).json({ error: "Error al obtener pagos" });
  }
};

export const obtenerTodosPagos = async (req, res) => {
  try {
    const pagos = await obtenerTodosPagosService(req.query.limit);
    return res.json(pagos);
  } catch (error) {
    console.error("Error fetching all payments:", error);
    return res.status(500).json({ error: "Error al obtener todos los pagos" });
  }
};

export const obtenerPagoPorId = async (req, res) => {
  try {
    const pago = await obtenerPagoPorIdService(req.params.id);
    return res.json(pago);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error fetching payment by ID:", error);
    return res.status(500).json({ error: "Error al obtener el pago" });
  }
};

export const actualizarPago = async (req, res) => {
  try {
    const response = await actualizarPagoService(req.params.id, req.body);

    return res.json({
      mensaje: "Pago actualizado con éxito",
      ...response
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error updating payment:", error);
    return res.status(500).json({ error: "Error al actualizar el pago" });
  }
};

export const eliminarPago = async (req, res) => {
  try {
    const response = await eliminarPagoService(req.params.id);

    return res.json({
      mensaje: "Pago eliminado con éxito",
      ...response
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error("Error deleting payment:", error);
    return res.status(500).json({ error: "Error al eliminar el pago" });
  }
};