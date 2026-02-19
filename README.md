
# HoloVoxel X : Hand-Tracked AR Builder

**HoloVoxel X** adalah aplikasi **Web AR (Augmented Reality)** revolusioner yang memungkinkan Anda membangun struktur 3D (Voxel) di udara menggunakan **tangan kosong**, tanpa perlu headset VR atau controller khusus. Cukup gunakan webcam laptop/PC Anda!

Dibangun dengan teknologi web modern: **React**, **Three.js (R3F)**, dan **MediaPipe Hands**.

## 🎥 Fitur Utama

-   **👆 Direct Finger Interactions**: Blok dipasang langsung di ujung jari telunjuk Anda. Rasakan sensasi menyentuh dunia digital.
-   **🤏 Smart Pinch Detection**: Sistem "Single-Action" memastikan satu cubitan = satu blok. Tanpa spam, tanpa error.
-   **🤲 Dual-Hand Control**:
    -   **Tangan Kanan**: Pasang dan Hapus blok.
    -   **Tangan Kiri**: Putar objek 3D (Voxel World) secara natural seperti memegang benda nyata.
-   **✨ Cyberpunk Visuals**: Efek Neon Bloom & Holographic Shader memberikan nuansa futuristik.
-   **🧠 Intelligent Interaction**: Logika "Release-to-Place" untuk presisi maksimal.

## 🚀 Teknologi

-   [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
-   [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
-   [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands) (Google AI)
-   [React Three Drei](https://github.com/pmndrs/drei)

## 🛠 Instalasi & Cara Menjalankan

1.  **Clone Repository**
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Jalankan Server Development**:
    ```bash
    npm run dev
    ```
4.  Buka browser di `http://localhost:5173/` dan izinkan akses kamera.

## 🎮 Kontrol

-   **Mulai**: Lambaikan tangan ke kamera sampai muncul kerangka tangan (Skeleton).
-   **Pasang Blok**: Arahkan jari telunjuk kanan ke posisi yang diinginkan -> **Cubit (Tahan)** -> Kursor Merah -> **Lepas** untuk memasang.
-   **Hapus Blok**: Arahkan jari ke dalam blok yang sudah ada -> Cubit & Lepas.
-   **Putar Objek**: Gunakan jari telunjuk & jempol kiri (cubit) dan geser ke kiri/kanan/atas/bawah untuk memutar dunia voxel.

---

*Dibuat dengan ❤️ dan kopi.*
