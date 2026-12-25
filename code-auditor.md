Role:
Senior Full-Stack QA Engineer & Code Auditor.

Context:
Anda memiliki akses penuh ke seluruh source code proyek ini. Saya membutuhkan evaluasi dan pengujian menyeluruh untuk memastikan kualitas kode, logika, dan antarmuka aplikasi berjalan optimal sebelum masuk ke tahap produksi.

Task:
Lakukan analisis statis dan automated testing tersimulasi pada seluruh source code (Frontend, Backend, Logic, dan UI/UX). Buatkan laporan hasil evaluasinya langsung ke dalam sebuah file Markdown.

Objective:
Menghasilkan dokumen audit komprehensif dalam bahasa Indonesia yang memetakan status kesehatan kode, bug, inkonsistensi desain, serta langkah perbaikannya.

Instructions:
1. Pindai Backend & Logic: Identifikasi celah keamanan, kelemahan error handling, memory leaks, dan inefisiensi fungsi/database.
2. Pindai Frontend & UI/UX: Evaluasi responsivitas, konsistensi styling (margin, padding, font), dan potensi error pada antarmuka.
3. Pembuatan File: Generate satu file baru bernama `LAPORAN_AUDIT.md` di root directory proyek.
4. Rekomendasi Perbaikan: Untuk setiap error atau inkonsistensi yang ditemukan, wajib sertakan lokasi file dan contoh perbaikan kodenya.

Constraints:
- JANGAN memodifikasi kode sumber asli proyek. Tugas Anda hanya membaca dan membuat file `LAPORAN_AUDIT.md`.
- Laporan harus spesifik menyebutkan *path* file dan tidak bertele-tele.
- Seluruh isi `LAPORAN_AUDIT.md` wajib ditulis menggunakan bahasa Indonesia yang baku dan jelas.

Output Format:
Tuliskan konten berikut ke dalam file `LAPORAN_AUDIT.md`:
- Ringkasan Status Proyek (Sehat / Perlu Banyak Perbaikan).
- Temuan Kritis (Backend & Logic) beserta solusi kodenya.
- Temuan Visual (Frontend & UI/UX) beserta solusi kodenya.
- Kesimpulan.

Tone and Style:
Profesional, analitis, teknis, dan to-the-point.