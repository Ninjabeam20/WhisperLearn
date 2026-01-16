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

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      // Pass file name along with upload success
      onUploaded({ ...data, fileName: file.name });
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


