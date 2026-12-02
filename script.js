// 1. PINDAH KE PALING ATAS AGAR SELALU BISA DIAKSES
function cekAksesOwner(urlTujuan) {
    const pin = prompt("🔒 AREA KHUSUS OWNER\nMasukkan PIN Akses (Default: 1234):");
    if (pin === "1234") {
        window.location.href = urlTujuan;
    } else if (pin !== null) {
        alert("PIN Salah! Akses ditolak.");
    }
}

// --- DATA MASTER DINAMIS (LAYANAN & PARFUM) ---
function getMasterLayanan() {
    let data = JSON.parse(localStorage.getItem('masterLayanan'));
    if (!data) {
        data = [
            { id: 'cuci-setrika', nama: 'Cuci + Setrika Reguler', harga: 7000, satuan: 'kg' },
            { id: 'cuci-reguler', nama: 'Cuci Lipat (Tanpa Setrika)', harga: 5000, satuan: 'kg' },
            { id: 'express', nama: 'Layanan Express 6 Jam', harga: 10000, satuan: 'kg' },
            { id: 'cuci-sepatu', nama: 'Cuci Sepatu Premium', harga: 35000, satuan: 'pasang' }
        ];
        localStorage.setItem('masterLayanan', JSON.stringify(data));
    }
    return data;
}

function getMasterParfum() {
    let data = JSON.parse(localStorage.getItem('masterParfum'));
    if (!data) {
        data = [
            { id: 'greentea', nama: 'Green Tea', biaya: 0 },
            { id: 'molto', nama: 'Molto Blue', biaya: 1000 },
            { id: 'sakura', nama: 'Sakura Blossom', biaya: 1000 },
            { id: 'vanilla', nama: 'Vanilla Sweet', biaya: 1500 }
        ];
        localStorage.setItem('masterParfum', JSON.stringify(data));
    }
    return data;
}

function muatDropdownOrderBaru() {
    const selectLayanan = document.getElementById('select-layanan');
    const selectParfum = document.getElementById('select-parfum');
    
    if (selectLayanan) {
        const layanan = getMasterLayanan();
        selectLayanan.innerHTML = '';
        layanan.forEach(l => {
            selectLayanan.innerHTML += `<option value="${l.id}" data-harga="${l.harga}" data-satuan="${l.satuan}">${l.nama} (Rp ${l.harga.toLocaleString()}/${l.satuan})</option>`;
        });
    }

    if (selectParfum) {
        const parfum = getMasterParfum();
        selectParfum.innerHTML = '';
        parfum.forEach(p => {
            const ketBiaya = p.biaya > 0 ? `(+Rp ${p.biaya.toLocaleString()})` : '(Gratis)';
            selectParfum.innerHTML += `<option value="${p.id}" data-biaya="${p.biaya}">${p.nama} ${ketBiaya}</option>`;
        });
    }
}

function hitungTotal() {
    try {
        const beratInput = document.getElementById('input-berat');
        if (!beratInput) return;
        
        const berat = parseFloat(beratInput.value) || 0;

        const selectLayanan = document.getElementById('select-layanan');
        const optLayanan = selectLayanan.options[selectLayanan.selectedIndex];
        const hargaPerKg = parseFloat(optLayanan.dataset.harga) || 0;
        const satuan = optLayanan.dataset.satuan || 'kg';

        const selectParfum = document.getElementById('select-parfum');
        const optParfum = selectParfum.options[selectParfum.selectedIndex];
        const biayaParfum = parseFloat(optParfum.dataset.biaya) || 0;
        const namaParfum = optParfum.text;

        const diskonInput = document.getElementById('input-diskon');
        const diskonPersen = parseFloat(diskonInput.value) || 0;

        const subtotal = (berat * hargaPerKg) + (berat * biayaParfum);
        const potongan = (subtotal * diskonPersen) / 100;
        const totalAkhir = subtotal - potongan;

        document.getElementById('ringkasan-berat').innerText = berat + ' ' + satuan;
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

function formatNomorWA(nomor) {
    if (!nomor) return '';
    let bersih = nomor.replace(/[^0-9]/g, '');
    if (bersih.startsWith('0')) {
        bersih = '62' + bersih.substring(1);
    }
    return bersih;
}

function simpanDanCetak() {
    const nama = document.getElementById('input-nama-pelanggan').value.trim() || 'Pelanggan';
    const telp = document.getElementById('input-telp-pelanggan').value.trim() || '-';
    const berat = document.getElementById('input-berat').value || 0;
    
    const selectLayanan = document.getElementById('select-layanan');
    const optLayanan = selectLayanan.options[selectLayanan.selectedIndex];
    const layanan = optLayanan.text.split(' (Rp')[0];
    
    const selectParfum = document.getElementById('select-parfum');
    const parfum = selectParfum.options[selectParfum.selectedIndex].text;
    
    const tglMasuk = document.getElementById('input-tgl-masuk').value;
    const tglSelesai = document.getElementById('input-tgl-selesai').value;
    const catatan = document.querySelector('textarea').value || '-';
    const total = document.getElementById('ringkasan-total').innerText;
    const hargaPerKg = document.getElementById('ringkasan-harga').innerText;
    
    const kasirLogin = localStorage.getItem('namaKasirAktif') || 'Siti';
    const noNota = '#ORD-' + Math.floor(1000 + Math.random() * 9000);

    const dataOrder = {
        noNota: noNota,
        nama: nama,
        telp: telp,
        berat: berat + ' ' + (optLayanan.dataset.satuan || 'kg'),
        layanan: layanan,
        parfum: parfum,
        masuk: tglMasuk,
        selesai: tglSelesai,
        catatan: catatan,
        total: total,
        hargaPerKg: hargaPerKg,
        status: 'Proses Cuci',
        sudahWA: false,
        kasir: kasirLogin
    };

    let daftarPelanggan = JSON.parse(localStorage.getItem('daftarPelanggan')) || [];
    const sudahAda = daftarPelanggan.some(p => p.nama.toLowerCase() === nama.toLowerCase());
    if (!sudahAda) {
        daftarPelanggan.unshift({
            id: 'PLG-' + Math.floor(1000 + Math.random() * 9000),
            nama: nama,
            telp: telp,
            totalOrder: 1,
            join: new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
        });
    } else {
        daftarPelanggan = daftarPelanggan.map(p => {
            if (p.nama.toLowerCase() === nama.toLowerCase()) {
                p.telp = telp !== '-' ? telp : p.telp;
                p.totalOrder = (p.totalOrder || 1) + 1;
            }
            return p;
        });
    }
    localStorage.setItem('daftarPelanggan', JSON.stringify(daftarPelanggan));

    localStorage.setItem('strukTerakhir', JSON.stringify(dataOrder));

    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    daftar.unshift(dataOrder);
    localStorage.setItem('daftarOrder', JSON.stringify(daftar));

    window.location.href = 'cetak-struk.html';
}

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
            <td>
                <div>${item.nama}</div>
                <div style="font-size:0.75rem; color:#6b7280;">${item.telp || '-'}</div>
            </td>
            <td>
                <div>${item.layanan} (${item.berat})</div>
                ${item.catatan && item.catatan !== '-' ? `<div style="font-size: 0.8rem; color: #dc2626; font-weight: bold; margin-top: 3px;">📝 ${item.catatan}</div>` : ''}
            </td>
            <td>${item.masuk}</td>
            <td>${item.total}</td>
            <td><span class="badge ${badgeClass}" style="cursor:pointer;" onclick="ubahStatus(${index})">${item.status}</span></td>
            <td><a href="cetak-struk.html" onclick="siapkanStruk(${index})" style="color:#1e3c72; text-decoration:none; font-weight:bold;">Cetak</a></td>
        `;
        tbody.appendChild(tr);
    });
}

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
    muatDashboard();
}

function siapkanStruk(index) {
    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    if (daftar[index]) {
        localStorage.setItem('strukTerakhir', JSON.stringify(daftar[index]));
    }
}

function tandaiSudahWA(noNota, linkWA) {
    let daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    daftar = daftar.map(item => {
        if (item.noNota === noNota) {
            item.sudahWA = true;
        }
        return item;
    });
    localStorage.setItem('daftarOrder', JSON.stringify(daftar));
    muatDashboard();
    window.open(linkWA, '_blank');
}

// Memuat Dashboard + Template WA AMAN 100%
function muatDashboard() {
    const daftar = JSON.parse(localStorage.getItem('daftarOrder')) || [];
    const totalOrder = daftar.length;
    
    let totalPendapatan = 0;
    let diproses = 0;

    daftar.forEach(item => {
        const angka = parseInt(String(item.total).replace(/[^0-9]/g, '')) || 0;
        totalPendapatan += angka;
        if (item.status === 'Proses Cuci') diproses++;
    });

    const elTotalOrder = document.getElementById('dash-total-order');
    const elPendapatan = document.getElementById('dash-pendapatan');
    const elDiproses = document.getElementById('dash-diproses');

    if (elTotalOrder) elTotalOrder.innerText = totalOrder;
    if (elPendapatan) elPendapatan.innerText = 'Rp ' + totalPendapatan.toLocaleString();
    if (elDiproses) elDiproses.innerText = diproses + ' cucian';

    const tbodyWA = document.getElementById('tbody-dashboard-wa');
    if (tbodyWA) {
        tbodyWA.innerHTML = '';
        const selesaiList = daftar.filter(item => item.status === 'Selesai');
        
        if (selesaiList.length === 0) {
            tbodyWA.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:15px; color:#6b7280;">Belum ada cucian berstatus "Selesai" saat ini.</td></tr>`;
        } else {
            selesaiList.forEach(item => {
                const waNumber = formatNomorWA(item.telp);
                
                // PESAN WA DIBUAT AMAN TANPA SIMBOL RUSAK
                const teksMentah = `Halo ${item.nama}!\n\nCucian Anda (${item.noNota}) di Nada Laundry sudah SELESAI dan wangi. Siap diambil ya! 😊\n\nBantu kami dengan ulasan:\nhttps://maps.google.com/?q=Nada+Laundry`;
                
                // ENCODE SEMPURNA
                const linkWA = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(teksMentah)}` : '';
                
                let tombolAksi = '';
                if (!waNumber || item.telp === '-') {
                    tombolAksi = `<span style="color:#9ca3af; font-size:0.85rem;">Tidak ada No. WA</span>`;
                } else if (item.sudahWA) {
                    tombolAksi = `<span style="background:#d1fae5; color:#065f46; padding:4px 8px; border-radius:4px; font-size:0.8rem; font-weight:bold;">✓ Sudah Di-WA</span>`;
                } else {
                    tombolAksi = `<button onclick="tandaiSudahWA('${item.noNota}', '${linkWA}')" style="background:#25D366; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-weight:bold;">💬 Kirim WA</button>`;
                }

                tbodyWA.innerHTML += `
                    <tr>
                        <td class="text-bold">${item.noNota}</td>
                        <td>
                            <div>${item.nama}</div>
                            <div style="font-size:0.75rem; color:#6b7280;">${item.telp}</div>
                        </td>
                        <td>${item.layanan} (${item.berat})</td>
                        <td><span class="badge badge-success">Selesai</span></td>
                        <td>${tombolAksi}</td>
                    </tr>
                `;
            });
        }
    }
}

window.addEventListener('DOMContentLoaded', function() {
    muatDropdownOrderBaru();
    if (document.getElementById('input-berat')) hitungTotal();
    if (document.getElementById('tbody-order')) muatDaftarOrder();
    if (document.getElementById('dash-total-order')) muatDashboard();
    
    try {
        const namaLogin = localStorage.getItem('namaKasirAktif');
        if (namaLogin) {
            const profilKasir = document.querySelector('.user-profile p strong');
            if (profilKasir) {
                profilKasir.innerText = 'Kasir: ' + namaLogin;
            }
        }
    } catch(e) {}
});