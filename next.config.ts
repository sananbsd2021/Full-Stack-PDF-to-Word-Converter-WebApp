import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    distDir: '.next_dev',
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb',
        },
    },
};

export default nextConfig;
