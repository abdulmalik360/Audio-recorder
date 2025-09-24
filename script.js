const mic_btn = document.querySelector('#mic');
const playback = document.querySelector('.playback');

mic_btn.addEventListener('click', ToggleMic);

let can_record =false;
let is_recording = false;

let recorder = null;

let chunks = [];

function SetupAudio() {
    console.log("Setup")
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
            navigator.mediaDevices
            .getUserMedia({
                audio: true
            })
            .then(SetupStream) 
            .catch(err => {
                console.error(err)
            });
        }
}
SetupAudio();

function SetupStream(stream) {
    recorder = new MediaRecorder(stream);

    recorder.ondataavailable = e => {
        chunks.push(e.data);
    }

    recorder.onstop = e => {
        const blob = new Blob(chunks, { type: "audio/ogg; codecs=opus" });
        chunks = [];
        const audioURL = window.URL.createObjectURL(blob);
        playback.src = audioURL;
        showDownloadButton(blob);
    }

    can_record = true;
}

function showDownloadButton(blob) {
    let downloadBtn = document.getElementById('download-btn');
    if (!downloadBtn) {
        downloadBtn = document.createElement('button');
        downloadBtn.id = 'download-btn';
        downloadBtn.textContent = 'Download';
        downloadBtn.style.marginTop = '1rem';
        playback.parentNode.appendChild(downloadBtn);
    }
    downloadBtn.onclick = function() {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'recording.ogg';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    };
    downloadBtn.style.display = 'inline-block';
}

function ToggleMic() {
    if (!can_record) return;

    is_recording = !is_recording;

    if (is_recording) {
        recorder.start();
        mic_btn.classList.add("is-recording");
    } else {
        recorder.stop();
        mic_btn.classList.remove("is-recording");
    }
}