#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/pack.mjs
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
output="$PWD/dist/Proof-by-Magic.exe"
cp tools/windows/main.c "$tmp/"
cp dist/Proof-by-Magic.html "$tmp/game.html"
cd "$tmp"

# Debian's GNU binutils support PE/COFF. GCC emits Windows x64 ABI calls
# when passed -mabi=ms. The stub libraries below generate import tables
# only; the final executable imports the real Windows system DLLs.
compile() {
  gcc -c -O0 -ffreestanding -fno-builtin -fno-stack-protector \
    -fno-asynchronous-unwind-tables -fno-pic -mcmodel=large -mno-red-zone -mabi=ms -fshort-wchar "$1.c" -o "$1.o"
  objcopy -R .comment -R .note.GNU-stack -O pe-x86-64 "$1.o" "$1.obj"
}
imports() {
  local library="$1"
  shift
  printf 'LIBRARY %s.dll\nEXPORTS\n' "$library" > "$library.def"
  : > "$library.c"
  for symbol in "$@"; do
    printf '%s\n' "$symbol" >> "$library.def"
    printf 'void %s(void) {}\n' "$symbol" >> "$library.c"
  done
  compile "$library"
  ld -mi386pep --dll --entry 0 --out-implib "lib$library.a" -o "$library.dll" "$library.obj" "$library.def"
}
imports KERNEL32 GetEnvironmentVariableW CreateDirectoryW CreateFileW WriteFile CloseHandle ExitProcess
imports SHELL32 ShellExecuteW
imports USER32 MessageBoxW
compile main
objcopy -I binary -O pe-x86-64 -B i386:x86-64 \
  --rename-section .data=.rdata,alloc,load,readonly,data,contents game.html game.obj
ld -mi386pep --subsystem windows --dynamicbase --nxcompat --entry entry \
  -o "$output" main.obj game.obj libKERNEL32.a libSHELL32.a libUSER32.a
strip "$output"
