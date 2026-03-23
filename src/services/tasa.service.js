import { Tasa } from "../models/index.js";

export const crearTasaService = async ({ valor }) => {
  if (!valor || isNaN(valor)) {
    throw { status: 400, message: "El valor de la tasa es obligatorio y debe ser numérico." };
  }

  return await Tasa.create({ valor });
};

export const obtenerTasasService = async ({ ultima }) => {
  if (ultima === "true") {
    return await Tasa.findOne({ order: [["fecha", "DESC"]] });
  }

  return await Tasa.findAll({ order: [["fecha", "DESC"]] });
};

export const editarTasaService = async (id, { valor }) => {
  const tasa = await Tasa.findByPk(id);

  if (!tasa) {
    throw { status: 404, message: "Tasa no encontrada." };
  }

  if (valor && isNaN(valor)) {
    throw { status: 400, message: "El valor debe ser numérico." };
  }

  await tasa.update({
    valor: valor ?? tasa.valor
  });

  return tasa;
};
