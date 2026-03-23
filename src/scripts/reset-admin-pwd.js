import bcrypt from "bcrypt";
import { Usuario } from "../models/index.js";
import { connectDB } from "../config/database.js";

const resetPassword = async () => {
  await connectDB();
  
  const newPassword = "admin";
  const SALT_ROUNDS = 10;
  
  const admin = await Usuario.findOne({ where: { rol: "admin" } });
  
  if (!admin) {
    console.log("❌ No se encontró ningún usuario con el rol de admin en la base de datos.");
    process.exit(1);
  }
  
  const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS);
  
  admin.password = hashed;
  await admin.save();
  
  console.log(`✅ ¡Contraseña reseteada con éxito!`);
  console.log(`👤 Usuario: ${admin.nombre}`);
  console.log(`🪪 Cédula a usar en el login: ${admin.cedula}`);
  console.log(`🔑 Nueva contraseña: ${newPassword}`);
  console.log(`⚠️ (Por seguridad, recuerda cambiarla luego de hacer el login)`);
  
  process.exit(0);
};

resetPassword();
