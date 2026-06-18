const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "db_sekolah"
});

db.connect((err) => {
    if (err) {
        console.error("Database Tidak Terhubung! " + err);
        return;
    }
    console.log("Terhubung ke MySQL!");
});

// 1. GET ALL Siswa
app.get('/siswa', (req, res) => {
    db.query("SELECT * FROM siswa", (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 2. Post Siswa (Tambah Data)
app.post('/siswa', (req, res) => {
    const {nama, kelas, nis} = req.body;
    const sql = "INSERT INTO siswa (nama, kelas, nis) VALUES (?, ?, ?)";
    db.query(sql, [nama, kelas, nis], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json({ message : "Data masuk!", id: results.insertId });
    });
});

// 3. Update Siswa (Ubah Data)
app.put("/siswa/:id", (req, res) => {
    const { id } = req.params;
    const { nama, kelas, nis } = req.body;
    const sql = "UPDATE siswa SET nama=?, kelas=?, nis=? WHERE id=?";
    db.query(sql, [nama, kelas, nis, id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Data berhasil diupdate!" });
    });
});

// 4. Delete Siswa
app.delete('/siswa/:id', (req, res) => {
    const {id} = req.params;
    db.query("DELETE FROM siswa WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Data dihapus!" });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});

// Get Jenis Catatan Berdasarkan Tipe (pelanggaran/prestasi)
app.get("/jenis_catatan/:tipe", (req, res) => {
    const { tipe } = req.params; // Mengambil parameter tipe dari URL [cite: 178, 180]
    const sql = "SELECT * FROM jenis_catatan WHERE tipe = ?"; // Query mencari berdasarkan tipe [cite: 183]
    
    db.query(sql, [tipe], (err, results) => {
        if (err) return res.status(500).send(err); // Handle error [cite: 188]
        res.json(results); // Kirim hasil dalam format JSON [cite: 188]
    });
});

// 1. Endpoint Login Guru
app.post("/login", (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM guru WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length > 0) {
            res.json({ message: "Login Berhasil", guru: results[0] });
        } else {
            res.status(401).json({ message: "Email atau Password Salah" });
        }
    });
});

// 2. Endpoint Simpan Catatan Siswa (Pelanggaran/Prestasi)
app.post("/catatan_siswa", (req, res) => {
    const { id_guru, id_siswa, id_jenis, tanggal, keterangan } = req.body;
    const sql = "INSERT INTO catatan_siswa (id_guru, id_siswa, id_jenis, tanggal, keterangan) VALUES (?, ?, ?, ?, ?)"; 
    db.query(sql, [id_guru, id_siswa, id_jenis, tanggal, keterangan], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Catatan berhasil disimpan!" });
    });
});