// Fungsi menghitung total harga otomatis
function hitungTotal() {
    try {
        const beratInput = document.getElementById('input-berat');
        if (!beratInput) return;
        
        const berat = parseFloat(beratInput.value) || 0;

        // Ambil harga master jika ada, jika tidak pakai default
        const master = JSON.parse(localStorage.getItem('masterHarga')) || {
            cuciSetrika: 7000, cuciReguler: 5000, express: 10000,
            pGreentea: 0, pMolto: 1000, pSakura: 1000
        };

        // 2. Ambil Harga Layanan
        const layananSelect = document.getElementById('select-layanan');
        let hargaPerKg = 0;
        if (layananSelect.value === 'cuci-setrika') hargaPerKg = master.cuciSetrika;
        else if (layananSelect.value === 'cuci-reguler') hargaPerKg = master.cuciReguler;
        else if (layananSelect.value === 'express') hargaPerKg = master.express;

        // 3. Ambil Biaya Parfum
        const parfumSelect = document.getElementById('select-parfum');
        let biayaParfum = 0;
        let namaParfum = 'Green Tea';
        if (parfumSelect.value === 'greentea') {
            biayaParfum = master.pGreentea;
            namaParfum = master.pGreentea > 0 ? `Green Tea (+Rp ${master.pGreentea})` : 'Green Tea';
        } else if (parfumSelect.value === 'molto') {
            biayaParfum = master.pMolto;
            namaParfum = `Molto (+Rp ${master.pMolto.toLocaleString()})`;
        } else if (parfumSelect.value === 'sakura') {
            biayaParfum = master.pSakura;
            namaParfum = `Sakura (+Rp ${master.pSakura.toLocaleString()})`;
        }

        const diskonInput = document.getElementById('input-diskon');
        const diskonPersen = parseFloat(diskonInput.value) || 0;

        const subtotal = (berat * hargaPerKg) + (berat * biayaParfum);
        const potongan = (subtotal * diskonPersen) / 100;
        const totalAkhir = subtotal - potongan;

        document.getElementById('ringkasan-berat').innerText = berat + ' kg';
        document.getElementById('ringkasan-harga').innerText = 'Rp ' + hargaPerKg.toLocaleString();
        document.getElementById('ringkasan-parfum').innerText = namaParfum;
        document.getElementById('ringkasan-total').innerText = 'Rp ' + Math.round(totalAkhir).toLocaleString();

        const tglMasukInput = document.getElementById('input-tgl-masuk');
        const tglSelesaiInput = document.getElementById('input-tgl-selesai');
        const opsiFormat = { day: 'numeric', month: 'short', year: 'numeric' };

        if (tglMasukInput && tglMasukInput.value) {
            document.getElementById('ringkasan-masuk').innerText = new Date(tglMasukInput.value).toLocaleDateString('id-ID', opsiFormat);
        }
        if (tglSelesaiInput && tglSelesaiInput.value) {
            document.getElementById('ringkasan-selesai').innerText = new Date(tglSelesaiInput.value).toLocaleDateString('id-ID', opsiFormat);
        }
    } catch (e) {}
}

// Fungsi menyimpan data ke Struk DAN ke Daftar Order
function simpanDanCetak() {
    const nama = document.querySelector('input[placeholder*="Andri"]').value || 'Pelanggan';
    const berat = document.getElementById('input-berat').value || 0;
    const layananSelect = document.getElementById('select-layanan');
    const layanan = layananSelect.options[layananSelect.selectedIndex].text;
    const parfumSelect = document.getElementById('select-parfum');
    const parfum = parfumSelect.options[parfumSelect.selectedIndex].text;
    const tglMasuk = document.getElementById('input-tgl-masuk').value;
    const tglSelesai = document.getElementById('input-tgl-selesai').value;
    const catatan = document.querySelector('textarea').value || '-';
    const total = document.getElementById('ringkasan-total').innerText;
    const hargaPerKg = document.getElementById('ringkasan-harga').innerText;

    const noNota = '#ORD-' + Math.floor(1000 + Math.random() * 9000);

    const dataOrder = {
        noNota: noNota,
        nama: nama,
        berat: berat,
        layanan: layanan,
        parfum: parfum,
        masuk: tglMasuk,
        selesai: tglSelesai,
        catatan: catatan,
        total: total,
        hargaPerKg: hargaPerKg,
        status: 'Proses Cuci'
    };

    // 1. Simpan untuk struk
    localStorage.setItem('strukTerakhir', JSON.stringify(dataOrder));

    // 2. Simpan ke daftar riwayat order
    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    daftar.unshift(dataOrder);
    localStorage.setItem('daftarOrder', JSON.stringify(daftar));

    // Pindah ke halaman struk
    window.location.href = 'cetak-struk.html';
}

// Fungsi memuat data ke tabel Daftar Order
function muatDaftarOrder() {
    const tbody = document.getElementById('tbody-order');
    if (!tbody) return;

    const daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    tbody.innerHTML = '';

    if (daftar.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px;">Belum ada order tersimpan.</td></tr>`;
        return;
    }

    daftar.forEach((item, index) => {
        let badgeClass = 'badge-warning';
        if (item.status === 'Selesai') badgeClass = 'badge-success';
        else if (item.status === 'Diambil') badgeClass = 'badge-secondary';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="text-bold">${item.noNota}</td>
            <td>${item.nama}</td>
            <td>${item.layanan} (${item.berat}kg)</td>
            <td>${item.masuk}</td>
            <td>${item.total}</td>
            <td><span class="badge ${badgeClass}" style="cursor:pointer;" onclick="ubahStatus(${index})">${item.status}</span></td>
            <td><a href="cetak-struk.html" onclick="siapkanStruk(${index})" style="color:#1e3c72; text-decoration:none; font-weight:bold;">Cetak</a></td>
        `;
        tbody.appendChild(tr);
    });
}

// Fungsi mengubah status order saat diklik
function ubahStatus(index) {
    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    if (daftar[index].status === 'Proses Cuci') {
        daftar[index].status = 'Selesai';
    } else if (daftar[index].status === 'Selesai') {
        daftar[index].status = 'Diambil';
    } else {
        daftar[index].status = 'Proses Cuci';
    }
    localStorage.setItem('daftarOrder', JSON.stringify(daftar));
    muatDaftarOrder();
}

// Fungsi mencetak ulang struk dari daftar
function siapkanStruk(index) {
    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    if (daftar[index]) {
        localStorage.setItem('strukTerakhir', JSON.stringify(daftar[index]));
    }
}

// Fungsi memperbarui data di Dashboard
function muatDashboard() {
    const daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    const totalOrder = daftar.length;
    
    let totalPendapatan = 0;
    let diproses = 0;

    daftar.forEach(item => {
        const angka = parseInt(item.total.replace(/[^0-9]/g, '')) || 0;
        totalPendapatan += angka;
        if (item.status === 'Proses Cuci') diproses++;
    });

    const elTotalOrder = document.getElementById('dash-total-order');
    const elPendapatan = document.getElementById('dash-pendapatan');
    const elDiproses = document.getElementById('dash-diproses');

    if (elTotalOrder) elTotalOrder.innerText = totalOrder;
    if (elPendapatan) elPendapatan.innerText = 'Rp ' + totalPendapatan.toLocaleString();
    if (elDiproses) elDiproses.innerText = diproses + ' cucian';
}

// Jalankan saat halaman dimuat
window.onload = function() {
    if (document.getElementById('input-berat')) hitungTotal();
    if (document.getElementById('tbody-order')) muatDaftarOrder();
    if (document.getElementById('dash-total-order')) muatDashboard();
};