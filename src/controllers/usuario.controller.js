import {
    getUsuariosService,
    getUsuarioService,
    createUsuarioService,
    updateUsuarioService,
    deleteUsuarioService
} from "../services/usuario.service.js";

export const getUsuarios = async (req, res, next) => {
    try {
        const usuarios = await getUsuariosService();
        res.json(usuarios);
    } catch (err) {
        next(err);
    }
};

export const getUsuario = async (req, res, next) => {
    try {
        const usuario = await getUsuarioService(req.params.id);
        res.json(usuario);
    } catch (err) {
        if (err.status) return res.status(err.status).json({ message: err.message });
        next(err);
    }
};

export const createUsuario = async (req, res, next) => {
    try {
        const user = await createUsuarioService(req.body);
        return res.status(201).json({
            message: "Usuario creado correctamente.",
            user
        });
    } catch (err) {
        if (err.status) return res.status(err.status).json({ message: err.message });
        next(err);
    }
};

export const updateUsuario = async (req, res, next) => {
    try {
        const user = await updateUsuarioService(req.params.id, req.body);
        res.json({
            message: "Usuario actualizado correctamente",
            user
        });
    } catch (err) {
        if (err.status) return res.status(err.status).json({ message: err.message });
        next(err);
    }
};

export const deleteUsuario = async (req, res, next) => {
    try {
        await deleteUsuarioService(req.params.id);
        res.json({ message: "Usuario eliminado correctamente" });
    } catch (err) {
        if (err.status) return res.status(err.status).json({ message: err.message });
        next(err);
    }
};
