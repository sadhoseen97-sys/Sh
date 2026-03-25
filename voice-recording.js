/**
 * نظام التسميع الصوتي والتسجيل الصوتي
 * Voice Recording & Playback System
 */

class VoiceRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isRecording = false;
    this.recordings = this.loadRecordings();
    this.currentPage = null;
  }

  // Load recordings from IndexedDB
  loadRecordings() {
    try {
      const stored = localStorage.getItem('qplan2_recordings');
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  }

  // Save recordings to IndexedDB
  saveRecordings() {
    try {
      localStorage.setItem('qplan2_recordings', JSON.stringify(this.recordings));
    } catch (e) {
      console.error('Failed to save recordings:', e);
    }
  }

  // Start recording
  async startRecording(page) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];
      this.currentPage = page;
      this.isRecording = true;

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = () => {
        this.handleRecordingStop();
      };

      this.mediaRecorder.start();
      this.showRecordingIndicator(page);
      return true;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('لم يتمكن من الوصول إلى الميكروفون. يرجى التحقق من الأذونات.');
      return false;
    }
  }

  // Stop recording
  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
      this.isRecording = false;
      this.hideRecordingIndicator();
    }
  }

  // Handle recording completion
  handleRecordingStop() {
    const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
    const audioUrl = URL.createObjectURL(audioBlob);

    if (!this.recordings[this.currentPage]) {
      this.recordings[this.currentPage] = [];
    }

    this.recordings[this.currentPage].push({
      timestamp: new Date().toLocaleString('ar-EG'),
      duration: this.calculateDuration(audioBlob),
      url: audioUrl,
      blob: audioBlob
    });

    this.saveRecordings();
    this.showRecordingNotification(this.currentPage);
  }

  // Calculate audio duration
  calculateDuration(blob) {
    // Approximate duration based on blob size
    // This is a rough estimate; actual duration would need audio analysis
    return Math.round(blob.size / 16000); // Assuming 16kHz mono
  }

  // Play recording
  playRecording(page, index) {
    if (this.recordings[page] && this.recordings[page][index]) {
      const recording = this.recordings[page][index];
      const audio = new Audio(recording.url);
      audio.play();
    }
  }

  // Delete recording
  deleteRecording(page, index) {
    if (this.recordings[page] && this.recordings[page][index]) {
      this.recordings[page].splice(index, 1);
      if (this.recordings[page].length === 0) {
        delete this.recordings[page];
      }
      this.saveRecordings();
    }
  }

  // Get recordings for a page
  getPageRecordings(page) {
    return this.recordings[page] || [];
  }

  // Show recording indicator
  showRecordingIndicator(page) {
    const indicator = document.createElement('div');
    indicator.id = 'recording-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: #ff6b6b;
      color: white;
      padding: 15px 20px;
      border-radius: 50px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      font-family: 'Cairo', sans-serif;
      display: flex;
      align-items: center;
      gap: 10px;
      animation: pulse 1s infinite;
    `;

    indicator.innerHTML = `
      <span style="font-size: 1.2rem; animation: blink 1s infinite;">🔴</span>
      <span>جاري التسجيل... الصفحة ${page}</span>
    `;

    document.body.appendChild(indicator);
  }

  // Hide recording indicator
  hideRecordingIndicator() {
    const indicator = document.getElementById('recording-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  // Show recording notification
  showRecordingNotification(page) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 15px 20px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideIn 0.5s ease;
      font-family: 'Cairo', sans-serif;
    `;

    notification.innerHTML = `
      <div style="font-weight: 700; margin-bottom: 5px;">✓ تم حفظ التسجيل</div>
      <div style="font-size: 0.9rem; opacity: 0.9;">تم حفظ تسجيلك للصفحة ${page}</div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.5s ease';
      setTimeout(() => notification.remove(), 500);
    }, 3000);
  }
}

// ===== QURAN PAGE VIEWER =====
class QuranPageViewer {
  constructor() {
    this.pages = this.loadPages();
    this.currentPage = null;
  }

  // Load Quran pages from local storage or file system
  loadPages() {
    try {
      const stored = localStorage.getItem('qplan2_quranPages');
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  }

  // Save pages to local storage
  savePages() {
    try {
      localStorage.setItem('qplan2_quranPages', JSON.stringify(this.pages));
    } catch (e) {
      console.error('Failed to save pages:', e);
    }
  }

  // Add page image
  addPageImage(pageNum, imageData) {
    this.pages[pageNum] = {
      data: imageData,
      timestamp: new Date().toISOString()
    };
    this.savePages();
  }

  // Get page image
  getPageImage(pageNum) {
    return this.pages[pageNum] || null;
  }

  // Display page modal
  showPageModal(pageNum, surahName) {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.id = 'quranPageModal';
    modal.style.cssText = 'display: flex; align-items: center; justify-content: center;';

    const pageData = this.getPageImage(pageNum);
    const pageInfo = getPageInfo(pageNum);

    let imageHtml = '';
    if (pageData) {
      imageHtml = `<img src="${pageData.data}" style="max-width: 100%; max-height: 400px; border-radius: 8px; margin-bottom: 15px;">`;
    } else {
      imageHtml = `
        <div style="background: var(--bg); padding: 40px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
          <div style="font-size: 3rem; margin-bottom: 10px;">📖</div>
          <p style="color: var(--txt3);">لم يتم إضافة صورة لهذه الصفحة بعد</p>
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>صفحة ${pageNum} - سورة ${surahName}</h2>
          <button class="close-btn" onclick="document.getElementById('quranPageModal').remove()">&times;</button>
        </div>
        <div style="padding: 20px;">
          ${imageHtml}
          
          <div style="background: var(--bg); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
            <div style="font-weight: 700; margin-bottom: 10px;">📋 معلومات الصفحة</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem;">
              <div>
                <span style="color: var(--txt3);">الجزء:</span>
                <span style="font-weight: 700; margin-right: 5px;">${pageInfo.juz}</span>
              </div>
              <div>
                <span style="color: var(--txt3);">السورة:</span>
                <span style="font-weight: 700; margin-right: 5px;">${surahName}</span>
              </div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
            <button class="btn btn-blue" onclick="document.getElementById('pageImageInput').click()">📤 رفع صورة</button>
            <button class="btn btn-g" onclick="downloadPageTemplate(${pageNum})">📥 تحميل نموذج</button>
          </div>
          
          <div style="background: var(--g5); padding: 15px; border-radius: 8px; text-align: center; border: 1px dashed var(--g3);">
            <div style="font-weight: 700; margin-bottom: 10px; color: var(--g1);">🎙️ التسميع الصوتي</div>
            <div id="recordings-list-${pageNum}" style="margin-bottom: 10px; max-height: 100px; overflow-y: auto;">
              <!-- Recordings will appear here -->
            </div>
            <button id="voice-btn-${pageNum}" class="voice-btn-large" onclick="toggleVoiceRecording(${pageNum}, this)">
              <span class="mic-icon">🎤</span>
              <span class="btn-text">ابدأ التسجيل</span>
            </button>
          </div>
          
          <input type="file" id="pageImageInput" accept="image/*" style="display: none;" onchange="handlePageImageUpload(event, ${pageNum})">
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    updateRecordingsList(pageNum);

    modal.onclick = function(event) {
      if (event.target === modal) {
        modal.remove();
      }
    };
  }
}

// ===== VOICE RECORDING UI HELPERS =====
function createVoiceButton(page) {
  const button = document.createElement('button');
  button.className = 'voice-btn';
  button.title = `تسجيل صوتي للصفحة ${page}`;
  button.innerHTML = '🎤';
  button.onclick = (e) => {
    e.stopPropagation();
    toggleVoiceRecording(page, button);
  };
  return button;
}

let voiceRecorder = null;

function toggleVoiceRecording(page, button) {
  if (!voiceRecorder) {
    voiceRecorder = new VoiceRecorder();
  }

  const btnText = button.querySelector('.btn-text');

  if (voiceRecorder.isRecording && voiceRecorder.currentPage === page) {
    // Stop recording
    voiceRecorder.stopRecording();
    button.classList.remove('recording');
    if (btnText) btnText.textContent = 'ابدأ التسجيل';
    
    // Refresh list after a short delay to allow blob processing
    setTimeout(() => updateRecordingsList(page), 500);
  } else if (!voiceRecorder.isRecording) {
    // Start recording
    voiceRecorder.startRecording(page).then(success => {
      if (success) {
        button.classList.add('recording');
        if (btnText) btnText.textContent = 'إيقاف التسجيل';
      }
    });
  }
}

function updateRecordingsList(page) {
  const list = document.getElementById(`recordings-list-${page}`);
  if (!list || !voiceRecorder) return;

  const recordings = voiceRecorder.getPageRecordings(page);
  if (recordings.length === 0) {
    list.innerHTML = '<p style="color: var(--txt3); font-size: 0.8rem;">لا توجد تسجيلات لهذه الصفحة</p>';
    return;
  }

  list.innerHTML = recordings.map((rec, index) => `
    <div class="recording-item">
      <span>تسجيل ${index + 1} (${rec.timestamp})</span>
      <div style="display: flex; gap: 5px;">
        <button class="play-btn" onclick="voiceRecorder.playRecording(${page}, ${index})" title="تشغيل">▶️</button>
        <button class="play-btn" style="background: #ff4b2b;" onclick="voiceRecorder.deleteRecording(${page}, ${index}); updateRecordingsList(${page});" title="حذف">🗑️</button>
      </div>
    </div>
  `).join('');
}

// ===== PAGE IMAGE UPLOAD =====
function handlePageImageUpload(event, pageNum) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    if (!voiceRecorder) {
      voiceRecorder = new VoiceRecorder();
    }

    const pageViewer = new QuranPageViewer();
    pageViewer.addPageImage(pageNum, e.target.result);

    showNotification('تم حفظ صورة الصفحة', `تم حفظ صورة الصفحة ${pageNum} بنجاح`);
  };
  reader.readAsDataURL(file);
}

// ===== DOWNLOAD PAGE TEMPLATE =====
function downloadPageTemplate(pageNum) {
  const pageInfo = getPageInfo(pageNum);
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 600;

  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = '#d6c8a8';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Title
  ctx.fillStyle = '#0d3b0d';
  ctx.font = 'bold 24px Cairo';
  ctx.textAlign = 'center';
  ctx.fillText(`صفحة ${pageNum}`, canvas.width / 2, 50);

  // Surah info
  ctx.font = '16px Cairo';
  ctx.fillStyle = '#1b5e20';
  ctx.fillText(`سورة ${pageInfo.surah}`, canvas.width / 2, 90);
  ctx.fillText(`الجزء ${pageInfo.juz}`, canvas.width / 2, 120);

  // Content area
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(30, 150, canvas.width - 60, 400);

  // Placeholder text
  ctx.fillStyle = '#d6c8a8';
  ctx.font = '14px Cairo';
  ctx.textAlign = 'center';
  ctx.fillText('صورة المصحف', canvas.width / 2, canvas.height / 2);

  // Download
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `page-${pageNum}-template.png`;
    link.click();
  });
}

// ===== STYLES =====
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .voice-btn-large {
    background: var(--g2);
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 50px;
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin: 0 auto;
    transition: all 0.3s;
    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  }

  .voice-btn-large:hover {
    background: var(--g1);
    transform: translateY(-2px);
    box-shadow: 0 6px 15px rgba(0,0,0,0.2);
  }

  .voice-btn-large.recording {
    background: #ff4b2b;
    animation: pulse 1.5s infinite;
  }

  .voice-btn-large .mic-icon {
    font-size: 1.2rem;
  }

  .recording-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: white;
    padding: 8px 12px;
    border-radius: 6px;
    margin-bottom: 5px;
    font-size: 0.85rem;
    border: 1px solid var(--border);
  }

  .play-btn {
    background: var(--g3);
    color: white;
    border: none;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .voice-btn {
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 2px 5px;
    border-radius: 4px;
    transition: background 0.2s;
    margin-right: 5px;
  }

  .voice-btn:hover {
    background: rgba(0,0,0,0.05);
  }
`;
document.head.appendChild(style);

// Initialize voice recorder on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    voiceRecorder = new VoiceRecorder();
  });
} else {
  voiceRecorder = new VoiceRecorder();
}
