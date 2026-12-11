// app/lib/version.ts v3.7.0
// 版本单一来源由 package.json#version 经 next.config.ts 注入 NEXT_PUBLIC_APP_VERSION；
// build 编号由 next.config.ts 在构建期生成（yymmddhhmm，10 位），缺失时回退 "dev"。
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "3.7.0"

export const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || "dev"

export const VERSION_LABEL = `V${APP_VERSION}· build ${BUILD_ID}`
