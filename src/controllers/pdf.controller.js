import PDFDocument from "pdfkit";
import { sendPdfHeaders } from "../utils/pdfHeaders.js";
import { drawHeader, drawFooter, drawTable, drawSummaryCards } from "../utils/pdf.utils.js";
import {
    getDatosPdfPendientesService,
    getDatosPdfPagadosService,
    getDatosPdfGeneralService
} from "../services/pdf.service.js";

export const generarPdfPendientes = async (req, res) => {
    try {
        const prestamos = await getDatosPdfPendientesService();

        const doc = new PDFDocument({ margin: 50, bufferPages: true, autoFirstPage: false });
        sendPdfHeaders(res, "prestamos_pendientes");
        doc.pipe(res);
        doc.addPage();

        drawHeader(doc, "Reporte de Préstamos Pendientes");

        const headers = ["Cliente", "Cédula", "Monto Prestado", "Saldo Pendiente", "Fecha"];
        const rows = prestamos.map(p => [
            p.Cliente ? p.Cliente.nombre : "Desconocido",
            p.Cliente ? p.Cliente.cedula : "N/A",
            `$${p.montoPrestado}`,
            `$${p.saldoPendiente}`,
            p.fechaRegistro.toISOString().split("T")[0]
        ]);

        drawTable(doc, headers, rows);
        drawFooter(doc);

        doc.end();
    } catch (error) {
        console.error("Error generando PDF pendientes:", error);
        res.status(500).json({ message: "Error generando PDF pendientes" });
    }
};

export const generarPdfPagados = async (req, res) => {
    try {
        const prestamos = await getDatosPdfPagadosService();

        const doc = new PDFDocument({ margin: 50, bufferPages: true, autoFirstPage: false });
        sendPdfHeaders(res, "prestamos_pagados");
        doc.pipe(res);
        doc.addPage();

        drawHeader(doc, "Reporte de Préstamos Pagados");

        const headers = ["Cliente", "Monto Prestado", "Total Cancelado", "Fecha"];
        const rows = prestamos.map(p => [
            p.Cliente ? p.Cliente.nombre : "Desconocido",
            `$${p.montoPrestado}`,
            `$${p.montoTotal}`,
            p.fechaRegistro.toISOString().split("T")[0]
        ]);

        drawTable(doc, headers, rows);
        drawFooter(doc);

        doc.end();
    } catch (error) {
        console.error("Error generando PDF pagados:", error);
        res.status(500).json({ message: "Error generando PDF pagados" });
    }
};

export const generarPdfGeneral = async (req, res) => {
    try {
        const totals = await getDatosPdfGeneralService();

        const doc = new PDFDocument({ margin: 50, bufferPages: true, autoFirstPage: false });
        sendPdfHeaders(res, "reporte_general");
        doc.pipe(res);
        doc.addPage();

        drawHeader(doc, "Resumen General de Préstamos");

        const summaryItems = [
            { label: "Total de Préstamos", value: totals.totalPrestamos.toString() },
            { label: "Préstamos Pendientes", value: totals.totalPendientes.toString() },
            { label: "Préstamos Pagados", value: totals.totalPagados.toString() },
            { label: "Préstamos Vencidos", value: totals.totalVencidos.toString() },
            { label: "Monto Total Prestado", value: `$${totals.montoPrestado}` },
            { label: "Saldo Total Pendiente", value: `$${totals.saldoPendiente}` }
        ];

        drawSummaryCards(doc, summaryItems);

        doc.fontSize(10).fillColor("#7f8c8d").text("Este reporte muestra el estado actual de la cartera de préstamos.", { align: "center" });

        drawFooter(doc);

        doc.end();
    } catch (error) {
        console.error("Error generando PDF general:", error);
        res.status(500).json({ message: "Error generando PDF general" });
    }
};
