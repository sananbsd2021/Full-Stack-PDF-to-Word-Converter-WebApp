import Link from "next/link";
import Converter from "@/components/Converter";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <nav className="absolute top-0 w-full flex justify-between items-center p-6 px-10">
        <div className="text-xl font-bold">PDF2Word</div>
        <div className="flex gap-4">
          <Link href="/signin">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/signup">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      <div className="flex flex-col items-center mt-12 gap-8 animate-in fade-in slide-in-from-bottom-5 duration-1000">
        <h1 className="text-5xl md:text-7xl font-extrabold text-center tracking-tight text-gray-900 dark:text-gray-100">
          Simplify Your PDF Workflow <br />
          <span className="text-blue-600">Convert, Merge & Edit</span>
        </h1>
        <p className="text-xl text-muted-foreground text-center max-w-2xl leading-relaxed">
          The all-in-one PDF solution. Convert to Word, merge multiple files, or remove pages with ease.
          Fast, secure, and preserves your formatting.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Link href="/pdftools">
            <Button size="lg" className="h-12 px-8 text-lg rounded-full bg-blue-600 hover:bg-blue-700">
              Try PDF Tools
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="lg" variant="outline" className="h-12 px-8 text-lg rounded-full">
              Get Started
            </Button>
          </Link>
        </div>

        <div className="w-full max-w-4xl mt-12 pb-12">
          <div className="bg-white dark:bg-gray-800/40 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl p-1 shadow-blue-500/10 mb-8">
            <div className="px-8 py-4 border-b border-gray-50 dark:border-gray-800/50 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest">PDF to Word Converter</span>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400/20" />
                <div className="w-3 h-3 rounded-full bg-amber-400/20" />
                <div className="w-3 h-3 rounded-full bg-green-400/20" />
              </div>
            </div>
            <div className="p-8">
              <Converter />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
