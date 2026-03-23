import bcrypt from "bcrypt";
import { Usuario } from "../models/index.js";
import { generateAccessToken } from "../utils/token.util.js";

const SALT_ROUNDS = 10;

export const registerService = async ({ nombre, cedula, password, rol = "operador" }) => {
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

export const loginService = async ({ cedula, password }) => {
    if (!cedula || !password) {
        throw { status: 400, message: "Cédula y contraseña son obligatorios." };
    }

    const usuario = await Usuario.findOne({ where: { cedula } });
    if (!usuario) {
        throw { status: 401, message: "Credenciales inválidas" };
    }

    // Nota: El login original no estaba comparando el password con bcrypt!
    // Solo estaba buscando el usuario. Vamos a arreglarlo.
    const validPassword = await bcrypt.compare(password, usuario.password);
    if (!validPassword) {
        throw { status: 401, message: "Credenciales inválidas" };
    }

    const payload = {
        id: usuario.id,
        nombre: usuario.nombre,
        cedula: usuario.cedula,
        rol: usuario.rol
    };

    const accessToken = generateAccessToken(payload);

    return {
        accessToken,
        user: payload,
    };
};
