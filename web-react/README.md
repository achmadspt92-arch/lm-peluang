# Lab Maya 3D Matematika — Peluang Kejadian (Versi Web React)

Folder `web-react/` ini adalah paket proyek **React + Vite** yang siap diunggah ke repositori GitHub khusus web dan dihubungkan langsung ke **Vercel**.

## Cara Mengunggah ke GitHub & Menghubungkan ke Vercel

1. **Buat repositori GitHub baru** (misalnya `lab-peluang-3d-web`).
2. **Unggah isi folder `web-react/`** (bukan folder induk Android) ke repositori tersebut:
   ```bash
   cd web-react
   git init
   git add .
   git commit -m "Initial commit: Lab Peluang 3D React"
   git branch -M main
   git remote add origin https://github.com/<username>/lab-peluang-3d-web.git
   git push -u origin main
   ```
3. **Hubungkan ke Vercel**:
   - Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repositori GitHub `lab-peluang-3d-web`.
   - Framework Preset otomatis terdeteksi sebagai **Vite** (`npm run build`, output `dist`, sesuai `vercel.json`).
   - Klik **Deploy**.

## Menjalankan Lokal (Opsional)
```bash
npm install
npm run dev
```
