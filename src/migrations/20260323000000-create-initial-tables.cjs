'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuarios', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      nombre: { type: Sequelize.STRING, allowNull: false },
      cedula: { type: Sequelize.STRING, allowNull: false, unique: true },
      password: { type: Sequelize.STRING, allowNull: false },
      rol: { type: Sequelize.ENUM('admin', 'operador'), defaultValue: 'admin' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });

    await queryInterface.createTable('clientes', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      nombre: { type: Sequelize.STRING, allowNull: false },
      cedula: { type: Sequelize.STRING, allowNull: false, unique: true },
      telefono: { type: Sequelize.STRING, allowNull: false },
      usuarioId: {
        type: Sequelize.INTEGER,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });

    await queryInterface.createTable('tasas', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      valor: { type: Sequelize.FLOAT, allowNull: false },
      fecha: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW }
    });

    await queryInterface.createTable('prestamos', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      montoPrestado: { type: Sequelize.FLOAT, allowNull: false },
      porcentaje: { type: Sequelize.FLOAT, allowNull: false },
      montoTotal: { type: Sequelize.FLOAT, allowNull: false },
      saldoPendiente: { type: Sequelize.FLOAT, allowNull: false },
      estado: { type: Sequelize.ENUM('pendiente', 'pagado'), defaultValue: 'pendiente' },
      fechaRegistro: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      clienteId: {
        type: Sequelize.INTEGER,
        references: { model: 'clientes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      tasaId: {
        type: Sequelize.INTEGER,
        references: { model: 'tasas', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });

    await queryInterface.createTable('pagos', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      monto: { type: Sequelize.FLOAT, allowNull: false },
      fechaPago: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      prestamoId: {
        type: Sequelize.INTEGER,
        references: { model: 'prestamos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pagos');
    await queryInterface.dropTable('prestamos');
    await queryInterface.dropTable('tasas');
    await queryInterface.dropTable('clientes');
    await queryInterface.dropTable('usuarios');
  }
};
