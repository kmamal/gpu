# Building from source

`@kmamal/gpu` ships its prebuilt binaries in a separate package for each supported platform (`@kmamal/gpu-linux-x64`, `@kmamal/gpu-darwin-arm64`, `@kmamal/gpu-win32-x64`, ...).
Nothing runs at install time, so on a platform without prebuilt binaries, or if you want your own build, you have to build the package yourself.

At runtime, the package looks for the binaries in this order:

1. The folder in `GPU_DIST`, if that variable is set.
2. The package's own `dist/` folder, which exists in a clone after a build.
3. The prebuilt package for the current platform.

Building Dawn takes a very long time (an hour or more), and needs several gigabytes of disk space.

## Prerequisites

You need `git`, `cmake`, `ninja`, `go` and a C++ toolchain, plus the X11 and Wayland development headers on Linux.
The scripts `scripts/install-deps-ubuntu.sh`, `scripts/install-deps-mac.sh` and `scripts/install-deps-windows.cmd` install them on the platforms that the release builds run on.

## Building in a clone

Clone the repository and build it there:

```bash
git clone https://github.com/kmamal/gpu.git
cd gpu
npm install
npm run build
```

Then point your project at the result by setting `GPU_DIST` to the clone's `dist/` folder when you run it:

```bash
GPU_DIST=/path/to/gpu/dist node app.js
```

This works however deep `@kmamal/gpu` is nested in your dependencies, and survives reinstalls.
You can also copy `dist/` anywhere you like (for example next to a packaged app) and point `GPU_DIST` at the copy.

## Contributing

If you want to contribute to this package, these npm scripts in `package.json` can help you:

- `npm run clean` deletes all folders that the build creates, as well as `node_modules`.
- `npm run build` runs all of the steps below from scratch, and collects the binaries into `dist/`.
- `npm run download-depot-tools` and `npm run download-dawn` fetch the Chromium depot tools and the Dawn sources at the commits pinned in `package.json`.
- `npm run configure` runs CMake on the Dawn sources.
- `npm run make` compiles Dawn, and copies the result into `dist/`.
  After a change, running only this step rebuilds incrementally.

The scripts put the depot tools in `depot_tools/`, the Dawn sources in `dawn/`, build in `build/`, and collect the final binaries into `dist/`.

Have fun!
