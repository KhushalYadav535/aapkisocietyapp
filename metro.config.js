const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix: Force Babel to transform packages that use private class fields (#)
// react-native 0.81 uses #private fields in src/private/webapis (DOMException, etc.)
// react-native-worklets-core also uses private fields
// By default Metro skips node_modules, so Hermes sees untranspiled # syntax and crashes.
config.transformer = {
  ...config.transformer,
  transformIgnorePatterns: [
    // Transform everything EXCEPT these packages (they are already compatible)
    'node_modules/(?!' +
      [
        'react-native',           // includes react-native itself (src/private uses #fields)
        '@react-native',
        '@react-native-community',
        'expo',
        '@expo',
        '@expo-google-fonts',
        'react-navigation',
        '@react-navigation',
        '@unimodules',
        'unimodules',
        'sentry-expo',
        'native-base',
        'react-native-svg',
        'react-native-worklets-core',
        'react-native-reanimated',
        'react-native-gesture-handler',
        'react-native-screens',
        'react-native-safe-area-context',
        '@tanstack',
        'zustand',
      ].join('|') +
    ')',
  ],
};

config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: false,
  sourceExts: [...(config.resolver.sourceExts || []), 'mjs'],
};

module.exports = config;
