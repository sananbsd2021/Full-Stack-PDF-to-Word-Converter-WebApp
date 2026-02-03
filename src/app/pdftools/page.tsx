import Link from "next/link";
import PdfEditor from "@/components/PdfEditor";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PdfToolsPage() {
    return (
        <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900 p-4">
            <nav className="w-full flex justify-between items-center p-6 px-10 max-w-7xl mx-auto">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm group-hover:bg-gray-100 transition-colors">
                        <ArrowLeft size={18} className="text-gray-600 dark:text-gray-300" />
                    </div>
                    <span className="text-xl font-bold">PDF2Word</span>
                </Link>
                <div className="flex gap-4">
                    <Link href="/signin">
                        <Button variant="ghost">Sign In</Button>
                    </Link>
                </div>
            </nav>

            <main className="flex-1 flex flex-col items-center mt-8 pb-20">
                <div className="w-full max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-1000">
                    <div className="text-center space-y-4">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
                            PDF <span className="text-blue-600">Editor & Tools</span>
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Professional PDF manipulation tools. Merge, split, and edit your documents
                            directly in your browser with total privacy.
                        </p>
                    </div>

                    <PdfEditor />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-gray-200 dark:border-gray-800">
                        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                            <h3 className="font-semibold mb-2">100% Secure</h3>
                            <p className="text-sm text-muted-foreground">Files are processed in your browser and never touch our servers.</p>
                        </div>
                        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                            <h3 className="font-semibold mb-2">Blazing Fast</h3>
                            <p className="text-sm text-muted-foreground">Client-side processing means instant results without upload wait times.</p>
                        </div>
                        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                            <h3 className="font-semibold mb-2">Always Free</h3>
                            <p className="text-sm text-muted-foreground">No limits or subscriptions for basic editing and merging.</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
