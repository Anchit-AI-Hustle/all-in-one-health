/** @type {import('next').NextConfig} */
const nextConfig={reactStrictMode:true,poweredByHeader:false,compress:true,async rewrites(){return [{source:"/",destination:"/times-health"},...["mobile","explore","membership","case-study","deck","get","install","download","ios","android"].map(x=>({source:"/"+x,destination:"/times-health/"+x}))]},async headers(){return [{source:"/:path*",headers:[{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"X-Frame-Options",value:"DENY"}]}]}};
export default nextConfig;
