import {
    crearTasaService,
    obtenerTasasService,
    editarTasaService
} from "../services/tasa.service.js";

export const crearTasa = async (req, res, next) => {
  try {
    const tasa = await crearTasaService(req.body);
    return res.status(201).json({
      message: "Tasa registrada correctamente.",
      tasa
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

export const obtenerTasas = async (req, res, next) => {
  try {
    const result = await obtenerTasasService(req.query);
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const editarTasa = async (req, res, next) => {
  try {
    const tasa = await editarTasaService(req.params.id, req.body);
    return res.status(200).json({
      message: "Tasa actualizada correctamente.",
      tasa
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};
