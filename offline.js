window.OFF=(()=>{
const LIB='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1';
let asr;
const box=document.createElement('div');box.className='item';
box.innerHTML='<b>Offline setup</b><p id="v"></p><button id="vc">Check voice again</button><p id="a">Voice check: not installed. Install once on Wi-Fi.</p><div class="tools"><button data-m="tiny">Install small (about 60 MB)</button><button data-m="base">Install better (about 100 MB)</button></div>';
const q=s=>box.querySelector(s),A=q('#a'),btns=box.querySelectorAll('[data-m]');
const voice=()=>{const ok=window.speechSynthesis&&speechSynthesis.getVoices().some(v=>v.lang.startsWith('ja')&&v.localService);
q('#v').textContent=ok?'✅ Listen: offline Japanese voice found.':'⚠️ Listen: no offline Japanese voice found. Android: in Settings, search “Text-to-speech” and install Japanese. iPhone: Settings, Accessibility, Spoken Content (or Read & Speak), Voices, Japanese.'};
window.speechSynthesis?.addEventListener?.('voiceschanged',voice);q('#vc').onclick=voice;voice();
const o={ready:false,panel:()=>(voice(),box)};
async function load(m){
if(!location.protocol.startsWith('http')){A.textContent='Open the app from its web link to install the voice check.';return}
btns.forEach(b=>b.disabled=true);A.textContent='Preparing voice check…';
try{await navigator.serviceWorker?.ready;navigator.storage?.persist?.();
const {pipeline}=await import(LIB);
asr=await pipeline('automatic-speech-recognition','Xenova/whisper-'+m,{dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status=='progress')A.textContent=`Downloading ${p.file}: ${Math.round(p.progress)}%`}});
o.ready=true;try{localStorage.setItem('michiModel',m)}catch(e){}
A.textContent=`✅ Voice check ready (${m=='tiny'?'small':'better'} pack). It runs on your phone.`}
catch(e){A.textContent='Couldn’t load the voice check. Connect to Wi-Fi and try again.'}
btns.forEach(b=>b.disabled=false)}
btns.forEach(b=>b.onclick=()=>load(b.dataset.m));
o.start=(mic,out,judge,done)=>{let r,stopped=false,cancelled=false,timer;
const h={stop(){stopped=true;if(r&&r.state=='recording')r.stop()},abort(){cancelled=true;h.stop()}};
navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{const end=()=>{s.getTracks().forEach(t=>t.stop());done()};
if(stopped)return end();
const chunks=[];r=new MediaRecorder(s);r.ondataavailable=e=>chunks.push(e.data);
r.onstop=async()=>{clearTimeout(timer);end();if(cancelled)return;out.textContent='Checking on your phone…';
try{const ac=new AudioContext({sampleRate:16000});const buf=await ac.decodeAudioData(await new Blob(chunks,{type:r.mimeType}).arrayBuffer());ac.close();
const {text}=await asr(buf.getChannelData(0),{language:'japanese',task:'transcribe'});
if(text.trim())judge([text.trim()]);else out.textContent='Nothing heard. Try again.'}
catch(e){out.textContent='Couldn’t check that recording. Try again.'}};
r.start();mic.classList.add('live');out.textContent='Recording… tap again to check.';timer=setTimeout(h.stop,8000)})
.catch(()=>{done();out.textContent='Allow microphone access in your phone settings, then try again.'});
return h};
let saved;try{saved=localStorage.getItem('michiModel')}catch(e){}
if(saved)load(saved);
return o})();
