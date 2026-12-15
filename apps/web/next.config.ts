import type { NextConfig } from "next";
const config: NextConfig = { output: "export", transpilePackages: ["@ups/pdf-core"] };
export default config;
