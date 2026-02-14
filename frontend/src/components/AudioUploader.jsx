import React, { useRef, useState } from "react";

export default function AudioUploader({ onUploaded, fileName }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files) => {
    const file = files[0];
    if (!file) return;

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("audio", file);
      // We pass the workspace name if needed, or backend defaults to filename
      formData.append("workspaceName", file.name);

      const res = await fetch("http://localhost:5000/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      
      // --- THE FIX ---
      // We must NOT overwrite 'fileName' with 'file.name'. 
      // We keep data.fileName (the timestamped one from server) 
      // and ensure originalName is passed for display.
      onUploaded({ 
        fileName: data.fileName,      // Server-side name (e.g. 12345-song.mp3)
        originalName: file.name,      // User-side name (e.g. song.mp3)
        workspaceId: data.workspaceId // ID for the new folder
      });
      
    } catch (e) {
      console.error(e);
      setError("Could not upload audio. Please try again.");
    } finally {
      setUploading(false);
      setIsDragging(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const onFileChange = (e) => {
    handleFiles(e.target.files);
  };

  const onClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={`upload-panel ${isDragging ? "upload-panel-drag" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragging(false);
      }}
      onDrop={onDrop}
      onClick={onClick}
    >
      <input
        type="file"
        accept="audio/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={onFileChange}
      />
      <div className="upload-center">
        <div className="upload-icon-circle">
          <div className="upload-icon-arrow" />
          <div className="upload-icon-wave" />
          <div className="upload-icon-mic" />
        </div>
        <div className="upload-label">
          {uploading ? "UPLOADING..." : "UPLOAD AUDIO"}
          {fileName && !uploading && (
            <span className="upload-filename"> • {fileName}</span>
          )}
        </div>
        {error && <div className="upload-error">{error}</div>}
      </div>
    </div>
  );
}