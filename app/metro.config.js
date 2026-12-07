const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
// Permite importar as animações do Rive (.riv) como arquivos do app.
config.resolver.assetExts.push("riv");

const configComNativewind = withNativewind(config);

// O NativeWind troca o "react-native" por uma versão própria, que ainda não repassa o AssetRegistry.
// O expo-asset (usado pelo expo-audio para achar os sons) precisa dele, então recebe o original.
const resolverDoNativewind = configComNativewind.resolver.resolveRequest;
configComNativewind.resolver.resolveRequest = (context, moduleName, platform) => {
  const vemDoExpoAsset = context.originModulePath.includes(`${path.sep}expo-asset${path.sep}`);
  if (moduleName === "react-native" && vemDoExpoAsset) {
    return context.resolveRequest(context, moduleName, platform);
  }
  return resolverDoNativewind(context, moduleName, platform);
};

module.exports = configComNativewind;