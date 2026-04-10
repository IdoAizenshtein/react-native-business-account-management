const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const config = {
    resolver: {
        unstable_enablePackageExports: false,
    },
    transformer: {
        getTransformOptions: async () => ({
            transform: {
                inlineRequires: true,
            },
        }),
    },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);