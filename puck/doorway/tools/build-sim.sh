#!/bin/sh
# Compiles the shared core to WebAssembly for the browser simulator (needs clang with the wasm32 target and wasm-ld).
set -e
cd "$(dirname "$0")/.."
clang --target=wasm32 -O2 -nostdlib -ffreestanding -fno-builtin-memset -Icore \
  -Wl,--no-entry -Wl,--export-memory -Wl,--initial-memory=4194304 -Wl,-z,stack-size=131072 \
  -o sim/door.wasm sim/wasm.c core/door.c
ls -l sim/door.wasm
