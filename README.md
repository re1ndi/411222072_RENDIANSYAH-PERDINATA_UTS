# Nusantara Flix - Media Management API

API sederhana untuk platform streaming Nusantara Flix yang menangani manajemen data media (film dan series).

## Persyaratan

- Node.js
- MySQL (XAMPP)
- NPM

## Setup Database

1. Pastikan MySQL server (XAMPP) sudah berjalan
2. Buka phpMyAdmin atau MySQL client
3. Jalankan script SQL yang ada di file `database.sql`

## Instalasi

1. Install dependensi yang diperlukan:
```bash
npm install
```

2. Jalankan server:
```bash
node index.js
```

Server akan berjalan di `http://localhost:3000`

## Endpoint API

### Update Data Media
- **URL**: `/media/:id_media`
- **Method**: PUT
- **URL Params**: 
  - id_media: ID media yang akan diupdate
- **Body**:
```json
{
    "judul": "Nama Media",
    "tahun_rilis": 2024,
    "genre": "Genre Media"
}
```
- **Response Success**:
```json
{
    "message": "Data media berhasil diperbarui",
    "data": {
        "id_media": 1,
        "judul": "Nama Media",
        "tahun_rilis": 2024,
        "genre": "Genre Media"
    }
}
```
- **Response Error**:
  - 404: Media tidak ditemukan
  - 400: Data tidak lengkap
  - 500: Kesalahan Server

### Get All Media
- **URL**: `/media`
- **Method**: GET
- **Response**: List semua media

### Get Single Media
- **URL**: `/media/:id_media`
- **Method**: GET
- **Response**: Detail media berdasarkan ID

## Testing

Untuk menguji koneksi database:
GET `http://localhost:3000/test-connection`