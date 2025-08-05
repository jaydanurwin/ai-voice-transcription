

export function VoiceRecorder() {
  return (
    <sapling-island loading="visible">
      <template>
        <script type="module" src="/components/VoiceRecorder.js"></script>
      </template>
      <div class="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg border">
        <div class="flex flex-col items-center gap-4">
          <div class="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              id="record-button"
              onclick="window.startRecording?.()"
              class="px-6 py-3 bg-red-500 text-white font-medium rounded-full hover:bg-red-600 transition duration-150 flex flex-row items-center justify-center gap-2 shadow-lg whitespace-nowrap min-w-fit">
              <iconify-icon icon="material-symbols:mic" width="16" height="16" style="display: inline-flex; align-items: center; flex-shrink: 0;"></iconify-icon>
              <span>Record</span>
            </button>
            
            <button
              type="button"
              id="stop-button"
              onclick="window.stopRecording?.()"
              style="display: none;"
              class="px-6 py-3 bg-gray-800 text-white font-medium rounded-full hover:bg-gray-900 transition duration-150 flex flex-row items-center justify-center gap-2 shadow-lg whitespace-nowrap min-w-fit">
              <iconify-icon icon="material-symbols:stop" width="16" height="16" style="display: inline-flex; align-items: center; flex-shrink: 0;"></iconify-icon>
              <span>Stop</span>
            </button>
          </div>
          
          <div
            id="transcribing-status"
            style="display: none;"
            class="mt-4 p-4 bg-blue-50 rounded-lg border max-w-full flex items-center justify-center gap-3">
            <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
            <span class="text-blue-700 font-medium">Transcribing your recording...</span>
          </div>
          
          <div
            id="transcript"
            style="display: none;"
            class="mt-4 p-4 bg-gray-50 rounded-lg border max-w-full relative">
            <div class="flex justify-between items-start mb-2">
              <h4 class="font-semibold text-gray-800">Transcript:</h4>
              <button
                type="button"
                id="copy-button"
                onclick="window.copyTranscript?.()"
                class="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition duration-150 flex flex-row items-center justify-center gap-1 whitespace-nowrap min-w-fit">
                <iconify-icon icon="material-symbols:content-copy" width="12" height="12" style="display: inline-flex; align-items: center; flex-shrink: 0;"></iconify-icon>
                <span>Copy</span>
              </button>
            </div>
            <p id="transcript-text" class="text-gray-700 whitespace-pre-wrap"></p>
          </div>
        </div>
      </div>
    </sapling-island>
  );
}