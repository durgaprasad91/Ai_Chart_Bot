// components/UploadArea.jsx
"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Papa from "papaparse";

const UploadArea = forwardRef(({ onData }, ref) => {
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  const fileInputRef = useRef(null);

  /** Reset the entire upload UI */
  useImperativeHandle(ref, () => ({
    reset() {
      setFileName("");
      setProgress(0);
      setShowProgress(false);
      setUploaded(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
  }));

  /** Fake progress bar animation */
  const simulateProgress = (onFinish) => {
    setShowProgress(true);
    setUploaded(false);
    setProgress(0);

    let current = 0;
    const interval = setInterval(() => {
      current += 14;
      setProgress(Math.min(current, 100));

      if (current >= 100) {
        clearInterval(interval);
        onFinish?.();

        setTimeout(() => {
          setShowProgress(false);
          setUploaded(true);
        }, 250);
      }
    }, 70);
  };

  /** Parse CSV file using PapaParse */
  const parseCSVFile = (file) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        onData(result.data);
      },
    });
  };

  /** When a file is selected */
  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);

    simulateProgress(() => {
      parseCSVFile(file);
    });
  };

  /** Handle pasted CSV text */
  const handleTextAreaChange = (e) => {
    const text = e.target.value;

    // Basic CSV detection: at least one line break + comma
    if (text.includes("\n") && text.includes(",")) {
      const parsed = Papa.parse(text, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
      });

      onData(parsed.data);

      setFileName("");
      setUploaded(false);
    }
  };

  return (
    <div className="w-full">
      <p className="text-sm font-semibold text-gray-800 mb-2">
        Upload CSV or Paste Data
      </p>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        id="csvFileInput"
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {/* Button */}
      <label
        htmlFor="csvFileInput"
        className="px-4 py-2 bg-white/80 border border-gray-300 rounded-xl text-gray-800 font-medium cursor-pointer block text-center hover:bg-gray-100 transition"
      >
        Choose File
      </label>

      {/* Filename + checkmark */}
      {fileName && (
        <div className="mt-2 flex items-center gap-2">
          <p className="text-sm text-gray-700 font-medium">{fileName}</p>
          {uploaded && (
            <span className="text-green-600 text-lg font-bold">✔</span>
          )}
        </div>
      )}

      {/* Progress bar */}
      {showProgress && (
        <div className="w-full h-2 bg-gray-300 mt-3 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Text area */}
      <textarea
        className="w-full mt-3 p-3 rounded-xl bg-white/80 border border-gray-300 text-gray-800 placeholder-gray-500 resize-none focus:ring-2 focus:ring-blue-400 focus:outline-none"
        rows={3}
        placeholder="Or paste CSV here..."
        onChange={handleTextAreaChange}
      />
    </div>
  );
});

UploadArea.displayName = "UploadArea";
export default UploadArea;
