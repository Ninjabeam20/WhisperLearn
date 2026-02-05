# import sys
# import os
# import whisper
# from pydub import AudioSegment
# import shutil

# # 1. Setup Configuration
# # You can change 'tiny' to 'base' or 'small' here if you want
# MODEL_TYPE = "base" 
# SEGMENT_LENGTH_MINUTES = 10 

# def process_audio(input_file, output_file):
#     print(f"Loading Whisper Model ({MODEL_TYPE})...")
#     # Load model ONCE. This is much faster than running the CLI command multiple times.
#     model = whisper.load_model(MODEL_TYPE)

#     print(f"Loading audio file: {input_file}")
#     try:
#         audio = AudioSegment.from_file(input_file)
#     except Exception as e:
#         print(f"Error loading audio: {e}")
#         return

#     # Create a temporary folder for chunks
#     temp_folder = "temp_chunks"
#     if os.path.exists(temp_folder):
#         shutil.rmtree(temp_folder)
#     os.makedirs(temp_folder)

#     total_duration_ms = len(audio)
#     segment_length_ms = SEGMENT_LENGTH_MINUTES * 60 * 1000
#     full_transcript = []

#     print(f"Audio duration: {total_duration_ms / 1000 / 60:.2f} minutes")
#     print("Starting segmentation and transcription...")

#     # 2. Split and Transcribe Loop
#     for i, start in enumerate(range(0, total_duration_ms, segment_length_ms)):
#         end = min(start + segment_length_ms, total_duration_ms)
        
#         # Extract chunk
#         chunk = audio[start:end]
#         chunk_filename = os.path.join(temp_folder, f"chunk_{i}.mp3")
#         chunk.export(chunk_filename, format="mp3")

#         print(f"--> Transcribing chunk {i+1}...")
        
#         # Transcribe using the already loaded model
#         # We use fp16=False because you are likely on CPU or mixed environment
#         result = model.transcribe(chunk_filename, fp16=False)
#         text = result["text"].strip()
        
#         full_transcript.append(text)

#     # 3. Merge and Save
#     final_text = " ".join(full_transcript)
    
#     with open(output_file, "w", encoding="utf-8") as f:
#         f.write(final_text)

#     # 4. Cleanup
#     try:
#         shutil.rmtree(temp_folder)
#     except:
#         pass

#     print("Processing Complete.")

# if __name__ == "__main__":
#     # Node.js will pass arguments: python audio_processor.py [input_path] [output_path]
#     if len(sys.argv) < 3:
#         print("Usage: python audio_processor.py <input_file> <output_file>")
#         sys.exit(1)

#     input_path = sys.argv[1]
#     output_path = sys.argv[2]
    
#     process_audio(input_path, output_path)

########################


import sys
import os
import whisper
import torch
from pydub import AudioSegment
import shutil

# CONFIGURATION
MODEL_TYPE = "base" # Changed to 'base' for better accuracy than 'tiny'
SEGMENT_LENGTH_MINUTES = 10 

# Explicitly set ffmpeg path for Mac if needed (Homebrew location)
if os.path.exists("/opt/homebrew/bin/ffmpeg"):
    AudioSegment.converter = "/opt/homebrew/bin/ffmpeg"
elif os.path.exists("/usr/local/bin/ffmpeg"):
    AudioSegment.converter = "/usr/local/bin/ffmpeg"

def process_audio(input_file, output_file):
    print(f"--- Python Script Started ---")
    print(f"Input: {input_file}")
    print(f"Output: {output_file}")

    if not os.path.exists(input_file):
        print(f"Error: Input file does not exist: {input_file}")
        sys.exit(1)

    # 1. AUTO-DETECT HARDWARE
    if torch.cuda.is_available():
        device = "cuda"
        print("🚀 Using NVIDIA GPU (CUDA)")
    elif torch.backends.mps.is_available():
        device = "mps"
        print("🍎 Using Apple Silicon GPU (MPS)")
    else:
        device = "cpu"
        print("🐢 Using CPU (Slow mode)")

    # 2. LOAD AUDIO (CRITICAL STEP)
    print("Loading audio file...")
    try:
        # We try generic load first, then force mp3 if that fails
        audio = AudioSegment.from_file(input_file)
    except Exception as e:
        print(f"❌ CRITICAL ERROR: Could not load audio via Pydub/FFmpeg.")
        print(f"Details: {str(e)}")
        print("Hint: Is FFmpeg installed? Run 'brew install ffmpeg'")
        sys.exit(1) # FORCE FAIL so Node knows

    # 3. LOAD MODEL
    print(f"Loading Whisper Model: {MODEL_TYPE}...")
    try:
        model = whisper.load_model(MODEL_TYPE, device=device)
    except Exception as e:
        print(f"❌ Error loading Whisper model: {e}")
        sys.exit(1)

    # 4. PREPARE CHUNKS
    temp_folder = os.path.join(os.path.dirname(output_file), "temp_chunks")
    if os.path.exists(temp_folder):
        shutil.rmtree(temp_folder)
    os.makedirs(temp_folder, exist_ok=True)

    total_duration_ms = len(audio)
    segment_length_ms = SEGMENT_LENGTH_MINUTES * 60 * 1000
    full_transcript = []

    print(f"Audio duration: {total_duration_ms / 1000 / 60:.2f} minutes")
    print("Starting segmentation and transcription...")

    try:
        for i, start in enumerate(range(0, total_duration_ms, segment_length_ms)):
            end = min(start + segment_length_ms, total_duration_ms)
            
            chunk = audio[start:end]
            chunk_filename = os.path.join(temp_folder, f"chunk_{i}.mp3")
            chunk.export(chunk_filename, format="mp3")

            print(f"--> Transcribing chunk {i+1}...")
            
            result = model.transcribe(chunk_filename, fp16=False)
            text = result["text"].strip()
            full_transcript.append(text)

        # 5. SAVE OUTPUT
        final_text = " ".join(full_transcript)
        
        # Ensure output dir exists
        os.makedirs(os.path.dirname(output_file), exist_ok=True)

        with open(output_file, "w", encoding="utf-8") as f:
            f.write(final_text)

        print("✅ Processing Complete.")

    except Exception as e:
        print(f"❌ Error during transcription loop: {e}")
        sys.exit(1)
    finally:
        # Cleanup
        if os.path.exists(temp_folder):
            shutil.rmtree(temp_folder)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python audio_processor.py <input_file> <output_file>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]
    
    process_audio(input_path, output_path)