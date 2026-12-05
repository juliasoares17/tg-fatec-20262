const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
// Permite importar as animações do Rive (.riv) como arquivos do app.
config.resolver.assetExts.push("riv");

module.exports = withNativewind(config);
