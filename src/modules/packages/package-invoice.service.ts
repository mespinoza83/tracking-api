import PDFDocument from "pdfkit";
import { AuthUser } from "../../shared/types/auth-user.type";
import { PackagesRepository } from "./packages.repository";
import { PackagesService } from "./packages.service";

const repository = new PackagesRepository();
const packagesService = new PackagesService();

export class PackageInvoiceService {
    async generateForUser(id: number, authUser: AuthUser) {
        const packageItem = await packagesService.findByIdForUser(id, authUser);
        const settings = await repository.findSettings();
        const pdf = await this.buildPdf(packageItem, settings);

        return {
            filename: `factura-${this.safeFilename(packageItem.code)}.pdf`,
            pdf
        };
    }

    async generateMine(id: number, authUser: AuthUser) {
        const packageItem = await packagesService.findMineById(id, authUser);
        const settings = await repository.findSettings();
        const pdf = await this.buildPdf(packageItem, settings);

        return {
            filename: `factura-${this.safeFilename(packageItem.code)}.pdf`,
            pdf
        };
    }

    private async buildPdf(packageItem: NonNullable<Awaited<ReturnType<PackagesService["findById"]>>>, settings: Awaited<ReturnType<PackagesRepository["findSettings"]>>) {
        const doc = new PDFDocument({
            size: "A4",
            margin: 48,
            info: {
                Title: `Factura ${packageItem.code}`,
                Author: settings?.companyName || "Tracker Web"
            }
        });

        const chunks: Buffer[] = [];
        const pdfReady = new Promise<Buffer>((resolve, reject) => {
            doc.on("data", (chunk: Buffer) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);
        });

        const currency = settings?.currency || "USD";
        const issuedAt = new Date();
        const subtotal = this.toNumber(packageItem.shippingCost);
        const taxAmount = this.toNumber(packageItem.taxAmount);
        const total = this.toNumber(packageItem.totalAmount ?? subtotal + taxAmount);
        const taxRate = this.toNumber(packageItem.taxRate);

        this.drawHeader(doc, settings, packageItem.code, issuedAt);
        this.drawClientSection(doc, packageItem);
        this.drawPackageSection(doc, packageItem);
        this.drawTotals(doc, { currency, subtotal, taxRate, taxAmount, total });
        this.drawFooter(doc);

        doc.end();
        return pdfReady;
    }

    private drawHeader(
        doc: PDFKit.PDFDocument,
        settings: Awaited<ReturnType<PackagesRepository["findSettings"]>>,
        packageCode: string,
        issuedAt: Date
    ) {
        doc
            .rect(0, 0, doc.page.width, 120)
            .fill("#0f172a");

        doc
            .fillColor("#ffffff")
            .fontSize(22)
            .font("Helvetica-Bold")
            .text(settings?.companyName || "Tracker Web", 48, 36);

        doc
            .fontSize(10)
            .font("Helvetica")
            .fillColor("#cbd5e1")
            .text(settings?.address || "", 48, 66)
            .text([settings?.email, settings?.phone].filter(Boolean).join(" | "), 48, 82);

        doc
            .fontSize(20)
            .font("Helvetica-Bold")
            .fillColor("#38bdf8")
            .text("FACTURA", 400, 34, { align: "right", width: 145 });

        doc
            .fontSize(10)
            .font("Helvetica")
            .fillColor("#e2e8f0")
            .text(`No. INV-${packageCode}`, 400, 64, { align: "right", width: 145 })
            .text(`Fecha: ${this.formatDate(issuedAt)}`, 400, 80, { align: "right", width: 145 });

        doc.y = 150;
    }

    private drawClientSection(
        doc: PDFKit.PDFDocument,
        packageItem: NonNullable<Awaited<ReturnType<PackagesService["findById"]>>>
    ) {
        const client = packageItem.client;
        const clientName = client.type === "COMPANY"
            ? client.companyName || client.code
            : [client.firstName, client.lastName].filter(Boolean).join(" ") || client.code;

        this.sectionTitle(doc, "Cliente");
        this.labelValue(doc, "Nombre", clientName);
        this.labelValue(doc, "Codigo", client.code);
        this.labelValue(doc, "Email", client.email || "-");
        this.labelValue(doc, "Telefono", client.phone || "-");
        doc.moveDown(1.2);
    }

    private drawPackageSection(
        doc: PDFKit.PDFDocument,
        packageItem: NonNullable<Awaited<ReturnType<PackagesService["findById"]>>>
    ) {
        this.sectionTitle(doc, "Detalle del paquete");

        const startY = doc.y;
        const tableTop = startY + 8;
        const rowHeight = 28;
        const columns = [
            { label: "Codigo", x: 48, width: 92 },
            { label: "Descripcion", x: 140, width: 165 },
            { label: "Tipo", x: 305, width: 90 },
            { label: "Envio", x: 395, width: 78 },
            { label: "Peso", x: 473, width: 72 }
        ];

        doc
            .rect(48, tableTop, 497, rowHeight)
            .fill("#e2e8f0");

        columns.forEach((column) => {
            doc
                .fillColor("#0f172a")
                .font("Helvetica-Bold")
                .fontSize(9)
                .text(column.label, column.x + 6, tableTop + 9, { width: column.width - 12 });
        });

        doc
            .rect(48, tableTop + rowHeight, 497, rowHeight + 14)
            .strokeColor("#cbd5e1")
            .stroke();

        const values = [
            packageItem.code,
            packageItem.description,
            packageItem.productType?.name || "-",
            packageItem.shippingMethod?.name || "-",
            `${this.toNumber(packageItem.weight).toFixed(2)} lb`
        ];

        columns.forEach((column, index) => {
            doc
                .fillColor("#1e293b")
                .font("Helvetica")
                .fontSize(9)
                .text(values[index], column.x + 6, tableTop + rowHeight + 9, { width: column.width - 12 });
        });

        doc.y = tableTop + rowHeight * 2 + 30;
        this.labelValue(doc, "Estado", packageItem.productStatus?.name || "-");
        this.labelValue(doc, "Codigo de barras", packageItem.barcode || "-");
        this.labelValue(doc, "Tracking", packageItem.trackingNumber || "-");
        this.labelValue(doc, "Ubicacion", packageItem.currentLocation || "-");
        this.labelValue(doc, "Pago", packageItem.isPaid ? `Pagado (${this.formatDate(packageItem.paidAt)})` : "Pendiente");
        doc.moveDown(1.2);
    }

    private drawTotals(
        doc: PDFKit.PDFDocument,
        totals: {
            currency: string;
            subtotal: number;
            taxRate: number;
            taxAmount: number;
            total: number;
        }
    ) {
        const boxX = 330;
        const rowHeight = 26;
        const top = doc.y + 8;

        doc
            .rect(boxX, top, 215, rowHeight * 3 + 12)
            .strokeColor("#cbd5e1")
            .stroke();

        this.totalRow(doc, "Subtotal", totals.subtotal, totals.currency, boxX, top + 10);
        this.totalRow(doc, `Impuesto (${totals.taxRate.toFixed(2)}%)`, totals.taxAmount, totals.currency, boxX, top + rowHeight + 10);

        doc
            .rect(boxX, top + rowHeight * 2 + 6, 215, rowHeight + 6)
            .fill("#0f172a");

        doc
            .fillColor("#ffffff")
            .font("Helvetica-Bold")
            .fontSize(11)
            .text("Total", boxX + 12, top + rowHeight * 2 + 15)
            .text(`${totals.currency} ${totals.total.toFixed(2)}`, boxX + 95, top + rowHeight * 2 + 15, {
                width: 108,
                align: "right"
            });

        doc.y = top + rowHeight * 3 + 46;
    }

    private drawFooter(doc: PDFKit.PDFDocument) {
        doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#64748b")
            .text("Documento generado automaticamente por Tracker Web.", 48, 760, {
                align: "center",
                width: 497
            });
    }

    private sectionTitle(doc: PDFKit.PDFDocument, title: string) {
        doc
            .font("Helvetica-Bold")
            .fontSize(13)
            .fillColor("#0f172a")
            .text(title);

        doc
            .moveTo(48, doc.y + 4)
            .lineTo(545, doc.y + 4)
            .strokeColor("#cbd5e1")
            .stroke();

        doc.moveDown(0.8);
    }

    private labelValue(doc: PDFKit.PDFDocument, label: string, value: string) {
        const y = doc.y;

        doc
            .font("Helvetica-Bold")
            .fontSize(10)
            .fillColor("#334155")
            .text(`${label}:`, 48, y, { width: 95 });

        doc
            .font("Helvetica")
            .fontSize(10)
            .fillColor("#0f172a")
            .text(value, 145, y, { width: 400 });

        doc.y = y + 18;
    }

    private totalRow(doc: PDFKit.PDFDocument, label: string, amount: number, currency: string, x: number, y: number) {
        doc
            .fillColor("#334155")
            .font("Helvetica")
            .fontSize(10)
            .text(label, x + 12, y);

        doc
            .fillColor("#0f172a")
            .font("Helvetica-Bold")
            .text(`${currency} ${amount.toFixed(2)}`, x + 95, y, {
                width: 108,
                align: "right"
            });
    }

    private toNumber(value?: unknown) {
        return Number(value || 0);
    }

    private formatDate(value?: Date | string | null) {
        if (!value) return "-";
        return new Intl.DateTimeFormat("es-NI", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date(value));
    }

    private safeFilename(value: string) {
        return value.replace(/[^a-z0-9-_]/gi, "_").toLowerCase();
    }
}
