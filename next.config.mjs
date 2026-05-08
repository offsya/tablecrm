/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // antd транспилим, иначе ssr ругается
  transpilePackages: ["antd", "@ant-design/icons", "rc-util", "rc-pagination", "rc-picker"],
};

export default nextConfig;
