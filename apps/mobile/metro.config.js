const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

/**
 * This dev machine has a low per-user inotify instance cap (128, shared
 * across every other app running on it) and no sudo to raise it. Metro's
 * fallback file watcher (no Watchman available) opens one fs.watch() per
 * directory it crawls, and pnpm's .pnpm store ships every OS's prebuilt
 * native binaries for every package — most of which we'll never run on
 * this Linux host. Excluding them from the watch keeps us under the cap.
 */
config.resolver.blockList = [
  ...(Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : [config.resolver.blockList].filter(Boolean)),
  // Native build intermediates (CMake/.cxx, Gradle build/ output) that
  // autolinked packages generate inside node_modules the moment a native
  // Android/iOS build runs once — huge, deeply nested, and irrelevant to
  // the JS bundler, but expensive for the fallback file watcher to crawl.
  /node_modules\/.*\/android\/\.cxx\/.*/,
  /node_modules\/.*\/android\/build\/.*/,
  /node_modules\/.*\/android\/\.gradle\/.*/,
  /node_modules\/.*\/ios\/build\/.*/,
  /node_modules\/\.pnpm\/.*\/(win32|win64|darwin)-bin\/.*/,
  /apps\/mobile\/android\/.*/,
  /apps\/mobile\/ios\/.*/,
];

module.exports = config;
