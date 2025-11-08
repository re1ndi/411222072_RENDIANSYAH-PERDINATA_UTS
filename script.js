// =======================================================
// Konfigurasi Dasar
// =======================================================
const API_URL = 'http://localhost:3000/media';
const mediaTableBody = document.getElementById('mediaTableBody');
const mediaModal = new bootstrap.Modal(document.getElementById('mediaModal'));
const mediaForm = document.getElementById('mediaForm');
const mediaIdInput = document.getElementById('mediaId');
const modalTitle = document.getElementById('mediaModalLabel');
const saveButton = document.getElementById('saveButton');
const alertMessage = document.getElementById('alertMessage');
const alertText = document.getElementById('alertText');
const addButton = document.getElementById('addButton');

// =======================================================
// 1. READ (GET) - Mengambil Data Media
// =======================================================
async function fetchMedia() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error('Gagal memuat data media: ' + response.statusText);
    }

    const mediaList = await response.json();
    renderMedia(mediaList);
  } catch (error) {
    console.error('Error fetching media:', error);
    mediaTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-danger">
          Gagal terhubung ke API: ${error.message}
        </td>
      </tr>`;
  }
}

function renderMedia(mediaList) {
  mediaTableBody.innerHTML = '';

  if (mediaList.length === 0) {
    mediaTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">Belum ada data media.</td>
      </tr>`;
    return;
  }

  mediaList.forEach(media => {
    const row = mediaTableBody.insertRow();
    row.insertCell().textContent = media.id_media;
    row.insertCell().textContent = media.judul;
    row.insertCell().textContent = media.tahun_rilis;
    row.insertCell().textContent = media.genre;

    const actionsCell = row.insertCell();

    // Tombol Edit
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-sm btn-info me-2';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => prepareEdit(media);
    actionsCell.appendChild(editBtn);

    // Tombol Hapus
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-sm btn-danger';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.onclick = () => deleteMedia(media.id_media, media.judul);
    actionsCell.appendChild(deleteBtn);
  });
}

// =======================================================
// 2. UPDATE (PUT) - Edit Data Media
// =======================================================
function prepareEdit(media) {
  modalTitle.textContent = 'Edit Media';
  mediaIdInput.value = media.id_media;
  document.getElementById('judul').value = media.judul;
  document.getElementById('tahunRilis').value = media.tahun_rilis;
  document.getElementById('genre').value = media.genre;
  saveButton.textContent = 'Simpan';
  mediaModal.show();
}

mediaForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id_media = mediaIdInput.value;
  const judul = document.getElementById('judul').value;
  const tahun_rilis = document.getElementById('tahunRilis').value;
  const genre = document.getElementById('genre').value;

  try {
    const isEdit = id_media !== '';
    const url = isEdit ? `${API_URL}/${id_media}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ judul, tahun_rilis, genre })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Gagal ${isEdit ? 'memperbarui' : 'menambahkan'} data media.`);
    }

  const actionText = isEdit ? 'diperbarui' : 'ditambahkan';
  showAlert(`Data media berhasil ${actionText}!`, 'success');
  mediaModal.hide();
  fetchMedia(); // Muat ulang data
  mediaForm.reset();

  } catch (error) {
    console.error('Error saat menyimpan buku:', error);
    showAlert(`Gagal menyimpan data: ${error.message}`, 'danger');
  }
});

// Fungsi untuk menyiapkan modal mode "Create"
function prepareCreate() {
  modalTitle.textContent = 'Tambah Media Baru';
  saveButton.textContent = 'Tambah';
  mediaIdInput.value = '';
  mediaForm.reset();
  mediaModal.show();
}

// =======================================================
// 3. DELETE (DELETE) - Menghapus Buku
// =======================================================
// =======================================================
// 3. DELETE (DELETE) - Menghapus Media
// =======================================================
async function deleteMedia(id, judul) {
  if (!confirm(`Yakin ingin menghapus media: "${judul}" (ID: ${id})?`)) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

    if (response.status === 204) {
      // Status 204: No Content (berhasil dihapus)
      showAlert(`Media "${judul}" berhasil dihapus.`, 'warning');
      fetchMedia(); // Muat ulang data

    } else if (response.status === 404) {
      showAlert(`Media dengan ID ${id} tidak ditemukan.`, 'danger');

    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Gagal menghapus media.');
    }

  } catch (error) {
    console.error('Error saat menghapus media:', error);
    showAlert(`Gagal menghapus media: ${error.message}`, 'danger');
  }
  // Hilangkan pesan setelah 3 detik
  setTimeout(() => {
    alertMessage.classList.add('d-none');
  }, 3000);
}

// =======================================================
// 5. Jalankan Saat Halaman Dimuat
// =======================================================
// Utility: show/hide alerts
function showAlert(message, type = 'info') {
  if (!alertMessage || !alertText) return;
  alertText.textContent = message;
  alertMessage.className = `alert alert-${type} alert-dismissible fade show`;
  alertMessage.style.display = 'block';
  alertMessage.classList.remove('d-none');

  // Auto hide after 3 seconds
  setTimeout(() => {
    try {
      alertMessage.style.display = 'none';
      alertMessage.classList.add('d-none');
    } catch (_) {}
  }, 3000);
}

// Jalankan saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
  fetchMedia();
});