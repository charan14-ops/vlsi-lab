#!/usr/bin/env bash
# VERIFY against the open_pdks_rev shipped with OpenLane 2.3.10.
set -euo pipefail
root=${1:?Pass a dedicated PDK directory}
mkdir -p "$root"
rev=0fe599b2afb6708d281543108caf8310912f54af
url=https://github.com/chipfoundry/volare/releases/download/sky130-$rev
for lib in common sky130_fd_pr sky130_fd_sc_hd sky130_fd_io; do
    file="$root/$lib.tar.zst"
    if [[ ! -s "$file" ]]; then
        curl --fail --location --show-error --silent --retry 4 "$url/$lib.tar.zst" -o "$file.part"
        mv "$file.part" "$file"
    fi
    case "$lib" in
        common) hash=970d671d28ffcc4dcc9bc9c22d5ed3924c4ec308751fa8536b195eb2d60c3209 ;;
        sky130_fd_pr) hash=c1cee2a6c1c40fb9dc652cfdbf917a1dee19e18ee071fad85a41c52befd5b7a6 ;;
        sky130_fd_sc_hd) hash=0612e9d8f5bab0a9d44fc429e31920302ef483b3e7832639fc23442970384013 ;;
        sky130_fd_io) hash=209dc12c8375ba98465713bd85200db76e003da578c2b54fa3be2edf8b184082 ;;
    esac
    echo "$hash  $file" | sha256sum -c -
    tar --zstd -xf "$file" -C "$root"
done
test -d "$root/sky130A/libs.tech/openlane"
test -d "$root/sky130A/libs.ref/sky130_fd_sc_hd/lib"
echo "$rev" > "$root/open_pdks_rev"
