"""
Synthesize broadcast-grade, warm, intriguing UI/motion SFX and a silky
ambient dark-tech corporate BGM loop using Python stdlib + Remotion's FFmpeg.

Audio Palette:
- intro-stinger.mp3  : Cold open cinematic sub-drop + warm D9 glass bell signature
- curious-riser.mp3  : Subtle intriguing swell + glass shimmer for scene hooks
- whoosh-soft.mp3    : Silky doppler bandpass air wipe with gentle sub body
- click-ui.mp3       : Clean tactile damped UI micro-click
- hover-tick.mp3     : Whisper-soft crystal air tick for tooltips/dropdowns
- alert-ping.mp3     : Authoritative dual-chime sonar radar ping (warm partials + echo)
- modal-open.mp3     : Smooth layered harmonic depth swell for stacked modals
- success-chime.mp3  : Lush major-9th warm resolution bell chord + shimmer tail
- bgm/industrial-tech-bed.mp3 : Warm low-fatigue 32s loop filtered to keep VO clear
"""

import array
import math
import pathlib
import random
import subprocess
import tempfile
import wave

SAMPLE_RATE = 48000
ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
SFX_DIR = ROOT_DIR / "sfx"
BGM_DIR = ROOT_DIR / "bgm"


def find_ffmpeg() -> str:
    candidates = list(ROOT_DIR.glob("node_modules/@remotion/**/ffmpeg.exe"))
    for c in candidates:
        if c.exists():
            return str(c)
    raise FileNotFoundError(
        "Full ffmpeg binary not found in node_modules/@remotion (run npm install first)"
    )


def soft_saturate(x: float, drive: float = 1.15) -> float:
    return math.tanh(x * drive) / math.tanh(drive)


def apply_short_reverb(
    samples_l: list[float],
    samples_r: list[float],
    delays_ms: tuple[float, ...] = (29.0, 47.0, 73.0),
    decay: float = 0.24,
) -> tuple[list[float], list[float]]:
    n = len(samples_l)
    out_l = list(samples_l)
    out_r = list(samples_r)
    for idx, d_ms in enumerate(delays_ms):
        d_samp = int((d_ms / 1000.0) * SAMPLE_RATE)
        gain = decay * (0.72 ** idx)
        for i in range(d_samp, n):
            # Subtle cross-stereo diffusion for space
            out_l[i] += samples_r[i - d_samp] * gain * 0.85 + samples_l[i - d_samp] * gain * 0.35
            out_r[i] += samples_l[i - d_samp] * gain * 0.85 + samples_r[i - d_samp] * gain * 0.35
    return out_l, out_r


def write_wav_and_convert(
    ffmpeg_bin: str,
    samples_l: list[float],
    samples_r: list[float],
    out_mp3: pathlib.Path,
    bitrate: str = "192k",
    headroom: float = 0.86,
) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    peak = max(
        max((abs(v) for v in samples_l), default=0.0),
        max((abs(v) for v in samples_r), default=0.0),
        1e-6,
    )
    scale = min(1.0, headroom / peak) if peak > headroom else headroom / peak if peak > 0.25 else 1.0

    pcm = array.array("h")
    for l_val, r_val in zip(samples_l, samples_r):
        sl = soft_saturate(l_val * scale)
        sr = soft_saturate(r_val * scale)
        pcm.append(int(max(-0.98, min(0.98, sl)) * 32767))
        pcm.append(int(max(-0.98, min(0.98, sr)) * 32767))

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = pathlib.Path(tmp.name)

    try:
        with wave.open(str(tmp_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SAMPLE_RATE)
            wf.writeframes(pcm.tobytes())

        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-v",
                "error",
                "-i",
                str(tmp_path),
                "-c:a",
                "libmp3lame",
                "-b:a",
                bitrate,
                str(out_mp3),
            ],
            check=True,
        )
    finally:
        if tmp_path.exists():
            tmp_path.unlink()


def env_ad(t: float, attack: float, decay: float) -> float:
    if t < 0:
        return 0.0
    if t < attack and attack > 0:
        return math.sin((t / attack) * (math.pi / 2))
    return math.exp(-(t - attack) / max(decay, 1e-4))


def generate_intro_stinger(ffmpeg_bin: str) -> None:
    dur = 2.2
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    rng = random.Random(101)
    lp1 = 0.0
    # Warm D9 signature triad (D4, A4, E5, F#5)
    bells = [(293.66, 0.14, 0.42), (440.0, 0.22, 0.35), (659.25, 0.30, 0.28), (739.99, 0.38, 0.22)]
    for i in range(n):
        t = i / SAMPLE_RATE
        # Deep warm cinema sub impact at 0.14s
        t_sub = max(0.0, t - 0.12)
        sub_f = 95.0 * math.exp(-t_sub * 6.5) + 42.0
        sub = (
            math.sin(2 * math.pi * sub_f * t_sub) * env_ad(t_sub, 0.025, 0.52) * 0.45
            if t >= 0.12
            else 0.0
        )

        # Pre-impact soft breath riser (0.0 .. 0.16s)
        riser = 0.0
        noise = rng.uniform(-1.0, 1.0)
        lp1 = lp1 * 0.90 + noise * 0.10
        if t < 0.22:
            u = t / 0.22
            riser = lp1 * (u ** 2.2) * 0.28

        chord_l = 0.0
        chord_r = 0.0
        for idx, (freq, onset, amp) in enumerate(bells):
            dt = t - onset
            if dt >= 0:
                env = env_ad(dt, 0.02, 0.65)
                tone = (
                    math.sin(2 * math.pi * freq * dt) * 0.78
                    + math.sin(2 * math.pi * freq * 2.0 * dt) * 0.16 * math.exp(-dt * 4)
                    + math.sin(2 * math.pi * (freq * 1.002) * dt) * 0.25
                ) * env * amp
                pan = 0.30 + idx * 0.14
                chord_l += tone * (1.0 - pan * 0.35)
                chord_r += tone * (0.65 + pan * 0.35)

        l_buf.append(sub + riser * 0.8 + chord_l * 0.55)
        r_buf.append(sub + riser * 1.0 + chord_r * 0.55)

    out_l, out_r = apply_short_reverb(l_buf, r_buf, (37.0, 61.0, 97.0), decay=0.22)
    write_wav_and_convert(ffmpeg_bin, out_l, out_r, SFX_DIR / "intro-stinger.mp3")


def generate_curious_riser(ffmpeg_bin: str) -> None:
    """
    Subtle, intriguing cinematic swell + warm fifth glass ping under scene hooks.
    """
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    rng = random.Random(202)
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Smooth rising air curve peaking around 0.42s, fading smoothly by 0.95s
        u = min(1.0, t / 0.44)
        swell = (math.sin(u * (math.pi / 2)) ** 2) * math.exp(-max(0.0, t - 0.40) * 3.8)
        noise = rng.uniform(-1.0, 1.0)
        cutoff = 0.03 + 0.12 * u
        lp1 = lp1 * (1 - cutoff) + noise * cutoff
        lp2 = lp2 * 0.88 + lp1 * 0.12
        air = (lp1 - lp2) * swell * 0.42

        # Soft muted double harmonic shimmer (D5 -> A5) hinting curiosity
        p1 = math.sin(2 * math.pi * 587.33 * t) * env_ad(t - 0.08, 0.06, 0.28) * 0.14 if t >= 0.08 else 0.0
        p2 = math.sin(2 * math.pi * 880.0 * t) * env_ad(t - 0.24, 0.06, 0.32) * 0.11 if t >= 0.24 else 0.0
        sub = math.sin(2 * math.pi * 73.42 * t) * env_ad(t, 0.16, 0.26) * 0.18

        l_buf.append(air * 0.85 + p1 * 1.0 + p2 * 0.72 + sub)
        r_buf.append(air * 1.05 + p1 * 0.72 + p2 * 1.0 + sub)

    out_l, out_r = apply_short_reverb(l_buf, r_buf, (31.0, 53.0), decay=0.20)
    write_wav_and_convert(ffmpeg_bin, out_l, out_r, SFX_DIR / "curious-riser.mp3")


def generate_whoosh_soft(ffmpeg_bin: str) -> None:
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    rng = random.Random(7)
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        bell = math.sin(math.pi * u) ** 1.9
        noise = rng.uniform(-1.0, 1.0)
        # Silky warm mid-sweep (avoiding harsh sibilance)
        alpha = 0.025 + 0.11 * math.sin(math.pi * u)
        lp1 = lp1 * (1 - alpha) + noise * alpha
        lp2 = lp2 * 0.86 + lp1 * 0.14
        air = (lp1 - lp2) * 1.8 * bell * 0.38
        sub_body = math.sin(2 * math.pi * (58.0 + 38.0 * math.sin(math.pi * u)) * t) * bell * 0.20
        pan = 0.25 + 0.5 * u
        l_buf.append(sub_body + air * (1.25 - pan))
        r_buf.append(sub_body + air * (0.75 + pan))
    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, SFX_DIR / "whoosh-soft.mp3")


def generate_click_ui(ffmpeg_bin: str) -> None:
    dur = 0.075
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        f_drop = 520.0 * math.exp(-t * 90.0) + 190.0
        body = math.sin(2 * math.pi * f_drop * t) * env_ad(t, 0.0015, 0.012) * 0.42
        transient = math.sin(2 * math.pi * 1850.0 * t) * env_ad(t, 0.0008, 0.004) * 0.16
        val = body + transient
        l_buf.append(val)
        r_buf.append(val * 0.96)
    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, SFX_DIR / "click-ui.mp3")


def generate_hover_tick(ffmpeg_bin: str) -> None:
    dur = 0.055
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        val = (
            math.sin(2 * math.pi * 1318.5 * t) * 0.24
            + math.sin(2 * math.pi * 2637.0 * t) * 0.07
        ) * env_ad(t, 0.002, 0.010)
        l_buf.append(val)
        r_buf.append(val)
    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, SFX_DIR / "hover-tick.mp3")


def generate_alert_ping(ffmpeg_bin: str) -> None:
    """
    Warm, authoritative dual sonar radar chime (F#5 -> A5) with subtle room echo.
    """
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        p1 = (
            (math.sin(2 * math.pi * 739.99 * t) + 0.18 * math.sin(2 * math.pi * 1479.98 * t))
            * env_ad(t, 0.008, 0.16)
            * 0.24
        )
        t2 = t - 0.13
        p2 = (
            (math.sin(2 * math.pi * 880.0 * t2) + 0.15 * math.sin(2 * math.pi * 1760.0 * t2))
            * env_ad(t2, 0.008, 0.22)
            * 0.20
            if t2 >= 0
            else 0.0
        )
        l_buf.append(p1 * 0.95 + p2 * 0.80)
        r_buf.append(p1 * 0.80 + p2 * 1.00)
    out_l, out_r = apply_short_reverb(l_buf, r_buf, (38.0, 67.0), decay=0.22)
    write_wav_and_convert(ffmpeg_bin, out_l, out_r, SFX_DIR / "alert-ping.mp3")


def generate_modal_open(ffmpeg_bin: str) -> None:
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        f_slide = 329.63 + 110.37 * min(1.0, t / 0.14)
        v1 = math.sin(2 * math.pi * f_slide * t) * env_ad(t, 0.015, 0.13) * 0.22
        v2 = (
            math.sin(2 * math.pi * 659.25 * (t - 0.04)) * env_ad(t - 0.04, 0.015, 0.16) * 0.15
            if t >= 0.04
            else 0.0
        )
        l_buf.append(v1 + v2 * 0.85)
        r_buf.append(v1 * 0.85 + v2)
    out_l, out_r = apply_short_reverb(l_buf, r_buf, (27.0, 44.0), decay=0.18)
    write_wav_and_convert(ffmpeg_bin, out_l, out_r, SFX_DIR / "modal-open.mp3")


def generate_success_chime(ffmpeg_bin: str) -> None:
    """
    Lush warm Dmaj9 resolution chord with gentle stereo shimmer tail.
    """
    dur = 1.45
    n = int(SAMPLE_RATE * dur)
    notes = [(293.66, 0.0, 0.22), (440.0, 0.07, 0.19), (587.33, 0.14, 0.18), (739.99, 0.21, 0.16), (659.25, 0.28, 0.14)]
    l_buf, r_buf = [0.0] * n, [0.0] * n
    for i in range(n):
        t = i / SAMPLE_RATE
        val_l, val_r = 0.0, 0.0
        for idx, (freq, onset, amp) in enumerate(notes):
            dt = t - onset
            if dt >= 0:
                env = env_ad(dt, 0.015, 0.45)
                tone = (
                    math.sin(2 * math.pi * freq * dt) * 0.82
                    + math.sin(2 * math.pi * (freq * 1.0015) * dt) * 0.24
                    + math.sin(2 * math.pi * freq * 2.0 * dt) * 0.10 * math.exp(-dt * 4)
                ) * env * amp
                pan = 0.25 + idx * 0.12
                val_l += tone * (1.0 - pan * 0.35)
                val_r += tone * (0.65 + pan * 0.35)
        l_buf[i] = val_l
        r_buf[i] = val_r
    out_l, out_r = apply_short_reverb(l_buf, r_buf, (41.0, 67.0, 103.0), decay=0.25)
    write_wav_and_convert(ffmpeg_bin, out_l, out_r, SFX_DIR / "success-chime.mp3")


def generate_ambient_bgm(ffmpeg_bin: str, out_path: pathlib.Path) -> None:
    """
    Warm 32.0s seamless loopable dark-tech ambient corporate bed (120 BPM).
    Tuned cleanly to leave midrange crystal clear for Indonesian narration.
    """
    dur = 32.0
    n = int(SAMPLE_RATE * dur)
    beat_dur = 0.5
    bar_dur = 2.0

    chords = [
        [73.42, 146.83, 220.00, 261.63, 329.63],   # Dm9
        [98.00, 146.83, 196.00, 293.66, 349.23],   # Gm11
        [116.54, 174.61, 220.00, 293.66, 349.23],  # Bbmaj7
        [65.41, 130.81, 196.00, 261.63, 329.63],   # C6/9
    ]
    arp_notes = [293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 392.00, 523.25]

    l_buf = [0.0] * n
    r_buf = [0.0] * n
    fade_cross = int(SAMPLE_RATE * 0.10)

    for i in range(n):
        t = i / SAMPLE_RATE
        chord_idx = int((t / (bar_dur * 4)) % 4)
        chord_t = t % (bar_dur * 4)
        chord = chords[chord_idx]

        c_fade = min(1.0, chord_t / 0.45, ((bar_dur * 4) - chord_t) / 0.35)
        c_fade = 0.62 + 0.38 * max(0.0, c_fade)

        pad_l = 0.0
        pad_r = 0.0
        lfo = 0.86 + 0.14 * math.sin(2 * math.pi * 0.125 * t)
        for idx, f in enumerate(chord):
            detune = 1.0 + (idx - 2) * 0.0014
            s1 = math.sin(2 * math.pi * f * t)
            s2 = math.sin(2 * math.pi * f * detune * t)
            weight = 0.24 if idx == 0 else 0.085
            pan = 0.32 + (idx / max(1, len(chord) - 1)) * 0.36
            pad_l += (s1 * (1.0 - pan * 0.45) + s2 * 0.28) * weight
            pad_r += (s2 * (0.55 + pan * 0.45) + s1 * 0.28) * weight

        pad_l *= c_fade * lfo * 0.38
        pad_r *= c_fade * lfo * 0.38

        # Subtle damped Rhodes-style eighth-note tech groove
        sub_t = t % 0.25
        beat_step = int((t / 0.25)) % 8
        pulse_gain = 0.14 if beat_step in (0, 3, 6) else 0.06
        pulse_f = chord[1] * 2.0
        pulse = math.sin(2 * math.pi * pulse_f * sub_t) * math.exp(-sub_t * 18.0) * pulse_gain * 0.20

        # Delicate warm bell pulse every beat
        arp_t = t % beat_dur
        arp_idx = int((t / beat_dur)) % len(arp_notes)
        arp_f = arp_notes[arp_idx]
        arp = math.sin(2 * math.pi * arp_f * arp_t) * env_ad(arp_t, 0.012, 0.18) * 0.052
        arp_pan = 0.32 if arp_idx % 2 == 0 else 0.68

        # Warm soft heartbeat sub kick on beats 1 and 3
        k_t = t % 1.0
        kick_f = 78.0 * math.exp(-k_t * 24.0) + 46.0
        kick = math.sin(2 * math.pi * kick_f * k_t) * env_ad(k_t, 0.008, 0.12) * 0.15

        loop_env = 1.0
        if i < fade_cross:
            loop_env = i / fade_cross
        elif i > n - fade_cross:
            loop_env = (n - i) / fade_cross

        l_buf[i] = (pad_l + pulse + kick + arp * (1.0 - arp_pan)) * loop_env
        r_buf[i] = (pad_r + pulse + kick + arp * arp_pan) * loop_env

    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, out_path, bitrate="192k", headroom=0.72)


def generate_zoom_in(ffmpeg_bin: str) -> None:
    """
    Smooth subtle optical lens focus whoosh for camera zoom-ins.
    """
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    rng = random.Random(303)
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        bell = math.sin(math.pi * u) ** 1.6
        noise = rng.uniform(-1.0, 1.0)
        cutoff = 0.04 + 0.14 * (u ** 1.2)
        lp1 = lp1 * (1 - cutoff) + noise * cutoff
        lp2 = lp2 * 0.85 + lp1 * 0.15
        band = (lp1 - lp2) * 1.9 * bell * 0.34
        sub = math.sin(2 * math.pi * (62.0 + 34.0 * u) * t) * bell * 0.16
        tone = math.sin(2 * math.pi * (440.0 + 220.0 * u) * t) * bell * 0.06
        l_buf.append(sub + band * (1.15 - 0.3 * u) + tone)
        r_buf.append(sub + band * (0.85 + 0.3 * u) + tone)
    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, SFX_DIR / "zoom-in.mp3")


def generate_keycap_tap(ffmpeg_bin: str) -> None:
    """
    Crisp double damped mechanical keycap press for keyboard shortcut VFX.
    """
    dur = 0.16
    n = int(SAMPLE_RATE * dur)
    l_buf, r_buf = [], []
    for i in range(n):
        t = i / SAMPLE_RATE
        p1 = (
            math.sin(2 * math.pi * (580.0 * math.exp(-t * 95.0) + 185.0) * t)
            * env_ad(t, 0.001, 0.011)
            * 0.38
            + math.sin(2 * math.pi * 2100.0 * t) * env_ad(t, 0.0007, 0.004) * 0.14
        )
        t2 = t - 0.065
        p2 = (
            (
                math.sin(2 * math.pi * (620.0 * math.exp(-t2 * 95.0) + 210.0) * t2)
                * env_ad(t2, 0.001, 0.012)
                * 0.36
                + math.sin(2 * math.pi * 2300.0 * t2) * env_ad(t2, 0.0007, 0.004) * 0.14
            )
            if t2 >= 0
            else 0.0
        )
        l_buf.append(p1 + p2 * 0.92)
        r_buf.append(p1 * 0.92 + p2)
    write_wav_and_convert(ffmpeg_bin, l_buf, r_buf, SFX_DIR / "keycap-tap.mp3")


def main() -> None:
    ffmpeg_bin = find_ffmpeg()
    print(f"Using ffmpeg: {ffmpeg_bin}")

    generate_intro_stinger(ffmpeg_bin)
    generate_curious_riser(ffmpeg_bin)
    generate_whoosh_soft(ffmpeg_bin)
    generate_click_ui(ffmpeg_bin)
    generate_hover_tick(ffmpeg_bin)
    generate_alert_ping(ffmpeg_bin)
    generate_modal_open(ffmpeg_bin)
    generate_success_chime(ffmpeg_bin)
    generate_zoom_in(ffmpeg_bin)
    generate_keycap_tap(ffmpeg_bin)
    print(f"Generated 10 cinematic SFX clips in {SFX_DIR}")

    BGM_DIR.mkdir(parents=True, exist_ok=True)
    default_bgm = BGM_DIR / "industrial-tech-bed.mp3"
    existing_custom = [
        p for p in BGM_DIR.iterdir()
        if p.suffix.lower() in (".mp3", ".wav", ".m4a") and p.name != default_bgm.name
    ]
    if existing_custom:
        print(f"Custom BGM detected ({existing_custom[0].name}); keeping existing custom BGM untouched.")
    if not default_bgm.exists():
        print("Synthesizing warm seamless ambient industrial-tech BGM loop (32s)...")
        generate_ambient_bgm(ffmpeg_bin, default_bgm)
        print(f"Generated {default_bgm}")
    else:
        print(f"Default BGM already exists ({default_bgm.name}); keeping existing BGM untouched.")


if __name__ == "__main__":
    main()
