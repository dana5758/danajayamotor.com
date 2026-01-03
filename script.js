let databaseMotor = [];

// 1. FUNGSI GANTI GAMBAR UTAMA
function changeImage(thumbnail, newSrc) {
    const card = thumbnail.closest('.card');
    const mainImg = card.querySelector('.img-main');
    
    mainImg.style.opacity = '0';
    setTimeout(() => {
        mainImg.src = newSrc;
        mainImg.style.opacity = '1';
    }, 200);

    card.querySelectorAll('.img-thumb').forEach(t => t.classList.remove('active'));
    thumbnail.classList.add('active');
}

// 2. FUNGSI AMBIL DATA DARI GOOGLE SHEETS
async function init() {
    try {
        const response = await fetch(CONFIG.csvUrl);
        const data = await response.text();
        const rows = data.split('\n').slice(1);

        databaseMotor = rows.map(row => {
            const col = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            
            // Ambil semua gambar (Kolom F sampai J)
            const allImages = [col[5], col[6], col[7], col[8], col[9]]
                .map(img => img?.trim())
                .filter(img => img && img !== "" && img !== "undefined");

            return {
                merek: col[0]?.trim(),
                nama: col[1]?.trim(),
                tipe: col[2]?.trim(),
                harga: parseInt(col[3]?.replace(/\D/g, '')) || 0,
                cashback: parseInt(col[4]?.replace(/\D/g, '')) || 0,
                images: allImages,
                a11: col[10]?.replace(/\D/g, ''),
                a23: col[11]?.replace(/\D/g, ''),
                a35: col[12]?.replace(/\D/g, ''),
                a47: col[13]?.replace(/\D/g, ''),
                deskripsi: col[14]?.trim(),
                // TAMBAHAN KOLOM BARU (P, Q, R)
                fitur: col[15]?.replace(/"/g, '').trim(),
                spesifikasi: col[16]?.replace(/"/g, '').trim(),
                videoId: col[17]?.replace(/"/g, '').trim()
            };
        }).filter(m => m.nama);

        render(databaseMotor);
    } catch (e) {
        console.error("Gagal memuat data:", e);
    }
}

// 3. FUNGSI FILTER
function filterData(tipe, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const hasil = (tipe === 'All') ? databaseMotor : databaseMotor.filter(m => m.tipe === tipe);
    render(hasil);
}

// 4. FUNGSI TAMPILKAN KATALOG
function render(data) {
    const list = document.getElementById('motor-list');
    list.innerHTML = '';

    data.forEach((m, index) => {
        const hargaNet = m.harga - m.cashback;
        const badgeClass = `badge-${m.tipe?.toLowerCase().replace(/\s+/g, '-')}`;
        const pesanWA = encodeURIComponent(`Halo Danajaya Motor, saya mau tanya unit Yamaha ${m.nama}.`);
        const linkWA = `https://wa.me/${CONFIG.waNumber}?text=${pesanWA}`;

        list.innerHTML += `
            <div class="card">
                <button class="btn-detail" onclick="openDetail(${index})">DETAIL</button>
                
                <span class="badge ${badgeClass}">${m.tipe}</span>
                
                <img src="${m.images[0]}" alt="${m.nama}" class="img-main">
                
                <div class="thumb-container">
                    ${m.images.map((img, idx) => `
                        <img src="${img}" 
                             class="img-thumb ${idx === 0 ? 'active' : ''}" 
                             onclick="changeImage(this, '${img}')">
                    `).join('')}
                </div>

                <h3>${m.nama}</h3>
                
                <div class="price-container">
                    ${m.cashback > 0 ? `<p class="price-otr">OTR: Rp ${m.harga.toLocaleString('id-ID')}</p>` : ''}
                    <p class="price">Rp ${hargaNet.toLocaleString('id-ID')}</p>
                </div>

                <div class="installment-box">
                    <span>Angsuran 35x:</span>
                    <p class="installment-amount">Rp ${parseInt(m.a35 || 0).toLocaleString('id-ID')}/bln</p>
                </div>

                <a href="${linkWA}" target="_blank" class="btn-wa">BOKING VIA WA</a>
            </div>
        `;
    });
}

// 5. FUNGSI POPUP DETAIL
function openDetail(index) {
    // Cari index asli dari databaseMotor agar data tidak tertukar saat difilter
    const m = databaseMotor[index]; 
    const modal = document.getElementById('modalDetail');
    const body = document.getElementById('modal-body');

    body.innerHTML = `
        <h2 style="color:#004990; margin-bottom:15px; border-bottom: 2px solid #eee; padding-bottom: 10px;">
            ${m.nama}
        </h2>
        <div class="detail-grid">
            <div class="detail-left">
                <img src="${m.images[0]}" style="width:100%; border-radius:15px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                <p style="margin-top:15px; font-size: 0.95rem; color: #444;">
                    <strong>Deskripsi:</strong><br>${m.deskripsi}
                </p>
            </div>
            <div class="detail-right">
                <h4 style="color:#b91c1c; margin-bottom: 5px;">Fitur Unggulan:</h4>
                <p style="margin-bottom: 15px; font-size: 0.9rem;">${m.fitur || 'Informasi fitur belum tersedia'}</p>
                
                <h4 style="color:#b91c1c; margin-bottom: 5px;">Spesifikasi Mesin:</h4>
                <p style="font-size: 0.9rem;">${m.spesifikasi || 'Informasi spesifikasi belum tersedia'}</p>
            </div>
        </div>
        ${m.videoId ? `
            <div style="margin-top: 25px;">
                <h4 style="margin-bottom: 10px;">Video Review:</h4>
                <div class="video-container">
                    <iframe src="https://www.youtube.com/embed/${m.videoId}" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        ` : ''}
    `;
    modal.style.display = "block";
    document.body.style.overflow = "hidden"; // Kunci scroll layar saat modal buka
}

function closeModal() {
    document.getElementById('modalDetail').style.display = "none";
    document.getElementById('modal-body').innerHTML = ""; 
    document.body.style.overflow = "auto"; // Aktifkan kembali scroll
}

// Tutup modal jika area luar kotak diklik
window.onclick = function(event) {
    const modal = document.getElementById('modalDetail');
    if (event.target == modal) {
        closeModal();
    }
}

init();