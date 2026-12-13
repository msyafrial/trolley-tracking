"""
Generates word-level forced audio alignment for all 23 ElevenLabs VO MP3s using
faster-whisper (base, int8 CPU). Writes video/src/data/vo-alignment.json and
prints exact scene-local frame timings for every cue and spoken word.
"""

from __future__ import annotations

import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from faster_whisper import WhisperModel

FPS = 30
INTRO_DURATION_FRAMES = 78
SCENE_1_LEAD_FRAMES = 10
SCENE_LEAD_FRAMES = 8
HOOK_TO_MAIN_GAP_FRAMES = 12

ROOT = Path(__file__).resolve().parent.parent
MD_PATH = ROOT / "video-product.md"
VO_DIR = ROOT / "vo"
OUT_JSON = ROOT / "src" / "data" / "vo-alignment.json"
OUT_REPORT = ROOT / "out" / "vo-timing-report.txt"

INDO_NUM_NORM = {
    "nol": "0",
    "satu": "1",
    "dua": "2",
    "tiga": "3",
    "empat": "4",
    "lima": "5",
    "enam": "6",
    "tujuh": "7",
    "delapan": "8",
    "sembilan": "9",
    "sepuluh": "10",
    "control": "ctrl",
    "kontrol": "ctrl",
    "troli": "trolley",
    "trolinya": "trolley",
    "wifi": "wi",
    "overtime": "over",
}


def find_ffprobe() -> str:
    exe_name = "ffprobe.exe" if os.name == "nt" else "ffprobe"
    remotion_dir = ROOT / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for d in remotion_dir.iterdir():
            if d.name.startswith("compositor-"):
                candidate = d / exe_name
                if candidate.exists():
                    return str(candidate)
    return "ffprobe"


def probe_duration(ffprobe_bin: str, mp3_path: Path) -> float:
    tmp_path = Path(tempfile.gettempdir()) / f"tt-align-probe-{os.getpid()}-{mp3_path.name}"
    shutil.copy2(mp3_path, tmp_path)
    try:
        out = subprocess.check_output(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(tmp_path),
            ],
            stderr=subprocess.PIPE,
            text=True,
        ).strip()
        return float(out)
    finally:
        if tmp_path.exists():
            tmp_path.unlink()


def strip_tags(raw: str) -> str:
    txt = re.sub(r"\[[^\]]+\]\s*", "", raw)
    txt = re.sub(r"\s*\n+\s*", " ", txt)
    txt = re.sub(r"\s{2,}", " ", txt)
    return txt.strip()


def split_subtitle_chunks(text: str, max_chars: int = 62) -> list[str]:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []

    raw_clauses = [
        s.strip()
        for s in re.split(r"(?<=[.?!])\s+|(?<=—)\s+|(?<=\.\.\.)\s+", clean)
        if s.strip()
    ]

    def balanced_wrap(part: str) -> list[str]:
        if len(part) <= max_chars:
            return [part]
        words = part.split(" ")
        # Try roughly equal balanced split if two lines suffice
        if len(part) <= max_chars * 1.85 and len(words) >= 4:
            best_idx = -1
            best_diff = 10**9
            cur_len = 0
            for idx in range(len(words) - 1):
                cur_len += len(words[idx]) + (1 if idx > 0 else 0)
                left = cur_len
                right = len(part) - cur_len - 1
                if left <= max_chars and right <= max_chars:
                    diff = abs(left - right)
                    if diff < best_diff:
                        best_diff = diff
                        best_idx = idx
            if best_idx >= 0:
                return [" ".join(words[: best_idx + 1]), " ".join(words[best_idx + 1 :])]

        lines: list[str] = []
        line = ""
        for w in words:
            cand = f"{line} {w}".strip()
            if len(cand) > max_chars and line:
                lines.append(line.strip())
                line = w
            else:
                line = cand
        if line:
            lines.append(line.strip())

        # Avoid 1-word orphan tail if it can rebalance cleanly with previous line
        if len(lines) >= 2 and len(lines[-1].split(" ")) == 1 and len(lines[-2].split(" ")) >= 3:
            prev_words = lines[-2].split(" ")
            moved = prev_words.pop()
            if len(f"{moved} {lines[-1]}") <= max_chars:
                lines[-2] = " ".join(prev_words)
                lines[-1] = f"{moved} {lines[-1]}"
        return lines

    chunks: list[str] = []
    for clause in raw_clauses:
        if len(clause) <= max_chars:
            chunks.append(clause)
            continue
        sub_parts = [
            s.strip() for s in re.split(r"(?<=[,;:])\s+", clause) if s.strip()
        ]
        buf = ""
        for part in sub_parts:
            if not buf:
                if len(part) <= max_chars:
                    buf = part
                else:
                    chunks.extend(balanced_wrap(part))
            elif len(f"{buf} {part}") <= max_chars:
                buf = f"{buf} {part}"
            else:
                chunks.append(buf)
                if len(part) <= max_chars:
                    buf = part
                else:
                    chunks.extend(balanced_wrap(part))
                    buf = ""
        if buf:
            chunks.append(buf)

    # Second pass: merge tiny orphan trailing chunks (< 14 chars or <= 2 words) when comma-joined
    merged: list[str] = []
    for ch in chunks:
        if (
            merged
            and (len(ch) <= 13 or len(ch.split(" ")) <= 2)
            and not re.search(r"[.?!—]$", merged[-1])
            and len(f"{merged[-1]} {ch}") <= max_chars + 6
        ):
            merged[-1] = f"{merged[-1]} {ch}"
        else:
            merged.append(ch)
    return merged


def normalize_token(tok: str) -> list[str]:
    clean = tok.lower()
    parts = re.findall(r"[a-z0-9]+", clean)
    out: list[str] = []
    for p in parts:
        out.append(INDO_NUM_NORM.get(p, p))
    return out


def parse_script_markdown(md_text: str) -> list[dict[str, Any]]:
    sections = re.split(r"\r?\n## Scene (\d+)\s+—\s+([^\r\n]+)", md_text)
    scenes: list[dict[str, Any]] = []
    vo_re = re.compile(
        r"File Audio:\s*`([^`]+\.mp3)`[^\n]*\r?\n\s*```text\r?\n([\s\S]*?)\r?\n\s*```"
    )
    for i in range(1, len(sections), 3):
        scene_num = int(sections[i])
        scene_title = sections[i + 1].strip()
        body = sections[i + 2] if i + 2 < len(sections) else ""
        segments: list[dict[str, Any]] = []
        for m in vo_re.finditer(body):
            file_name = m.group(1).strip()
            raw_text = m.group(2).strip()
            sub_text = strip_tags(raw_text)
            kind = (
                "hook"
                if "-hook." in file_name
                else ("closing" if "-closing." in file_name else "main")
            )
            segments.append(
                {
                    "file": file_name,
                    "kind": kind,
                    "subtitleText": sub_text,
                }
            )
        scenes.append(
            {
                "sceneNumber": scene_num,
                "title": scene_title,
                "segments": segments,
            }
        )
    return scenes


def align_words_to_whisper(
    display_words: list[str],
    whisper_words: list[tuple[str, float, float]],
    duration_sec: float,
) -> tuple[list[tuple[float, float]], float]:
    # Flatten script display words into normalized sub-tokens while tracking parent word index
    s_tokens: list[str] = []
    s_parent: list[int] = []
    for idx, w in enumerate(display_words):
        norms = normalize_token(w)
        if not norms:
            norms = ["_"]
        for n in norms:
            s_tokens.append(n)
            s_parent.append(idx)

    # Flatten whisper words into normalized sub-tokens
    w_tokens: list[str] = []
    w_times: list[tuple[float, float]] = []
    for raw_w, ws, we in whisper_words:
        norms = normalize_token(raw_w)
        if not norms:
            continue
        span = max(0.02, we - ws)
        for k, n in enumerate(norms):
            t0 = ws + (span * k) / len(norms)
            t1 = ws + (span * (k + 1)) / len(norms)
            w_tokens.append(n)
            w_times.append((t0, t1))

    if not s_tokens or not w_tokens:
        total = max(1, len(display_words))
        return [
            (duration_sec * i / total, duration_sec * (i + 1) / total)
            for i in range(total)
        ], 0.0

    matcher = difflib.SequenceMatcher(None, s_tokens, w_tokens, autojunk=False)
    anchors: list[tuple[int, float, float]] = []
    matched_count = 0
    for block in matcher.get_matching_blocks():
        if block.size <= 0:
            continue
        matched_count += block.size
        for k in range(block.size):
            si = block.a + k
            wi = block.b + k
            anchors.append((si, w_times[wi][0], w_times[wi][1]))

    match_ratio = matched_count / max(1, len(s_tokens))
    speech_start = max(0.0, whisper_words[0][1])
    speech_end = min(duration_sec, whisper_words[-1][2])

    sub_starts = [0.0] * len(s_tokens)
    sub_ends = [0.0] * len(s_tokens)

    if not anchors:
        total = len(s_tokens)
        span = max(0.2, speech_end - speech_start)
        for i in range(total):
            sub_starts[i] = speech_start + span * i / total
            sub_ends[i] = speech_start + span * (i + 1) / total
    else:
        # Build anchor map
        anchor_map = {si: (ts, te) for si, ts, te in anchors}
        matched_indices = sorted(anchor_map.keys())
        for si in matched_indices:
            sub_starts[si], sub_ends[si] = anchor_map[si]

        # Fill before first anchor
        first_si = matched_indices[0]
        if first_si > 0:
            t_start = min(speech_start, sub_starts[first_si] - 0.12 * first_si)
            t_start = max(0.0, t_start)
            t_end = sub_starts[first_si]
            for j in range(first_si):
                sub_starts[j] = t_start + (t_end - t_start) * j / first_si
                sub_ends[j] = t_start + (t_end - t_start) * (j + 1) / first_si

        # Fill gaps between anchors proportionally by token character length
        for idx in range(len(matched_indices) - 1):
            a = matched_indices[idx]
            b = matched_indices[idx + 1]
            if b - a <= 1:
                continue
            gap_start = sub_ends[a]
            gap_end = max(gap_start + 0.02, sub_starts[b])
            weights = [max(1, len(s_tokens[j])) for j in range(a + 1, b)]
            tot_w = sum(weights)
            cur = gap_start
            for offset, j in enumerate(range(a + 1, b)):
                step = (gap_end - gap_start) * (weights[offset] / tot_w)
                sub_starts[j] = cur
                sub_ends[j] = cur + step
                cur += step

        # Fill after last anchor
        last_si = matched_indices[-1]
        rem = len(s_tokens) - 1 - last_si
        if rem > 0:
            t_start = sub_ends[last_si]
            t_end = max(t_start + 0.12 * rem, speech_end)
            t_end = min(duration_sec, t_end)
            for k in range(1, rem + 1):
                j = last_si + k
                sub_starts[j] = t_start + (t_end - t_start) * (k - 1) / rem
                sub_ends[j] = t_start + (t_end - t_start) * k / rem

    # Reduce sub-tokens back to display words
    word_times: list[tuple[float, float]] = []
    for wi in range(len(display_words)):
        subs = [i for i, p in enumerate(s_parent) if p == wi]
        ws = min(sub_starts[i] for i in subs)
        we = max(sub_ends[i] for i in subs)
        word_times.append((max(0.0, min(duration_sec, ws)), max(0.0, min(duration_sec, we))))

    # Enforce strict monotonic non-decreasing starts/ends
    for i in range(1, len(word_times)):
        ps, pe = word_times[i - 1]
        cs, ce = word_times[i]
        if cs < ps:
            cs = ps
        if ce < cs + 0.02:
            ce = min(duration_sec, cs + 0.02)
        word_times[i] = (cs, ce)

    return word_times, match_ratio


def main() -> None:
    md_text = MD_PATH.read_text(encoding="utf-8")
    scenes = parse_script_markdown(md_text)
    ffprobe_bin = find_ffprobe()

    print("Loading faster-whisper model (base, int8 CPU)...", flush=True)
    model = WhisperModel("base", device="cpu", compute_type="int8")

    alignment_data: dict[str, Any] = {}
    report_lines: list[str] = []

    cursor_scene_frame = INTRO_DURATION_FRAMES

    for s_idx, scene in enumerate(scenes):
        scene_num = scene["sceneNumber"]
        scene_start = cursor_scene_frame
        lead = SCENE_1_LEAD_FRAMES if s_idx == 0 else SCENE_LEAD_FRAMES
        seg_cursor = scene_start + lead
        report_lines.append(
            f"\n=== SCENE {scene_num}: {scene['title']} (sceneStartFrame={scene_start}) ==="
        )

        for v_idx, seg in enumerate(scene["segments"]):
            file_name = seg["file"]
            mp3_path = VO_DIR / file_name
            if not mp3_path.exists():
                raise FileNotFoundError(f"Missing MP3: {mp3_path}")

            duration_sec = probe_duration(ffprobe_bin, mp3_path)
            duration_frames = int(-(-duration_sec * FPS // 1))  # math.ceil(duration_sec * FPS)

            tmp_mp3 = Path(tempfile.gettempdir()) / f"tt-whisper-{os.getpid()}-{file_name}"
            shutil.copy2(mp3_path, tmp_mp3)
            whisper_words: list[tuple[str, float, float]] = []
            try:
                segments_gen, _info = model.transcribe(
                    str(tmp_mp3),
                    language="id",
                    word_timestamps=True,
                    vad_filter=True,
                    vad_parameters={"min_silence_duration_ms": 220},
                )
                for w_seg in segments_gen:
                    if w_seg.words:
                        for w in w_seg.words:
                            whisper_words.append((w.word.strip(), float(w.start), float(w.end)))
            finally:
                if tmp_mp3.exists():
                    tmp_mp3.unlink()

            display_words = seg["subtitleText"].split(" ")
            word_times, match_ratio = align_words_to_whisper(
                display_words, whisper_words, duration_sec
            )

            chunks = split_subtitle_chunks(seg["subtitleText"], max_chars=62)
            # Map each chunk to its slice of display_words
            word_cursor = 0
            cues: list[dict[str, Any]] = []
            for ch in chunks:
                ch_words = ch.split(" ")
                n_w = len(ch_words)
                start_w_idx = min(word_cursor, len(word_times) - 1)
                end_w_idx = min(word_cursor + n_w - 1, len(word_times) - 1)
                raw_start = max(0.0, word_times[start_w_idx][0] - 0.06)
                raw_end = min(duration_sec, word_times[end_w_idx][1] + 0.08)
                if raw_end <= raw_start:
                    raw_end = min(duration_sec, raw_start + 0.35)
                cues.append(
                    {
                        "startSec": round(raw_start, 3),
                        "endSec": round(raw_end, 3),
                        "text": ch,
                    }
                )
                word_cursor += n_w

            # Bridge short natural gaps (<0.36s) so subtitles stay continuous without flicker,
            # while preserving long intentional silences (>0.40s) such as [pause]!
            for c_idx in range(len(cues) - 1):
                gap = cues[c_idx + 1]["startSec"] - cues[c_idx]["endSec"]
                if gap < 0:
                    mid = (cues[c_idx]["endSec"] + cues[c_idx + 1]["startSec"]) / 2.0
                    cues[c_idx]["endSec"] = round(mid, 3)
                    cues[c_idx + 1]["startSec"] = round(mid, 3)
                elif 0 <= gap < 0.36:
                    cues[c_idx]["endSec"] = cues[c_idx + 1]["startSec"]

            word_entries = []
            local_offset = seg_cursor - scene_start
            for w_txt, (ws, we) in zip(display_words, word_times):
                lf_start = local_offset + round(ws * FPS)
                lf_end = local_offset + round(we * FPS)
                word_entries.append(
                    {
                        "w": w_txt,
                        "startSec": round(ws, 3),
                        "endSec": round(we, 3),
                        "localFrame": lf_start,
                        "localEndFrame": lf_end,
                    }
                )

            alignment_data[file_name] = {
                "durationSec": round(duration_sec, 3),
                "matchRatio": round(match_ratio, 3),
                "whisperWordCount": len(whisper_words),
                "scriptWordCount": len(display_words),
                "cues": cues,
                "words": word_entries,
            }

            report_lines.append(
                f"  [{seg['kind']}] {file_name} | dur={duration_sec:.2f}s ({duration_frames}f) | "
                f"offset={local_offset}f | match={match_ratio*100:.1f}%"
            )
            for c in cues:
                lf0 = local_offset + round(c["startSec"] * FPS)
                lf1 = local_offset + round(c["endSec"] * FPS)
                report_lines.append(
                    f"    cue [{lf0:4d}..{lf1:4d}] ({c['startSec']:5.2f}s..{c['endSec']:5.2f}s): {c['text']}"
                )
            # Also log detailed word map for scenes needing micro-beat precision
            word_str = " | ".join(
                f"{we['w']}@{we['localFrame']}" for we in word_entries
            )
            report_lines.append(f"    words: {word_str}")

            print(
                f"Aligned {file_name:22s} | dur={duration_sec:5.2f}s | match={match_ratio*100:5.1f}% | cues={len(cues)}",
                flush=True,
            )

            seg_cursor += duration_frames
            if v_idx < len(scene["segments"]) - 1:
                seg_cursor += HOOK_TO_MAIN_GAP_FRAMES

        tail = 120 if scene_num == 12 else 18
        cursor_scene_frame = seg_cursor + tail

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(alignment_data, indent=2, ensure_ascii=False), encoding="utf-8")
    OUT_REPORT.parent.mkdir(parents=True, exist_ok=True)
    OUT_REPORT.write_text("\n".join(report_lines), encoding="utf-8")
    print(f"\nWrote {OUT_JSON} and {OUT_REPORT}")


if __name__ == "__main__":
    main()

