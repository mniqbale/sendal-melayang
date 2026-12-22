"""Memotong lembar gambar dari Gemini jadi gambar kendaraan untuk game.

Pakai:  python3 scripts/olah-sprite.py "<folder berisi lembar .jpeg>"
Butuh numpy, opencv-python, dan Pillow. Hasilnya ditulis ke assets/sprites/.

Tiap lembar berisi 4 tokoh (2 baris x 2 kolom) tampak samping menghadap kanan,
di atas latar magenta polos. Latarnya dibuang, sisa warna magenta di tepi dibersihkan,
lalu gambarnya dikecilkan ke dua kali lebar kendaraan di game dan disimpan sebagai WebP.
"""
import os, sys
import numpy as np, cv2
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sprites')

# Lembar → isi tiap kotak (kiri atas, kanan atas, kiri bawah, kanan bawah).
SHEETS = {
    'Gemini_Generated_Image_06301e923d1e5c87.jpeg': ['bigThree', 'loudPipe', 'wheelie', 'smoking'],
    'Gemini_Generated_Image_ff814ba1306d7f29.jpeg': ['phone', 'wrongWay', 'footPush', 'students'],
    'Gemini_Generated_Image_c51bd0b632d20fb7.jpeg': ['parkedAngkot', 'wildAngkot', 'illegalParking', 'pickup'],
    'Gemini_Generated_Image_fff9b7b506c07427.jpeg': ['wildTow', 'soundHoreg', 'pejabat', 'patwal'],
    'Gemini_Generated_Image_a3eb0195c39cc24a.jpeg': ['moge1', 'moge2', 'mogeBoss', 'sedan'],
    # Dari Google Flow, nama filenya sudah diganti biar pendek.
    'flow-tertib.jpg': ['cargo', 'ambulance', 'sweeper', 'couple'],
    'flow-pedagang.jpg': ['tofuTruck', 'dawetCart', 'sateCart', 'coffeeBike'],
    'flow-jalan.jpg': ['pullCart', 'motor', 'goodsTruck', 'pushBike'],
    'flow-emak.jpg': ['emakBike', 'emakStand', 'lollipop', 'passenger'],
    'flow-perbaikan.jpg': ['footPush', 'students', 'vegCart', 'safeTow'],
    'flow-mobil.jpg': ['sedanMerah', 'sedanBiru', 'uTurn1', 'uTurn2'],
    'flow-pejalan1.jpg': ['hitchhikeKids', 'ped3', 'ped4', 'ped0'],
    'flow-pejalan2.jpg': ['ped6', 'ped5', 'ped1', 'ped2'],
    # Pak Soleh (pakai gambar acuan) dan tokoh kejadian viral.
    'flow-soleh-a.jpg': ['heroIdle', 'heroDash', 'heroSlap', 'heroSpin'],
    'flow-soleh-b.jpg': ['heroOops', 'heroWhistle', 'heroPortrait', 'heroCutin'],
    'flow-kerumunan.jpg': ['crowdPhone', 'crowdKids', 'crowdEs', 'crowdSelfie'],
    'flow-anjing.jpg': ['dogOjol', 'dogEmak', 'dogKantor', 'dogKids'],
    'flow-cekcok.jpg': ['crashBikes', 'ibuPink', 'ibuUngu', 'polisi'],
    'flow-rokok.jpg': ['smokeBonceng', 'smokePemuda', 'smokeOjol', 'uTurnMotor'],
    # Dari Codex/ChatGPT (folder Picture Assets/v10), disalin dengan awalan "v10-".
    'v10-cut-soleh.png': ['cutMurka', 'cutTeriak', 'cutDingin', 'cutHaru'],
    'v10-cut-emak.png': ['cutEmak0', 'cutEmak1', 'cutEmak2', 'cutEmak3'],
    'v10-kombo-1.png': ['heroRapi', 'heroCaleg', 'heroRonda', 'heroSultan'],
    'v10-kombo-2.png': ['heroPijat', 'heroRageIdle', 'heroRageDash', 'heroRageSlap'],
    'v10-ulti-1.png': ['ultiGajahTidur', 'ultiGajah', 'ultiSoang', 'ultiSoangGalak'],
    'v10-ulti-2.png': ['ultiBapak0', 'ultiBapak1', 'ultiBapak2', 'ultiKentongan'],
    'v10-ulti-3.png': ['ultiBaliho', 'ultiTangan', 'emakRT', 'emakMurka'],
    'v10-ikon-1.png': ['icon_jepit', 'icon_wudu', 'icon_kroak', 'icon_terapi', 'icon_refleksi', 'icon_musala', 'icon_kotak', 'icon_gajah', 'icon_batik'],
    'v10-ikon-2.png': ['icon_antiangin', 'icon_singlet', 'icon_kutang', 'icon_partai', 'icon_soang', 'icon_peci', 'icon_blangkon', 'icon_gondrong', 'icon_kumis'],
    'v10-ikon-3.png': ['icon_lele', 'icon_baplang', 'icon_panci', 'icon_emak'],
    'v10-map-1.png': ['faceIndoApril', 'facePecelLele', 'faceSepatu', 'faceGangMasjid'],
    'v10-map-2.png': ['faceParkir', 'faceRuko', 'faceKelontong', 'poleListrik'],
    'v10-trotoar.png': ['spotSampah', 'spotCoret', 'spotPetasan', 'spotOjol'],
    'v10-viral-1.png': ['eggKreator', 'eggPetugas', 'eggPemotorUngu', 'eggPenjaga'],
    'v10-viral-2.png': ['eggIbuAntre', 'eggPenerobos', 'eggPedagang', 'eggPemotorMerah'],
    'v10-cekcok-2.png': ['ibuPinkSide', 'ibuUnguSide', 'dogIbu', 'polisiSide'],
    'v10-props.png': ['propGerobak', 'propPeti', 'propPohon', 'propPayung'],
    'v10-anjing-2.png': ['dogKids2', 'dogBapak', 'dogKurir', 'pof'],
    'v10-aksesori.png': ['accPeci', 'accBlangkon', 'accLele', 'accBaplang'],
    'v10-bos.png': ['bosKnalpot', 'bosParkir', 'bosHoreg', 'bosKlakson'],
    'v10-bos-muka.png': ['cutBosKnalpot', 'cutBosParkir', 'cutBosHoreg', 'cutBosKlakson'],
    # Karakter langka dari kejadian viral, dan pemeran kejadiannya.
    'v10-aneh-1.png': ['anehTroli', 'anehKereta', 'anehBan', 'anehBubur'],
    'v10-aneh-2.png': ['anehKursi', 'anehSendal', 'anehOdong', 'anehKardus'],
    'v10-tokoh-1.png': ['eggAduk', 'eggTakAduk', 'eggTukangBubur', 'eggKaryawan'],
    'v10-tokoh-2.png': ['eggBos', 'eggBapakPeci', 'eggPemudaSendal', 'eggMarbot'],
    'v10-tokoh-3.png': ['eggAbangOdong', 'eggIbuDaster', 'eggKurir', 'eggBapakCod'],
    'v10-muka-1.png': ['faceWarkop', 'facePosRonda', 'faceRumah', 'faceBengkel'],
    'v10-muka-2.png': ['faceKantor', 'faceApartemen', 'faceRukoKuning', 'faceHotel'],
    'v10-hiasan.png': ['propKucing', 'propAyam', 'propGapura', 'propKelapa'],
    'v10-emak.png': ['emakPanci', 'emakArisan', 'cutEmakPanci', 'cutEmakArisan'],
}
# Lebar kendaraannya di game (SIZE di src/core/traffic.ts). Gambar disimpan 2x lebih tajam.
WIDTH = {
    'bigThree': 112, 'loudPipe': 112, 'wheelie': 112, 'smoking': 112, 'phone': 112, 'wrongWay': 112, 'students': 112,
    'footPush': 214, 'parkedAngkot': 178, 'wildAngkot': 178, 'illegalParking': 184, 'pickup': 200, 'sedan': 184,
    'wildTow': 336, 'soundHoreg': 236, 'pejabat': 204, 'patwal': 112, 'moge1': 136, 'moge2': 136, 'mogeBoss': 136,
    'cargo': 112, 'ambulance': 190, 'sweeper': 112, 'couple': 112, 'tofuTruck': 200, 'dawetCart': 132, 'sateCart': 132,
    'coffeeBike': 112, 'pullCart': 132, 'motor': 112, 'goodsTruck': 200, 'pushBike': 214, 'emakBike': 140, 'emakStand': 140,
    'lollipop': 112, 'passenger': 112, 'vegCart': 132, 'safeTow': 336, 'sedanMerah': 184, 'sedanBiru': 184,
    'uTurn1': 184, 'uTurn2': 184, 'hitchhikeKids': 76, 'ped0': 48, 'ped1': 48, 'ped2': 48, 'ped3': 48, 'ped4': 48,
    'ped5': 48, 'ped6': 48,
    'heroIdle': 280, 'heroDash': 280, 'heroSlap': 280, 'heroSpin': 280, 'heroOops': 280, 'heroWhistle': 280,
    'heroPortrait': 200, 'heroCutin': 450, 'crowdPhone': 150, 'crowdKids': 150, 'crowdEs': 120, 'crowdSelfie': 150,
    'dogOjol': 300, 'dogEmak': 300, 'dogKantor': 300, 'dogKids': 300, 'crashBikes': 300, 'ibuPink': 160, 'ibuUngu': 160,
    'polisi': 90, 'smokeBonceng': 112, 'smokePemuda': 112, 'smokeOjol': 112, 'uTurnMotor': 112,
    'cutMurka': 450, 'cutTeriak': 450, 'cutDingin': 450, 'cutHaru': 450, 'cutEmak0': 450, 'cutEmak1': 450, 'cutEmak2': 450, 'cutEmak3': 450, 'heroRapi': 260, 'heroCaleg': 260, 'heroRonda': 260, 'heroSultan': 260, 'heroPijat': 260, 'heroRageIdle': 280, 'heroRageDash': 280, 'heroRageSlap': 280, 'ultiGajahTidur': 320, 'ultiGajah': 320, 'ultiSoang': 150, 'ultiSoangGalak': 150, 'ultiBapak0': 120, 'ultiBapak1': 120, 'ultiBapak2': 120, 'ultiKentongan': 100, 'ultiBaliho': 560, 'ultiTangan': 420, 'emakRT': 300, 'emakMurka': 180, 'faceIndoApril': 256, 'facePecelLele': 256, 'faceSepatu': 256, 'faceGangMasjid': 256, 'faceParkir': 256, 'faceRuko': 256, 'faceKelontong': 256, 'poleListrik': 360, 'spotSampah': 70, 'spotCoret': 70, 'spotPetasan': 70, 'spotOjol': 112, 'icon_jepit': 76, 'icon_wudu': 76, 'icon_kroak': 76, 'icon_terapi': 76, 'icon_refleksi': 76, 'icon_musala': 76, 'icon_kotak': 76, 'icon_gajah': 76, 'icon_batik': 76, 'icon_antiangin': 76, 'icon_singlet': 76, 'icon_kutang': 76, 'icon_partai': 76, 'icon_soang': 76, 'icon_peci': 76, 'icon_blangkon': 76, 'icon_gondrong': 76, 'icon_kumis': 76, 'icon_lele': 76, 'icon_baplang': 76, 'icon_panci': 76, 'icon_emak': 76, 'eggKreator': 160, 'eggPetugas': 160, 'eggPemotorUngu': 260, 'eggPenjaga': 160, 'eggIbuAntre': 160, 'eggPenerobos': 260, 'eggPedagang': 160, 'eggPemotorMerah': 260, 'ibuPinkSide': 160, 'ibuUnguSide': 160, 'dogIbu': 300, 'polisiSide': 160, 'propGerobak': 240, 'propPeti': 220, 'propPohon': 280, 'propPayung': 240, 'dogKids2': 300, 'dogBapak': 300, 'dogKurir': 300, 'pof': 300, 'accPeci': 200, 'accBlangkon': 200, 'accLele': 200, 'accBaplang': 200, 'emakPanci': 200, 'emakArisan': 360, 'cutEmakPanci': 450, 'cutEmakArisan': 450,
    'anehTroli': 220, 'anehKereta': 250, 'anehBan': 150, 'anehBubur': 280, 'anehKursi': 220, 'anehSendal': 260, 'anehOdong': 190, 'anehKardus': 290, 'eggAduk': 170, 'eggTakAduk': 130, 'eggTukangBubur': 150, 'eggKaryawan': 240, 'eggBos': 130, 'eggBapakPeci': 170, 'eggPemudaSendal': 100, 'eggMarbot': 120, 'eggAbangOdong': 150, 'eggIbuDaster': 90, 'eggKurir': 130, 'eggBapakCod': 110, 'faceWarkop': 256, 'facePosRonda': 256, 'faceRumah': 256, 'faceBengkel': 256, 'faceKantor': 256, 'faceApartemen': 256, 'faceRukoKuning': 256, 'faceHotel': 256, 'propKucing': 200, 'propAyam': 110, 'propGapura': 300, 'propKelapa': 200,
    'bosKnalpot': 400, 'bosParkir': 420, 'bosHoreg': 420, 'bosKlakson': 440, 'cutBosKnalpot': 450, 'cutBosParkir': 450, 'cutBosHoreg': 450, 'cutBosKlakson': 450,
}
# Pinggir rel, kereta, dan warga yang nongkrong.
SHEETS.update({
    'v10-rel-rumah.png': ['faceRelPetak', 'faceRelWarung', 'faceRelKontrakan', 'faceRelTembok'],
    'v10-rel-benda.png': ['relPos', 'relRambu', 'relJemuran', 'relKambing'],
    'v10-rel-orang.png': ['relIbu', 'relAnak', 'relBapak', 'relAsongan'],
    'v10-kereta.png': ['keretaLoko', 'keretaKomuter', 'keretaGerbong', 'keretaKrl'],
    'v10-nongkrong-1.png': ['wargaIbu', 'wargaBapak', 'wargaRemaja', 'wargaOjek'],
    'v10-nongkrong-2.png': ['wargaIbuHeboh', 'wargaBapakHeboh', 'wargaRemajaHeboh', 'wargaOjekHeboh'],
})
WIDTH.update(faceRelPetak=256, faceRelWarung=256, faceRelKontrakan=256, faceRelTembok=256, relPos=200, relRambu=110, relJemuran=240, relKambing=160,
             relIbu=90, relAnak=110, relBapak=90, relAsongan=110, keretaLoko=200, keretaKomuter=200, keretaGerbong=360, keretaKrl=360)
WIDTH.update({w + h: 170 for w in ('wargaIbu', 'wargaBapak', 'wargaRemaja', 'wargaOjek') for h in ('', 'Heboh')})
# Lembar ekspresi: tokoh yang sama dengan lembar aslinya, wajahnya marah atau kaget.
MOODS = ['v10-tokoh-1', 'v10-tokoh-2', 'v10-tokoh-3', 'v10-viral-1', 'v10-viral-2', 'v10-cekcok-2']
for base in MOODS:
    for mood in ('marah', 'kaget'):
        SHEETS[f'{base}-{mood}.png'] = [n + mood.capitalize() for n in SHEETS[base + '.png']]
SHEETS['v10-emosi.png'] = ['emoUrat', 'emoKeringat', 'emoKaget', 'emoAsap']
WIDTH.update(emoUrat=60, emoKeringat=60, emoKaget=60, emoAsap=60)
# Ikon tombol menu dan halaman Kontribusi.
SHEETS['v10-ikon-menu.png'] = ['menuLapak', 'menuTugas', 'menuBuku', 'menuPetunjuk', 'menuPembuat', 'menuKontribusi', 'menuIde', 'menuKolab', 'menuPiala']
WIDTH.update({n: 80 for n in SHEETS['v10-ikon-menu.png']})
QUALITY = 76
KEY = np.array([255, 0, 255], np.float32)
# Aturan game: semua gambar menghadap kanan. Yang di lembar aslinya menghadap kiri dibalik di sini.
FACE_LEFT = {'ibuUngu', 'spotOjol'}
SOLID = {'v10-bos.png', 'v10-bos-muka.png'}
CUT_FLOOR = {'spotSampah': 0.19, 'spotCoret': 0.19, 'spotPetasan': 0.19, 'spotOjol': 0.19}
# Sel yang dipakai utuh (tanpa latar magenta).
PANEL = {'faceRelPetak', 'faceRelWarung', 'faceRelKontrakan', 'faceRelTembok', 'cutMurka', 'cutTeriak', 'cutDingin', 'cutHaru', 'cutEmak0', 'cutEmak1', 'cutEmak2', 'cutEmak3',
         'faceIndoApril', 'facePecelLele', 'faceSepatu', 'faceGangMasjid', 'faceParkir', 'faceRuko', 'faceKelontong',
         'faceWarkop', 'facePosRonda', 'faceRumah', 'faceBengkel', 'faceKantor', 'faceApartemen', 'faceRukoKuning', 'faceHotel'}

def trim(cell):
    """Buang baris dan kolom tepi yang warnanya rata (celah antar sel, garis bingkai tipis)."""
    g = cell.mean(axis=2)
    keep_r = np.where(g.std(axis=1) > 10)[0]
    keep_c = np.where(g.std(axis=0) > 10)[0]
    if len(keep_r) < 10 or len(keep_c) < 10:
        return cell
    c = cell[keep_r[0]:keep_r[-1] + 1, keep_c[0]:keep_c[-1] + 1]
    m = 4  # sisa garis bingkai
    return c[m:-m, m:-m]

os.makedirs(OUT, exist_ok=True)
cut = {}
ONLY = os.environ.get('ONLY')
# Tidak dipakai game (sudah ada gambar penggantinya), jadi tidak disimpan.
UNUSED = {'dogIbuMarah', 'dogIbuKaget', 'emoAsap', 'dogEmak', 'dogKids', 'emakStand', 'ibuPink', 'ibuUngu', 'accPeci'}
for sheet, names in SHEETS.items():
    if ONLY and ONLY not in sheet:
        continue
    path = os.path.join(SRC, sheet)
    if not os.path.exists(path):
        print('lewat, tidak ada:', sheet)
        continue
    im = cv2.imread(path)[:, :, ::-1].astype(np.float32)
    h, w, _ = im.shape
    magenta = np.minimum(im[:, :, 0], im[:, :, 2]) - im[:, :, 1]
    alpha = np.clip((200 - magenta) / 120, 0, 1)  # 0 = latar, 1 = gambar
    if sheet in SOLID:
        # Ada benda merah muda: bagian yang jauh dari latar dianggap padat, jadi tidak ikut tembus pandang.
        near = cv2.dilate((magenta > 185).astype(np.uint8), np.ones((7, 7), np.uint8))
        alpha = np.where(near > 0, alpha, 1)
    solid = cv2.morphologyEx((alpha > 0.5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    cols = 3 if len(names) == 9 else 2
    rows = (len(names) + cols - 1) // cols
    for q, name in enumerate(names):
        if name is None or name in UNUSED:
            continue
        x0, x1 = (q % cols) * w // cols, (q % cols + 1) * w // cols
        y0, y1 = (q // cols) * h // rows, (q // cols + 1) * h // rows
        # Lembar anomali trotoar menggambar lantai trotoar di bawah kaki: dibuang, kakinya tetap utuh.
        y1 -= round((y1 - y0) * CUT_FLOOR.get(name, 0))
        if name in PANEL:
            # Gambar penuh satu sel (potret mata, tampak depan bangunan): dipotong kotak, pinggiran polos dibuang.
            img = Image.fromarray(trim(im[y0:y1, x0:x1]).astype(np.uint8), 'RGB')
            if name.startswith('faceRel'):
                img = img.crop((0, 0, img.width, round(img.height * 0.895)))  # buang gambar rel di bawahnya
            tw = WIDTH[name] * 2
            img = img.resize((tw, round(img.height * tw / img.width)), Image.LANCZOS)
            img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=QUALITY, method=6)
            print(name, img.size)
            continue
        keep = np.zeros_like(solid)
        for c in range(1, n):
            x, y, cw, ch, area = stats[c]
            if max(cw / w, ch / h) > 0.45 and (min(cw, ch) < 14 or area < 0.03 * cw * ch):
                continue  # garis pemisah antar sel
            if area > 150 and x0 <= x + cw / 2 < x1 and y0 <= y + ch / 2 < y1:
                keep[lab == c] = 1
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
        # Hanya isi sel ini (lembar campuran: gambar penuh di sel lain ikut tersambung).
        clip = np.zeros_like(keep)
        clip[y0:y1, x0:x1] = 1
        if not sheet.startswith(('flow-soleh', 'v10-ikon-menu')):
            keep *= clip
        if sheet == 'v10-aneh-2.png':
            # Sisa garis pemisah sel: buang serpihan yang jauh lebih kecil dari tokohnya.
            m, part = cv2.connectedComponentsWithStats(keep, 8)[1:3]
            big = part[1:, 4].max()
            keep *= np.isin(m, [i for i in range(1, len(part)) if part[i, 4] > big * 0.02]).astype(np.uint8)
        ys, xs = np.where(keep)
        bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        a = (alpha * keep)[by0:by1, bx0:bx1]
        safe = np.maximum(a, 1e-3)[:, :, None]
        rgb = np.clip((im[by0:by1, bx0:bx1] - (1 - safe) * KEY) / safe, 0, 255)
        img = Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA')
        if name in FACE_LEFT:
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        cut[name] = img
        base = name.removesuffix('Marah').removesuffix('Kaget')
        if name not in WIDTH:
            # Ekspresi: badannya disamakan besarnya dengan gambar biasa, dihitung dari luas tokohnya.
            plain = np.asarray(Image.open(os.path.join(OUT, base + '.webp')).convert('RGBA'))[:, :, 3]
            k = ((plain > 128).sum() / (np.asarray(img)[:, :, 3] > 128).sum()) ** 0.5
            tw = round(img.width * k)
        else:
            tw = WIDTH[name] * 2
        img = img.resize((tw, round(img.height * tw / img.width)), Image.LANCZOS)
        img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=QUALITY, method=6)
        print(name, img.size)


# Anak SD nyetop mobil bak: mobilnya dan anak-anaknya disusun seperti gambar lamanya
# (lebar 350: mobil di x 69..281, anak-anak di kanan depannya).
if 'pickup' in cut and 'hitchhikeKids' in cut:
    truck, kids = cut['pickup'], cut['hitchhikeKids']
    W = 700
    tw = round(212 / 350 * W)
    truck = truck.resize((tw, round(truck.height * tw / truck.width)), Image.LANCZOS)
    kh = round(truck.height * 0.95)
    kids = kids.resize((round(kids.width * kh / kids.height), kh), Image.LANCZOS)
    H = max(truck.height, kids.height)
    for name, parts in (('hitchhikeFree', [truck]), ('hitchhike', [truck, kids])):
        canvas = Image.new('RGBA', (W, H))
        canvas.alpha_composite(truck, (round(69 / 350 * W), H - truck.height))
        if len(parts) > 1:
            canvas.alpha_composite(kids, (W - kids.width, H - kids.height))
        canvas.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=QUALITY, method=6)
        print(name, canvas.size)
