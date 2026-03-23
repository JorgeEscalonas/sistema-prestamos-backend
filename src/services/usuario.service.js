import bcrypt from "bcrypt";
import { Usuario } from "../models/index.js";

const SALT_ROUNDS = 10;

export const getUsuariosService = async () => {
    return await Usuario.findAll({
        attributes: { exclude: ["password"] },
    });
};

export const getUsuarioService = async (id) => {
    const usuario = await Usuario.findByPk(id, {
        attributes: { exclude: ["password"] },
    });

    if (!usuario) {
        throw { status: 404, message: "Usuario no encontrado" };
    }

    return usuario;
};

export const createUsuarioService = async ({ nombre, cedula, password, rol = "operador" }) => {
    if (!nombre || !cedula || !password) {
        throw { status: 400, message: "Nombre, cédula y contraseña son obligatorios." };
    }

    const existing = await Usuario.findOne({ where: { cedula } });
    if (existing) {
        throw { status: 409, message: "La cédula ya está registrada." };
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    const usuario = await Usuario.create({
        nombre,
        cedula,
        password: hashed,
        rol,
    });

    return {
        id: usuario.id,
        nombre: usuario.nombre,
        cedula: usuario.cedula,
        rol: usuario.rol,
    };
};

export const updateUsuarioService = async (id, { nombre, cedula, password, rol }) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        throw { status: 404, message: "Usuario no encontrado" };
    }

    if (cedula && cedula !== usuario.cedula) {
        const existing = await Usuario.findOne({ where: { cedula } });
        if (existing) {
            throw { status: 409, message: "La cédula ya está registrada por otro usuario." };
        }
        usuario.cedula = cedula;
    }

    if (nombre) usuario.nombre = nombre;
    if (rol) {
        if (!['admin', 'operador'].includes(rol)) {
            throw { status: 400, message: "Rol inválido. Debe ser 'admin' u 'operador'." };
        }
        usuario.rol = rol;
    }

    if (password) {
        usuario.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    await usuario.save();

    return {
        id: usuario.id,
        nombre: usuario.nombre,
        cedula: usuario.cedula,
        rol: usuario.rol,
    };
};

export const deleteUsuarioService = async (id) => {
    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
        throw { status: 404, message: "Usuario no encontrado" };
    }

    await usuario.destroy();
    return true;
};
