import sherpa_onnx,sys,subprocess,numpy as np,glob
d='/home/claude/i-will-return/tts/sherpa-onnx-whisper-base.en/'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'base.en-encoder.int8.onnx',decoder=d+'base.en-decoder.int8.onnx',tokens=d+'base.en-tokens.txt')
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s=r.create_stream();s.accept_waveform(16000,a);r.decode_stream(s);print(f,s.result.text)
