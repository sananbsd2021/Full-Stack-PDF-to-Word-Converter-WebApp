'use server';

import { convertPdfToDocx } from '@/lib/converter';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import FileModel from '@/models/File';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function convertAction(formData: FormData) {
    try {
        const session = await getServerSession(authOptions);
        const file = formData.get('file') as File;
        if (!file) {
            return { success: false, error: 'No file uploaded' };
        }

        // Convert File to Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Perform conversion
        const docxBuffer = await convertPdfToDocx(buffer);

        // Prepare response data
        const base64 = docxBuffer.toString('base64');
        const result: any = {
            success: true,
            data: base64,
            filename: file.name.replace('.pdf', '.docx')
        };

        // If user is logged in, save to history
        if (session?.user?.id) {
            try {
                await dbConnect();
                const userId = session.user.id;

                // Ensure upload directory exists
                const uploadDir = path.join(process.cwd(), 'public', 'uploads', userId);
                await mkdir(uploadDir, { recursive: true });

                const timestamp = Date.now();
                // Sanitize filenames to prevent issues
                const sanitizedOriginal = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const pdfFilename = `${timestamp}-${sanitizedOriginal}`;
                const docxFilename = `${timestamp}-${sanitizedOriginal.replace('.pdf', '.docx')}`;

                const pdfPath = path.join(uploadDir, pdfFilename);
                const docxPath = path.join(uploadDir, docxFilename);

                // Write files to disk
                await writeFile(pdfPath, buffer);
                await writeFile(docxPath, docxBuffer);

                // Save record to DB
                await FileModel.create({
                    userId,
                    originalFileName: file.name,
                    pdfPath: `/uploads/${userId}/${pdfFilename}`,
                    docxPath: `/uploads/${userId}/${docxFilename}`,
                    status: 'completed'
                });

                result.saved = true;
            } catch (dbError) {
                console.error('Failed to save to history:', dbError);
                // Don't fail the conversion if saving fails, just log it
            }
        }

        return result;
    } catch (error) {
        console.error('Conversion failed:', error);
        return { success: false, error: 'Conversion failed. Please try again.' };
    }
}
