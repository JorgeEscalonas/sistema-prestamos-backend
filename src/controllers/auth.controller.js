import {
    registerService,
    loginService
} from "../services/auth.service.js";

export const register = async (req, res, next) => {
    try {
        const user = await registerService(req.body);
        return res.status(201).json({
            message: "Usuario creado correctamente.",
            user
        });
    } catch (err) {
        if (err.status) return res.status(err.status).json({ message: err.message });
        next(err);
    }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginService(req.body);
    return res.status(200).json({
      message: "Autenticación exitosa.",
      ...result
    });
} catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err)
  }
}