"""Mengolah rekaman asli jadi file kecil untuk game.

Pakai:  python3 scripts/olah-audio.py "<folder Audio Assets>"
Butuh ffmpeg dan numpy. Hasilnya ditulis ke assets/audio/.

Yang dilakukan: kerasnya disamakan, puncak dibatasi biar nggak pecah, jeda kosong
di awal dibuang (kecuali rekaman suara orang, karena potongan kalimatnya pakai
detik dari rekaman asli), lalu disimpan jadi MP3 mono.
"""
import subprocess, sys, os
import numpy as np

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio')
SR = 44100

def load(rel, ch=1):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(SRC, rel),
                          '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()

def lufs(x):
    """Kekerasan kira-kira: RMS bagian yang berbunyi (blok 100 ms di atas -50 dB)."""
    m = x.mean(1); b = SR // 10; n = len(m) // b
    if n == 0: return 20 * np.log10(np.sqrt((m ** 2).mean()) + 1e-9)
    r = np.sqrt((m[:n * b].reshape(n, b) ** 2).mean(1)) + 1e-9
    db = 20 * np.log10(r); keep = r[db > db.max() - 30]
    return 20 * np.log10(np.sqrt((keep ** 2).mean()))

def level(x, target=None, peak=-1.5):
    if target is not None: x = x * 10 ** ((target - lufs(x)) / 20)
    p = np.abs(x).max(); lim = 10 ** (peak / 20)
    if target is None: return x * (lim / p)
    if p > lim:  # pembatas lembut: hanya puncak yang ditekan
        k = lim * 0.7
        a = np.abs(x); over = a > k
        x = np.where(over, np.sign(x) * (k + (lim - k) * np.tanh((a - k) / (lim - k))), x)
    return x

def trim(x, db=-45, keep=0.02):
    e = np.abs(x).max(1); on = np.where(e > 10 ** (db / 20) * e.max())[0]
    a = max(0, on[0] - int(keep * SR)); b = min(len(x), on[-1] + int(0.06 * SR))
    return x[a:b]

def fade(x, i=0.005, o=0.05):
    x = x.copy(); n = int(i * SR); x[:n] *= np.linspace(0, 1, n)[:, None]
    n = min(len(x), int(o * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x

def loop(x, cross):
    """Ujungnya disilangkan ke awal, jadi bisa diputar berulang tanpa sambungan."""
    n = int(cross * SR); body = x[n:len(x) - n].copy(); tail = x[len(x) - n:]
    w = np.linspace(0, 1, n)[:, None]
    body[:n] = body[:n] * w + tail * (1 - w)  # awalnya = ujung lagu yang memudar masuk
    return body

def save(name, x, rate='-q:a', q='6'):
    ch = x.shape[1]
    p = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-',
                        '-c:a', 'libmp3lame', rate, q, os.path.join(OUT, name + '.mp3')],
                       input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)

def cut(x, a, b): return x[int(a * SR):int(b * SR)]

os.makedirs(OUT, exist_ok=True)

# Suara orang: satu file per rekaman, detik kalimatnya ada di src/audio/voices.ts.
VOICE = {
    'parkedAngkot-0': 'Anomali/Angkot ngetem/Dua lagi, berangkat!.WAV',
    'parkedAngkot-1': 'Anomali/Angkot ngetem/Kosong, kosong, kosong!.WAV',
    'parkedAngkot-2': 'Anomali/Angkot ngetem/Bentar, nunggu penuh!.WAV',
    'parkedAngkot-3': 'Anomali/Angkot ngetem/Yak, geser, geser!.WAV',
    'parkedAngkot-4': 'Anomali/Angkot ngetem/Iya, ini jalan, jalan!.WAV',
    'wildAngkot': 'Anomali/Angkot ugal-ugalan.WAV',
    'bigThree': 'Anomali/Bonceng tiga.WAV',
    'hitchhike': 'Anomali jalanan rame/Anak sekolah nyetop mobil bak.WAV',
    'leftTurn': 'Anomali/Belok kiri langsung.WAV',
    'loudPipe': 'Anomali/Knalpot brong.WAV',
    'illegalParking': 'Anomali/Parkir liar.WAV',
    'snackStop': 'Anomali/Berhenti mendadak.WAV',
    'moge': 'Anomali jalanan rame/Rombongan moge.WAV',
    'mogeBoss': 'Anomali jalanan rame/Ketua rombongan.WAV',
    'guarded': 'Anomali jalanan rame/Ketua, selama masih dikawal.WAV',
    'deaf': 'Anomali jalanan rame/Orang lain, selama sound horeg lewat.WAV',
    'phone': 'Anomali/Main HP sambil nyetir.WAV',
    'gateRunner': 'Anomali/Penerobos palang.WAV',
    'trackStopper': 'Anomali/Berhenti di atas rel.WAV',
    'smoking': 'Anomali/Perokok di motor.WAV',
    'soundHoreg': 'Anomali jalanan rame/Sound horeg.WAV',
    'students': 'Anomali/Anak sekolah bonceng tiga.WAV',
    'footPush': 'Anomali jalanan rame/Stut motor.WAV',
    'wildTow': 'Anomali jalanan rame/Derek asal-asalan.WAV',
    'uTurn': 'Anomali jalanan rame/Putar balik sembarangan.WAV',
    'wheelie': 'Anomali/Motor standing.WAV',
    'wrongWay': 'Anomali/Pelawan arah.WAV',
    'zebra': 'Anomali/Penyerobot zebra cross.WAV',
    # Rekaman v0.10.2.
    'naikAnjing': 'Rekaman v0.10.2/Naik anjing.WAV',
    'buangSampah': 'Rekaman v0.10.2/Buang sampah sembarangan.WAV',
    'coretTembok': 'Rekaman v0.10.2/Corat-coret tembok.WAV',
    'motorTrotoar': 'Rekaman v0.10.2/Motor naik trotoar.WAV',
    'ojolNgetem': 'Rekaman v0.10.2/Ngetem di trotoar.WAV',
    'parkirTrotoar': 'Rekaman v0.10.2/Parkir di trotoar.WAV',
    'petasan': 'Rekaman v0.10.2/Nyalain petasan.WAV',
    'soleh': 'Rekaman v0.10.2/Pak Soleh Balasan.WAV',
    'eggCekcokDebat': 'Rekaman v0.10.2/Viral - Naik Anjing Aja Bu/Debat - Naik Anjing Aja Bu.WAV',
    'eggCekcokPenutup': 'Rekaman v0.10.2/Viral - Naik Anjing Aja Bu/Penutup - Naik Anjing Aja Bu.WAV',
    'eggCekcokPink': 'Rekaman v0.10.2/Viral - Naik Anjing Aja Bu/Ibu helm pink ditampol - Naik Anjing Aja Bu.WAV',
    'eggCekcokUngu': 'Rekaman v0.10.2/Viral - Naik Anjing Aja Bu/Ibu helm ungu - Naik Anjing Aja Bu.WAV',
    'eggCekcokPolisi': 'Rekaman v0.10.2/Viral - Naik Anjing Aja Bu/Pak Polisi - Naik Anjing Aja Bu.WAV',
    # Satu file per kalimat, rekaman susulan.
    'loudPipe-x': 'Biar semua nengok!.WAV',
    'uTurn-x0': 'Muter dikit doang!.WAV',
    'uTurn-x1': 'U-turn-nya kejauhan!.WAV',
}
for key, rel in VOICE.items():
    x = load(rel)
    if '-' in key: x = fade(trim(x))  # file satu kalimat: jeda awalnya dibuang
    save('suara-' + key, level(x, -16), '-q:a', '7')

# Efek: nama file → (rekaman, cara olah)
def fx(name, rel, target=None, peak=-1.5, start=None, end=None, trimmed=True, fo=0.05, stereo=False, q='6'):
    x = load(rel, 2 if stereo else 1)
    if start is not None or end is not None: x = cut(x, start or 0, end or len(x) / SR)
    if trimmed: x = trim(x)
    save(name, fade(level(x, target, peak), o=fo), '-q:a', q)

for i in range(1, 5):
    fx(f'tampol-{i}', f'Efek/Slap-{i}.WAV', peak=-1.5)
    fx(f'angin-{i}', f'Efek/Efek-Angin-{i}.WAV', peak=-5)
fx('tampol-kuat', 'Efek/Slap-5-Strong.WAV', peak=-1)
for i in range(1, 6): fx(f'ulti-{i}', f'Efek/Kena-Ulti-{i}.WAV', -13)
fx('emak', 'Efek/Emak-Emak Muncul.WAV', -12)
fx('soleh-haa', 'Efek/Haa-Pak-Soleh.WAV', -15)
fx('soleh-marah', 'Efek/Hmm Pak Soleh Marah.WAV', -15)
fx('ledakan', 'Efek/Meledak.WAV', -13, fo=0.3)
fx('hasil', 'Efek/Hasil skor.WAV', -15, fo=0.3)
fx('klik', 'Efek/klik di menu.WAV', peak=-7)
fx('klik-ok', 'Efek/OK klik menu.WAV', peak=-5)
fx('totot', 'Efek/Tot-tot-wiu-wiu.WAV', -19)
fx('ambulans', 'Efek/Sirine-Ambulance.WAV', -20, fo=0.8)
fx('palang', 'Efek/Palang Kereta.WAV', -19, fo=0.8)
fx('kereta', 'Efek/Kereta-lewat.WAV', -16, fo=0.8)
fx('moge', 'Efek/Rombongan moge.WAV', -18, fo=0.8)
fx('brong', 'Efek/Suara Knalpot Brong.WAV', -18, end=3.2, fo=0.6)
fx('standing', 'Efek/Motor Standing.WAV', -19, end=3.5, fo=0.6)
if os.path.exists(os.path.join(SRC, 'Efek/Tukang tahu.WAV')):
    fx('tukang-tahu', 'Efek/Tukang tahu.WAV', -19, fo=0.5)

# Musik dan suasana: stereo, dibuat bisa berulang.
song = level(load('Soundtrack Sendal Melayang.WAV', 2), -16)
# Lagunya sudah dibuat pas berulang dari awal sampai akhir, jadi tidak dipotong atau disilangkan.
save('lagu', song, '-b:a', '128k')
amb = load('Efek/ambience jalan raya.WAV', 1)[: 26 * SR]
save('suasana', loop(level(amb, -24), 1.5), '-b:a', '48k')
# Kerumunan kejadian viral: 10 detik, diputar selama hitung mundur keributan.
fx('brak', 'Rekaman v0.10.2/Brak.WAV', peak=-2)
fx('eh-eh', 'Rekaman v0.10.2/Eh eh kenapa tuh.WAV', -16, fo=0.8)
fx('kerumunan', 'Suara Kerumunan Kejadian Viral.WAV', -17, fo=0.8, stereo=True)
print('selesai')
