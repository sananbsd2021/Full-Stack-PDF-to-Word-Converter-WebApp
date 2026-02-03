"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
    FileUp,
    Trash2,
    Plus,
    GripVertical,
    ArrowRight,
    Download,
    Loader2,
    FileText,
    X,
    Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { mergePdfs, removePages, splitPdf, rotatePdf, imagesToPdf } from "@/lib/pdf-utils";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RotateCcw, Scissors } from "lucide-react";

interface PdfFile {
    id: string;
    file: File;
    name: string;
    size: string;
}

export default function PdfEditor() {
    const [files, setFiles] = useState<PdfFile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [editingFile, setEditingFile] = useState<PdfFile | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [pageConfig, setPageConfig] = useState({
        removePages: "",
        splitRanges: "",
        rotateDegrees: 90
    });

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
        const validFiles = acceptedFiles.filter(file => allowedTypes.includes(file.type));

        if (validFiles.length !== acceptedFiles.length) {
            toast.error("Only PDF, JPEG, and PNG files are allowed");
        }

        const newFiles = validFiles.map(file => ({
            id: Math.random().toString(36).substring(7),
            file,
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(2) + " MB"
        }));

        setFiles(prev => [...prev, ...newFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "application/pdf": [".pdf"],
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"]
        },
        multiple: true
    });

    const removeFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleMerge = async () => {
        if (files.length < 2) {
            toast.error("Please add at least two PDF files to merge");
            return;
        }

        setIsProcessing(true);
        try {
            const buffers = await Promise.all(files.map(f => f.file.arrayBuffer()));
            const mergedPdf = await mergePdfs(buffers);
            downloadPdf(mergedPdf, `merged_${new Date().getTime()}.pdf`);
            toast.success("PDFs merged successfully!");
        } catch (error) {
            console.error("Merge error:", error);
            toast.error("Failed to merge PDFs");
        } finally {
            setIsProcessing(false);
        }
    };

    const downloadPdf = (uint8Array: Uint8Array, filename: string) => {
        const blob = new Blob([uint8Array as any], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleAdvancedEdit = (file: PdfFile) => {
        setEditingFile(file);
        setIsEditModalOpen(true);
    };

    const handleRotate = async () => {
        if (!editingFile) return;
        setIsProcessing(true);
        try {
            const buffer = await editingFile.file.arrayBuffer();
            const result = await rotatePdf(buffer, pageConfig.rotateDegrees);
            downloadPdf(result, `rotated_${editingFile.name}`);
            toast.success("PDF rotated successfully!");
        } catch (error) {
            toast.error("Failed to rotate PDF");
        } finally {
            setIsProcessing(false);
            setIsEditModalOpen(false);
        }
    };

    const handleRemovePages = async () => {
        if (!editingFile || !pageConfig.removePages) return;
        setIsProcessing(true);
        try {
            const buffer = await editingFile.file.arrayBuffer();
            // Convert "1, 2, 5-7" to [0, 1, 4, 5, 6]
            const indices = pageConfig.removePages.split(",").flatMap(part => {
                if (part.includes("-")) {
                    const [start, end] = part.split("-").map(n => parseInt(n.trim()) - 1);
                    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
                }
                return [parseInt(part.trim()) - 1];
            }).filter(n => !isNaN(n));

            const result = await removePages(buffer, indices);
            downloadPdf(result, `modified_${editingFile.name}`);
            toast.success("Pages removed successfully!");
        } catch (error) {
            toast.error("Failed to remove pages");
        } finally {
            setIsProcessing(false);
            setIsEditModalOpen(false);
        }
    };

    const handleSplit = async () => {
        if (!editingFile || !pageConfig.splitRanges) return;
        setIsProcessing(true);
        try {
            const buffer = await editingFile.file.arrayBuffer();
            const ranges = pageConfig.splitRanges.split(",").map(part => {
                const [start, end] = part.split("-").map(n => parseInt(n.trim()));
                return { start, end: end || start };
            });

            const results = await splitPdf(buffer, ranges);
            results.forEach((pdf, i) => {
                downloadPdf(pdf, `split_${i + 1}_${editingFile.name}`);
            });
            toast.success("PDF split successfully!");
        } catch (error) {
            toast.error("Failed to split PDF");
        } finally {
            setIsProcessing(false);
            setIsEditModalOpen(false);
        }
    };

    const handleImagesToPdf = async () => {
        const imageFiles = files.filter(f => f.file.type.startsWith("image/"));
        if (imageFiles.length === 0) {
            toast.error("No images found to convert");
            return;
        }

        setIsProcessing(true);
        try {
            const buffers = await Promise.all(imageFiles.map(f => f.file.arrayBuffer()));
            const result = await imagesToPdf(buffers);
            downloadPdf(result, `images_${new Date().getTime()}.pdf`);
            toast.success("Images converted to PDF successfully!");
        } catch (error) {
            toast.error("Failed to convert images to PDF");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-8">
            <div
                {...getRootProps()}
                className={`relative group border-2 border-dashed rounded-3xl p-12 transition-all duration-300 ease-in-out cursor-pointer flex flex-col items-center justify-center gap-4
          ${isDragActive
                        ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 scale-[1.01]"
                        : "border-gray-200 dark:border-gray-800 hover:border-blue-400 hover:bg-gray-50/50 dark:hover:bg-gray-800/50"
                    }`}
            >
                <input {...getInputProps()} />
                <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300">
                    <FileUp size={32} />
                </div>
                <div className="text-center">
                    <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        {isDragActive ? "Drop your PDFs here" : "Click or drag PDFs to upload"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Merge, split, or remove pages from your PDFs
                    </p>
                </div>
            </div>

            {files.length > 0 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-5 duration-500">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-medium flex items-center gap-2">
                            <FileText className="text-blue-600" size={20} />
                            Files ({files.length})
                        </h3>
                        <Button
                            onClick={() => setFiles([])}
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                        >
                            Clear All
                        </Button>
                    </div>

                    <div className="grid gap-3">
                        {files.map((file, index) => (
                            <Card
                                key={file.id}
                                className="p-4 flex items-center justify-between group bg-white dark:bg-gray-800/40 border-gray-100 dark:border-gray-800 hover:shadow-md transition-all duration-200"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
                                        {file.file.type === "application/pdf" ? (
                                            <span className="text-xs font-bold">{index + 1}</span>
                                        ) : (
                                            <ImageIcon size={18} />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[200px] sm:max-w-md">
                                            {file.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{file.size}</p>
                                    </div>
                                </div>
                                <Button
                                    onClick={() => removeFile(file.id)}
                                    variant="ghost"
                                    size="icon"
                                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
                                >
                                    <X size={18} />
                                </Button>
                            </Card>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        {files.some(f => f.file.type === "application/pdf") && (
                            <Button
                                onClick={handleMerge}
                                disabled={files.filter(f => f.file.type === "application/pdf").length < 2 || isProcessing}
                                className="flex-1 h-12 text-lg rounded-xl shadow-lg shadow-blue-500/20"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Download className="mr-2 h-5 w-5" />
                                        Merge PDFs
                                    </>
                                )}
                            </Button>
                        )}

                        {files.some(f => f.file.type.startsWith("image/")) && (
                            <Button
                                onClick={handleImagesToPdf}
                                disabled={isProcessing}
                                className="flex-1 h-12 text-lg rounded-xl bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-500/20"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Converting...
                                    </>
                                ) : (
                                    <>
                                        <ImageIcon className="mr-2 h-5 w-5" />
                                        Images to PDF
                                    </>
                                )}
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            onClick={() => files.length > 0 && handleAdvancedEdit(files[0])}
                            disabled={files.length === 0 || isProcessing}
                            className="flex-1 h-12 text-lg rounded-xl"
                        >
                            Advanced Edit
                        </Button>
                    </div>
                </div>
            )}

            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Advanced PDF Editing</DialogTitle>
                        <DialogDescription>
                            Editing: {editingFile?.name}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 pt-4">
                        <div className="space-y-3">
                            <Label className="flex items-center gap-2">
                                <RotateCcw size={16} className="text-blue-500" />
                                Rotate All Pages
                            </Label>
                            <div className="flex gap-2">
                                {[90, 180, 270].map(deg => (
                                    <Button
                                        key={deg}
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => {
                                            setPageConfig(prev => ({ ...prev, rotateDegrees: deg }));
                                            handleRotate();
                                        }}
                                    >
                                        {deg}°
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="flex items-center gap-2">
                                <Trash2 size={16} className="text-red-500" />
                                Remove Pages
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="e.g. 1, 3, 5-8"
                                    value={pageConfig.removePages}
                                    onChange={(e) => setPageConfig(prev => ({ ...prev, removePages: e.target.value }))}
                                />
                                <Button size="sm" onClick={handleRemovePages}>Apply</Button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="flex items-center gap-2">
                                <Scissors size={16} className="text-orange-500" />
                                Split into Files
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="e.g. 1-2, 3-5"
                                    value={pageConfig.splitRanges}
                                    onChange={(e) => setPageConfig(prev => ({ ...prev, splitRanges: e.target.value }))}
                                />
                                <Button size="sm" onClick={handleSplit}>Split</Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
