"""Convert a windowed digital VCD to website JSON. Times start at first change."""
import argparse
import json
import re
from pathlib import Path


def convert(lines):
    words = (word for line in lines for word in line.split())
    scope, signals, aliases = [], [], {}
    scale = origin = None
    tick = 0
    for word in words:
        if word in ("$dumpvars", "$dumpall", "$dumpon", "$dumpoff", "$end"):
            continue
        if word.startswith("$"):
            fields = []
            for item in words:
                if item == "$end":
                    break
                fields.append(item)
            else:
                raise ValueError("unterminated directive")
            if word == "$timescale":
                scale = "".join(fields)
                if not re.fullmatch(r"(1|10|100)([munpf]?s)", scale):
                    raise ValueError("invalid timescale")
            elif word == "$scope":
                scope.append(fields[1])
            elif word == "$upscope":
                scope.pop()
            elif word == "$var":
                kind, width, code, name = fields[:4]
                if kind in ("real", "realtime", "string") or int(width) < 1:
                    raise ValueError("digital signals only")
                signal = dict(name=".".join(scope + [name]), width=int(width), changes=[])
                aliases.setdefault(code, []).append(signal)
                signals.append(signal)
            continue
        if word.startswith("#"):
            new_tick = int(word[1:])
            if new_tick < tick:
                raise ValueError("time went backwards")
            tick = new_tick
            continue
        if word[0] in "bB":
            bits, code = word[1:].lower(), next(words, None)
        else:
            bits, code = word[0].lower(), word[1:]
        if code not in aliases or not re.fullmatch("[01xz]+", bits):
            raise ValueError(f"invalid digital change {word}")
        if origin is None:
            origin = tick
        t = tick - origin
        for signal in aliases[code]:
            width, changes = signal["width"], signal["changes"]
            if len(bits) > width:
                raise ValueError("value exceeds signal width")
            value = bits.rjust(width, bits[0] if bits[0] in "xz" else "0")
            if changes and changes[-1][0] == t:
                changes.pop()
            if not changes or changes[-1][1] != value:
                changes.append([t, value])
    if not scale or origin is None:
        raise ValueError("missing timescale or changes")
    for signal in signals:
        changes = signal["changes"]
        if not changes or changes[0][0] != 0:
            changes.insert(0, [0, "x" * signal["width"]])
    return {"timescale": scale, "signals": signals}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vcd", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with args.vcd.open(encoding="utf-8") as stream:
        data = convert(stream)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
