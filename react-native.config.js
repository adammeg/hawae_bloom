/**
 * Apple Health exists on iPhone only: its library, and the engine it needs, are
 * left out of the Android app (smaller, and nothing more to load at launch).
 */
const iosOnly = { platforms: { android: null } };

module.exports = {
  dependencies: {
    "@kingstinct/react-native-healthkit": iosOnly,
    "@react-native-healthkit/core": iosOnly,
    "react-native-nitro-modules": iosOnly,
  },
};
