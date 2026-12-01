function hitungTotal() {
    try {
        // 1. Ambil Berat
        const beratInput = document.getElementById('input-berat');
        const berat = parseFloat(beratInput.value) || 0;

        // 2. Ambil Harga Layanan
        const layananSelect = document.getElementById('select-layanan');
        let hargaPerKg = 0;
        if (layananSelect.value === 'cuci-setrika') {
            hargaPerKg = 7000;
        } else if (layananSelect.value === 'cuci-reguler') {
            hargaPerKg = 5000;
        } else if (layananSelect.value === 'express') {
            hargaPerKg = 10000;
        }

        // 3. Ambil Biaya Parfum
        const parfumSelect = document.getElementById('select-parfum');
        let biayaParfum = 0;
        let namaParfum = 'Green Tea';
        
        if (parfumSelect.value === 'molto') {
            biayaParfum = 1000;
            namaParfum = 'Molto (+Rp 1.000)';
        } else if (parfumSelect.value === 'sakura') {
            biayaParfum = 1000;
            namaParfum = 'Sakura (+Rp 1.000)';
        }

        // 4. Ambil Diskon
        const diskonInput = document.getElementById('input-diskon');
        const diskonPersen = parseFloat(diskonInput.value) || 0;

        // 5. Hitung Subtotal & Total Akhir
        const subtotal = (berat * hargaPerKg) + (berat * biayaParfum);
        const potongan = (subtotal * diskonPersen) / 100;
        const totalAkhir = subtotal - potongan;

        // 6. Tampilkan ke Ringkasan
        const elBerat = document.getElementById('ringkasan-berat');
        const elHarga = document.getElementById('ringkasan-harga');
        const elParfum = document.getElementById('ringkasan-parfum');
        const elTotal = document.getElementById('ringkasan-total');

        if (elBerat) elBerat.innerText = berat + ' kg';
        if (elHarga) elHarga.innerText = 'Rp ' + hargaPerKg.toLocaleString();
        if (elParfum) elParfum.innerText = namaParfum;
        if (elTotal) elTotal.innerText = 'Rp ' + Math.round(totalAkhir).toLocaleString();

        // 7. Format dan Tampilkan Tanggal
        const tglMasukInput = document.getElementById('input-tgl-masuk');
        const tglSelesaiInput = document.getElementById('input-tgl-selesai');
        
        const opsiFormat = { day: 'numeric', month: 'short', year: 'numeric' };

        if (tglMasukInput && tglMasukInput.value) {
            const dMasuk = new Date(tglMasukInput.value);
            const elMasuk = document.getElementById('ringkasan-masuk');
            if (elMasuk) elMasuk.innerText = dMasuk.toLocaleDateString('id-ID', opsiFormat);
        }
        
        if (tglSelesaiInput && tglSelesaiInput.value) {
            const dSelesai = new Date(tglSelesaiInput.value);
            const elSelesai = document.getElementById('ringkasan-selesai');
            if (elSelesai) elSelesai.innerText = dSelesai.toLocaleDateString('id-ID', opsiFormat);
        }

    } catch (error) {
        console.error("Error pada hitungTotal:", error);
    }
}

// Jalankan perhitungan pertama kali saat halaman selesai dimuat
window.onload = function() {
    hitungTotal();
};

// Fungsi menyimpan data ke localStorage dan pindah ke halaman struk
function simpanDanCetak() {
    // Ambil data dari form
    const nama = document.querySelector('input[placeholder*="Andri"]').value || 'Pelanggan';
    const berat = document.getElementById('input-berat').value || 0;
    const layanan = document.getElementById('select-layanan').options[document.getElementById('select-layanan').selectedIndex].text;
    const parfum = document.getElementById('select-parfum').options[document.getElementById('select-parfum').selectedIndex].text;
    const tglMasuk = document.getElementById('input-tgl-masuk').value;
    const tglSelesai = document.getElementById('input-tgl-selesai').value;
    const catatan = document.querySelector('textarea').value || '-';
    const total = document.getElementById('ringkasan-total').innerText;

    // Buat objek data
    const dataOrder = {
        noNota: '#ORD-' + Math.floor(1000 + Math.random() * 9000),
        nama: nama,
        berat: berat,
        layanan: layanan,
        parfum: parfum,
        masuk: tglMasuk,
        selesai: tglSelesai,
        catatan: catatan,
        total: total,
        hargaPerKg: document.getElementById('ringkasan-harga').innerText
    };

    // Simpan ke memori browser
    localStorage.setItem('strukTerakhir', JSON.stringify(dataOrder));

    // Pindah halaman
    window.location.href = 'cetak-struk.html';
}