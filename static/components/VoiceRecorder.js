let mediaRecorder = null;
let audioChunks = [];
let recordedBlob = null;
let isRecording = false;
let isTranscribing = false;

window.startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };
    
    mediaRecorder.onstop = async () => {
      recordedBlob = new Blob(audioChunks, { type: 'audio/webm' });
      updateUI();
      
      // Automatically start transcription
      await transcribeAudio();
    };
    
    mediaRecorder.start();
    isRecording = true;
    updateUI();
  } catch (error) {
    console.error('Error accessing microphone:', error);
    alert('Error accessing microphone. Please check permissions.');
  }
};

window.stopRecording = () => {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    mediaRecorder.stream.getTracks().forEach(track => track.stop());
    isRecording = false;
    updateUI();
  }
};


window.copyTranscript = async () => {
  const transcriptText = document.getElementById('transcript-text');
  if (transcriptText) {
    try {
      await navigator.clipboard.writeText(transcriptText.textContent);
      
      // Show feedback
      const copyButton = document.getElementById('copy-button');
      const originalText = copyButton.textContent;
      copyButton.textContent = 'Copied!';
      setTimeout(() => {
        copyButton.textContent = originalText;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy transcript:', err);
      alert('Failed to copy transcript');
    }
  }
};

async function transcribeAudio() {
  if (!recordedBlob) return;
  
  isTranscribing = true;
  updateUI();
  
  try {
    const formData = new FormData();
    formData.append('audio', recordedBlob, 'recording.webm');
    
    const response = await fetch('/api/transcribe', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (response.ok) {
      const transcriptElement = document.getElementById('transcript');
      const transcriptText = document.getElementById('transcript-text');
      if (transcriptElement && transcriptText) {
        transcriptText.textContent = result.transcript;
        transcriptElement.style.display = 'block';
        
        // Auto-copy to clipboard
        try {
          await navigator.clipboard.writeText(result.transcript);
          console.log('Transcript copied to clipboard automatically');
        } catch (err) {
          console.error('Failed to copy transcript automatically:', err);
        }
      }
    } else {
      console.error('Transcription failed:', result.error);
      alert('Transcription failed: ' + result.error);
    }
  } catch (error) {
    console.error('Error transcribing audio:', error);
    alert('Error transcribing audio');
  } finally {
    isTranscribing = false;
    updateUI();
  }
};

function updateUI() {
  const recordButton = document.getElementById('record-button');
  const stopButton = document.getElementById('stop-button');
  const transcribingStatus = document.getElementById('transcribing-status');
  
  if (recordButton) {
    recordButton.style.display = isRecording || isTranscribing ? 'none' : 'block';
  }
  if (stopButton) {
    stopButton.style.display = isRecording ? 'block' : 'none';
  }
  if (transcribingStatus) {
    transcribingStatus.style.display = isTranscribing ? 'block' : 'none';
  }
}

// Initialize UI on load
document.addEventListener('DOMContentLoaded', updateUI);