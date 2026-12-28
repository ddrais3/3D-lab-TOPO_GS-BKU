# Peta terminal baterai sampai VSAT

Status: rancangan jaringan listrik berdasarkan wiring visual TOPO-SPDU.html dan penjelasan pengguna. Belum terhubung ke pembacaan multimeter.

## Acuan
- Sumber baterai 24 sel seri: 50,0 V DC sementara.
- BAT_POS = 0 V sebagai referensi lokal, BAT_NEG = -50 V. Referensi ini bukan pernyataan ikatan ke grounding.
- Pembacaan = potensial probe merah dikurangi potensial probe hitam.
- Kabel tetap menyatukan dua terminal. MCB/kontaktor hanya menyatukan terminal jika kontak tertutup.
- Sisi sumber BPNC berada di bawah; sisi sumber MCB 4A berada di atas.
- Titik tanpa hubungan ke sumber ditandai mengambang, bukan otomatis 0 V.
- Jalur PV/SCC belum dimasukkan sebagai sumber kedua dalam tahap ini.

## Sambungan utama
| Dari | Ke | Jenis/status |
|---|---|---|
| BAT_POS | TB1 BPNC positif | Kabel baterai; identitas ujung berdasarkan polaritas, bukan urutan nomor sel |
| BAT_NEG | TB1 BPNC negatif | Kabel baterai |
| TB1 BPNC positif | BPNC DC1 bawah | Jalur sumber positif |
| TB1 BPNC negatif | BPNC DC2 bawah | Jalur sumber negatif |
| BPNC DC1 bawah | BPNC DC1 atas | Kontak MCB; bpncState.mcb125LeftOn |
| BPNC DC2 bawah | BPNC DC2 atas | Kontak MCB; bpncState.mcb125RightOn |
| BPNC DC1 atas | Busbar SPDU positif | PWR-BPNC-SPDU-POS |
| BPNC DC2 atas | Busbar SPDU negatif | PWR-BPNC-SPDU-NEG |
| Busbar positif | TB3 SPDU positif daya | wireTb3BusPos; pisahkan dari pole positif kontrol setelah MCB 2A |
| Busbar negatif | TB3 SPDU negatif | wireTb3BusNeg |
| TB3 positif daya | Kontaktor VSAT 2T1 | wireVsatTb3Pos |
| TB3 negatif | Kontaktor VSAT 6T3 | wireVsatTb3Neg |
| Kontaktor VSAT 2T1 | Kontaktor VSAT 1L1 | Kontak positif, mengikuti kontaktor VSAT |
| Kontaktor VSAT 6T3 | Kontaktor VSAT 5L3 | Kontak negatif, mengikuti kontaktor VSAT |
| Kontaktor VSAT 1L1 | UK10 SPDU VSAT positif | wireVsat1L1ToUkPos |
| Kontaktor VSAT 5L3 | TB6 LVD pin 4 | wireVsat5L3Tb6Pin4 |
| TB6 LVD pin 4 | TB6 LVD pin 3 | Dikonfirmasi pengguna: sensor arus, drop tegangan ideal 0 V saat utuh |
| TB6 LVD pin 3 | UK10 SPDU VSAT negatif | wireTb6VsatToUk |
| UK10 SPDU VSAT negatif | MCB 4A atas | PWR-MCB-SPDU-1, hitam |
| UK10 SPDU VSAT positif | UK10 box MCB sisi sumber | PWR-MCB-SPDU-2, merah |
| MCB 4A atas | MCB 4A bawah | Kontak MCB; vsatMcbFeedSource.userData.getOn() |
| UK10 box MCB sisi sumber | UK10 box MCB sisi keluar | Terminal yang sama; sambungan tetap |
| MCB 4A bawah | Terminal rak VSAT -48V | PWR-VSAT-FEED-0 |
| UK10 box MCB sisi keluar | Terminal rak VSAT +0V | PWR-VSAT-FEED-1 |
| Terminal rak VSAT pasangan +/- | Modem Hughes | PWR-HUGHES-NEG48/POS0, cabang paralel |
| Terminal rak VSAT pasangan +/- | DC input router | PWR-RTR-VSAT-LEAD-NEG48/POS0, cabang paralel |
| Terminal rak VSAT pasangan +/- | Fan | PWR-FAN-VSAT-NEG48/POS0, cabang paralel |

## Cabang kontrol (terpisah dari kontak daya VSAT)
Busbar positif → MCB 2A bawah → MCB 2A atas → pole kontrol TB3 → converter 48/12 V.
Busbar negatif → TB3 negatif → return converter.
Output 12 V menyuplai cabang Raspberry Pi sesuai keterangan pengguna; penurun 12/5 V di board menyuplai switch TOPO.
Board LVD mengendalikan kontaktor; kehilangan suplai board membuka kontaktor VSAT dan BTS.
Pemetaan nomor pole TB3 dan catu internal board harus diperiksa sebelum dipakai sebagai node pengukuran rinci.

## Kasus pengukuran wajib
| Kondisi | Merah | Hitam | Hasil |
|---|---|---|---|
| Kedua MCB BPNC ON | DC1 bawah | DC2 atas | +50 V |
| Kedua MCB BPNC ON | DC1 atas | DC2 bawah | +50 V |
| DC1 OFF, DC2 ON | DC1 bawah | DC2 atas | +50 V |
| DC1 ON, DC2 OFF | DC1 atas | DC2 bawah | +50 V |
| Kedua MCB OFF | DC1 bawah | DC2 bawah | +50 V |
| MCB yang diuji ON | Atas pole tersebut | Bawah pole tersebut | 0 V |
| Probe ditukar pada pasangan bertegangan | Titik negatif | Titik positif | -50 V |
| Salah satu titik mengambang | Sesuai titik | Sesuai titik | Tidak terdefinisi |

## Batas interpretasi
Beban harus mempunyai model tersendiri jika ingin menentukan potensial keluaran saat satu pole terputus. Beban bukan sambungan kawat ideal. Jangan membuat kedua kutub sumber tersambung langsung lewat perangkat.
Geometri kabel dan warna marker bukan sumber kebenaran konektivitas. Titik ukur perlu ID terminal tersendiri.

## Berikutnya
Verifikasi penghubung TB6 pin 4–3 dan pole TB3. Setelah itu implementasikan graf terminal beserta uji kasus di atas, lalu hubungkan UI probe ke node graf. BTS diperluas setelah jalur VSAT tervalidasi.


## Audit implementasi terbaru
35 node jalur baterai–VSAT dipakai oleh solver. TB3 daya positif, negatif, dan keluaran MCB 2A dipisahkan. UI memakai satu pemetaan ID terminal. Titik anonim tidak dianggap otomatis 0 V.
Validasi: 20 kasus acuan, 256 kombinasi status, 313.600 pasangan probe dan pembalikan polaritas. Skrip uji: tests/meter-circuit.cjs.
Belum ada model impedansi beban atau sumber PV kedua; titik terisolasi antarjaringan tetap tidak terdefinisi. Visual penempatan marker belum diverifikasi di browser.


## Ekstensi BTS
TB3 → kontaktor BTS 2T1/6T3 → kontak 1L1/5L3 → UK10 BTS+ dan sensor TB6 pin 6–5 → UK10 BTS− → MCB 10A atas/bawah dan UK10 box BTS+ → BTS_P/BTS_N. Sensor diperlakukan sebagai jalur utuh dengan drop ideal 0 V, paralel dengan model VSAT.
Pemicu LVD bersama mengaktifkan kedua kontaktor; MCB 4A dan 10A memutus cabang masing-masing secara independen.
Beban BTS dimodelkan pada keluaran distribusi box MCB, karena terminal perangkat BTS fisik dan kabel akhir belum lengkap di model.
Validasi: 48 node, 30 kasus acuan, 512 kombinasi status, 1.179.648 pasangan probe.
