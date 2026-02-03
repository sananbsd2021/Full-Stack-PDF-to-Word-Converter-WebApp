'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import FileModel from "@/models/File";

export async function getUserFiles() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" };
        }

        await dbConnect();

        // Use lean() for better performance as we just need plain objects
        const files = await FileModel.find({ userId: session.user.id })
            .sort({ createdAt: -1 })
            .lean();

        const serializedFiles = files.map((file: any) => ({
            id: file._id.toString(),
            originalFileName: file.originalFileName,
            pdfPath: file.pdfPath,
            docxPath: file.docxPath,
            status: file.status,
            createdAt: file.createdAt.toISOString(),
        }));

        return { success: true, data: serializedFiles };

    } catch (error) {
        console.error("Error fetching files:", error);
        return { success: false, error: "Failed to fetch files" };
    }
}
