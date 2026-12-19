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
    sha256sum "$file"
    tar --zstd -xf "$file" -C "$root"
done
test -d "$root/sky130A/libs.tech/openlane"
test -d "$root/sky130A/libs.ref/sky130_fd_sc_hd/lib"
echo "$rev" > "$root/open_pdks_rev"
