import { PDFDocument, degrees } from 'pdf-lib';

/**
 * Merges multiple PDF documents into a single PDF.
 * @param pdfBuffers Array of ArrayBuffers representing the PDF files.
 * @returns Uint8Array of the merged PDF.
 */
export async function mergePdfs(pdfBuffers: ArrayBuffer[]): Promise<Uint8Array> {
    const mergedPdf = await PDFDocument.create();

    for (const buffer of pdfBuffers) {
        const pdf = await PDFDocument.load(buffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    return await mergedPdf.save();
}

/**
 * Removes specified pages from a PDF document.
 * @param pdfBuffer ArrayBuffer of the original PDF.
 * @param pageIndices Array of 0-based page indices to remove.
 * @returns Uint8Array of the modified PDF.
 */
export async function removePages(pdfBuffer: ArrayBuffer, pageIndices: number[]): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.load(pdfBuffer);

    // Sort indices in descending order to avoid index shifts when removing
    const sortedIndices = [...pageIndices].sort((a, b) => b - a);

    for (const index of sortedIndices) {
        pdfDoc.removePage(index);
    }

    return await pdfDoc.save();
}

/**
 * Splits a PDF into multiple PDFs based on page ranges.
 * @param pdfBuffer ArrayBuffer of the source PDF.
 * @param ranges Array of ranges { start: number, end: number } (1-indexed).
 * @returns Array of Uint8Arrays, each being a split PDF.
 */
export async function splitPdf(pdfBuffer: ArrayBuffer, ranges: { start: number, end: number }[]): Promise<Uint8Array[]> {
    const sourcePdf = await PDFDocument.load(pdfBuffer);
    const splitPdfs: Uint8Array[] = [];

    for (const range of ranges) {
        const newPdf = await PDFDocument.create();
        const pageIndices = [];
        for (let i = range.start - 1; i < range.end; i++) {
            pageIndices.push(i);
        }

        const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
        copiedPages.forEach((page) => newPdf.addPage(page));
        splitPdfs.push(await newPdf.save());
    }

    return splitPdfs;
}

/**
 * Rotates all pages in a PDF document.
 * @param pdfBuffer ArrayBuffer of the PDF.
 * @param degrees Degrees to rotate (90, 180, 270).
 * @returns Uint8Array of the rotated PDF.
 */
export async function rotatePdf(pdfBuffer: ArrayBuffer, rotationAngle: number): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();

    for (const page of pages) {
        const rotation = page.getRotation().angle;
        page.setRotation(degrees((rotation + rotationAngle) % 360));
    }

    return await pdfDoc.save();
}

/**
 * Converts images to a single PDF.
 * @param imageBuffers Array of ArrayBuffers representing image files.
 * @returns Uint8Array of the generated PDF.
 */
export async function imagesToPdf(imageBuffers: ArrayBuffer[]): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();

    for (const buffer of imageBuffers) {
        let image;
        // Try to load as JPEG first, then PNG
        try {
            image = await pdfDoc.embedJpg(buffer);
        } catch {
            try {
                image = await pdfDoc.embedPng(buffer);
            } catch (e) {
                console.error('Failed to embed image:', e);
                continue;
            }
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
        });
    }

    return await pdfDoc.save();
}
