'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileText, Upload, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { convertAction } from '@/app/actions/convert';

export default function Converter() {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isConverting, setIsConverting] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type === 'application/pdf') {
            setFile(droppedFile);
            setProgress(0);
        } else {
            toast.error('Please upload a PDF file.');
        }
    }, []);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type === 'application/pdf') {
                setFile(selectedFile);
                setProgress(0);
            } else {
                toast.error('Please upload a PDF file.');
            }
        }
    };

    const handleConvert = async () => {
        if (!file) return;

        setIsConverting(true);
        setProgress(10); // Start progress

        const formData = new FormData();
        formData.append('file', file);

        // Simulate progress while waiting for server
        const progressInterval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) return prev;
                return prev + 10;
            });
        }, 500);

        try {
            const result = await convertAction(formData);

            clearInterval(progressInterval);
            setProgress(100);

            if (result.success && result.data) {
                // Convert base64 to blob and download
                const byteCharacters = atob(result.data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = result.filename || 'converted.docx';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                toast.success('Conversion successful! Download started.');
            } else {
                toast.error(result.error || 'Conversion faled.');
                setProgress(0);
            }
        } catch (error) {
            console.error(error);
            toast.error('An unexpected error occurred.');
            setProgress(0);
        } finally {
            setIsConverting(false);
            clearInterval(progressInterval);
        }
    };

    return (
        <Card className="w-full max-w-2xl mx-auto shadow-lg">
            <CardHeader>
                <CardTitle className="text-2xl text-center">PDF to Word Converter</CardTitle>
                <CardDescription className="text-center">
                    Upload your PDF document to convert it to an editable Word file.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div
                    className={`
            border-2 border-dashed rounded-lg p-10 text-center cursor-pointer
            transition-colors duration-200 ease-in-out
            ${isDragging ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-700 hover:border-primary/50'}
            ${file ? 'bg-secondary/20' : ''}
          `}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload')?.click()}
                >
                    <input
                        id="file-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf"
                        onChange={handleFileSelect}
                        disabled={isConverting}
                    />

                    <div className="flex flex-col items-center gap-4">
                        {file ? (
                            <>
                                <FileText className="h-12 w-12 text-primary animate-in zoom-in duration-300" />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">{file.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <Upload className="h-12 w-12 text-muted-foreground" />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">Click or drag file to this area to upload</p>
                                    <p className="text-xs text-muted-foreground">Support for PDF files only</p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {isConverting && (
                    <div className="mt-6 space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Converting...</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex justify-center pb-8">
                <Button
                    size="lg"
                    onClick={handleConvert}
                    disabled={!file || isConverting}
                    className="w-full sm:w-auto min-w-[200px]"
                >
                    {isConverting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Converting...
                        </>
                    ) : (
                        'Convert to Word'
                    )}
                </Button>
            </CardFooter>
        </Card>
    );
}
