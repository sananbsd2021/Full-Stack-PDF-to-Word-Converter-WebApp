import { Document, Packer, Paragraph, TextRun } from 'docx';
import path from 'path';

export async function convertPdfToDocx(pdfBuffer: Buffer): Promise<Buffer> {
    // 1. Extract text from PDF using pdf-parse v2
    // Use dynamic import and configure for Node.js environment
    const { PDFParse } = await import('pdf-parse');

    // Explicitly set worker path to avoid Turbopack resolution issues
    // We use the legacy worker for better compatibility in Node.js
    const workerPath = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs');
    PDFParse.setWorker(workerPath);

    const parser = new PDFParse({
        data: pdfBuffer,
        // Configure for Node.js environment to avoid browser worker issues
        useWorkerFetch: false,
        isOffscreenCanvasSupported: false,
        isImageDecoderSupported: false,
        disableFontFace: true
    });

    const result = await parser.getText();
    const text: string = result.text;

    // 2. Create a Word Document
    // We'll split the text by newlines to create simple paragraphs
    // This is a basic implementation that doesn't preserve complex layout
    const lines = text.split('\n');

    const doc = new Document({
        sections: [
            {
                properties: {},
                children: lines.map((line: string) =>
                    new Paragraph({
                        children: [new TextRun(line)],
                    })
                ),
            },
        ],
    });

    // 3. Generate buffer
    const buffer = await Packer.toBuffer(doc);
    return buffer;
}
