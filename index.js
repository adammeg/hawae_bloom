// `require` keeps the order: a crash while the screens load is recorded too (test builds only).
const { markLaunch } = require("./src/lib/launch-report");
require("expo-router/entry");
markLaunch("application enregistrée");
