import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Converter from "@/components/Converter";
import ConversionHistory from "@/components/ConversionHistory";
import { getUserFiles } from "@/app/actions/files";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);
    const { data: files } = await getUserFiles();

    if (!session) {
        redirect("/signin");
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <div className="text-sm text-muted-foreground">
                        Welcome back, {session.user?.name}
                    </div>
                </div>

                <div className="grid gap-8">
                    <section>
                        <h2 className="text-2xl font-semibold mb-4">New Conversion</h2>
                        <Converter />
                    </section>

                    <section>
                        <ConversionHistory files={files || []} />
                    </section>
                </div>
            </div>
        </div>
    );
}
