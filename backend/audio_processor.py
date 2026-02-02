import sys
import os
import whisper
from pydub import AudioSegment
import shutil

# 1. Setup Configuration
# You can change 'tiny' to 'base' or 'small' here if you want
MODEL_TYPE = "tiny" 
SEGMENT_LENGTH_MINUTES = 10 

def process_audio(input_file, output_file):
    print(f"Loading Whisper Model ({MODEL_TYPE})...")
    # Load model ONCE. This is much faster than running the CLI command multiple times.
    model = whisper.load_model(MODEL_TYPE)

    print(f"Loading audio file: {input_file}")
    try:
        audio = AudioSegment.from_file(input_file)
    except Exception as e:
        print(f"Error loading audio: {e}")
        return

    # Create a temporary folder for chunks
    temp_folder = "temp_chunks"
    if os.path.exists(temp_folder):
        shutil.rmtree(temp_folder)
    os.makedirs(temp_folder)

    total_duration_ms = len(audio)
    segment_length_ms = SEGMENT_LENGTH_MINUTES * 60 * 1000
    full_transcript = []

    print(f"Audio duration: {total_duration_ms / 1000 / 60:.2f} minutes")
    print("Starting segmentation and transcription...")

    # 2. Split and Transcribe Loop
    for i, start in enumerate(range(0, total_duration_ms, segment_length_ms)):
        end = min(start + segment_length_ms, total_duration_ms)
        
        # Extract chunk
        chunk = audio[start:end]
        chunk_filename = os.path.join(temp_folder, f"chunk_{i}.mp3")
        chunk.export(chunk_filename, format="mp3")

        print(f"--> Transcribing chunk {i+1}...")
        
        # Transcribe using the already loaded model
        # We use fp16=False because you are likely on CPU or mixed environment
        result = model.transcribe(chunk_filename, fp16=False)
        text = result["text"].strip()
        
        full_transcript.append(text)

    # 3. Merge and Save
    final_text = " ".join(full_transcript)
    
    with open(output_file, "w", encoding="utf-8") as f:
        f.write(final_text)

    # 4. Cleanup
    try:
        shutil.rmtree(temp_folder)
    except:
        pass

    print("Processing Complete.")

if __name__ == "__main__":
    # Node.js will pass arguments: python audio_processor.py [input_path] [output_path]
    if len(sys.argv) < 3:
        print("Usage: python audio_processor.py <input_file> <output_file>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]
    
    process_audio(input_path, output_path)