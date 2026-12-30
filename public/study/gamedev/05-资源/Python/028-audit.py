"""Read-only PNG audit. Python 3.10+ and Pillow. Report must be new."""
from argparse import ArgumentParser
from pathlib import Path
import csv
import warnings
from PIL import Image

def inspect(path):
    with Image.open(path, formats=["PNG"]) as im:
        w, h = im.size
        if w * h > 4096 * 4096 or im.is_animated:
            return [w, h, "", "", "", "review"]
        alpha = im.convert("RGBA").getchannel("A").histogram()
        opaque = alpha[255]
        empty = alpha[0]
        mixed = w * h - empty - opaque
        assert empty + mixed + opaque == w * h
        return [w, h, empty, mixed, opaque,
                "transparent" if empty == w * h else "read"]

def main():
    parser = ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("report", type=Path)
    parser.add_argument("--edge", type=int, default=400)
    args = parser.parse_args()
    if not args.folder.is_dir() or args.report.suffix.lower() != ".csv" or args.edge < 1:
        parser.error("expected: a folder, a new .csv path, a positive edge limit")
    warnings.simplefilter("error", Image.DecompressionBombWarning)
    paths = sorted(p for p in args.folder.rglob("*")
                   if p.suffix.lower() == ".png" and p.is_file() and not p.is_symlink())
    rows, total, alerts = [], 0, 0
    for p in paths:
        name = "./" + p.relative_to(args.folder).as_posix()
        try:
            row = inspect(p)
        except (OSError, ValueError, SyntaxError, Image.DecompressionBombError,
                Image.DecompressionBombWarning) as err:
            rows.append([name, "", "", "", "", "", type(err).__name__, "check"])
            alerts += 1
            continue
        w, h = row[:2]
        total += w * h
        over = max(w, h) > args.edge
        flag = "check" if over or row[-1] != "read" else "ok"
        alerts += int(flag == "check")
        rows.append([name, *row, flag])
    with args.report.open("x", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["path","w","h","alpha0","alpha1_254","alpha255","state","flag"])
        writer.writerows(rows)
    print(f"files={len(rows)}  check={alerts}  known_pixels={total}  rgba8_bytes={total*4}")
    if not rows:
        print("No PNG found. Check your input path.")

if __name__ == "__main__":
    main()
