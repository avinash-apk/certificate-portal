"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { z } from "zod";
import { UploadCloud, AlertCircle, CheckCircle } from "lucide-react";

const csvRowSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  participantId: z.string().optional(),
  scorePosition: z.string().optional(),
});

type ValidRow = z.infer<typeof csvRowSchema>;
type InvalidRow = { row: any; error: string };

export default function AdminDashboard() {
  const [eventId, setEventId] = useState("");
  const [validData, setValidData] = useState<ValidRow[]>([]);
  const [invalidData, setInvalidData] = useState<InvalidRow[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setValidData([]);
    setInvalidData([]);
    setMessage("");

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const valid: ValidRow[] = [];
        const invalid: InvalidRow[] = [];

        results.data.forEach((row: any, index) => {
          const parsed = csvRowSchema.safeParse({
            name: row.name || row.Name,
            email: row.email || row.Email,
            participantId: row.participantId || row["Participant ID"] || "",
            scorePosition: row.scorePosition || row["Score Position"] || "",
          });

          if (parsed.success) {
            valid.push(parsed.data);
          } else {
            invalid.push({
              row,
              error: `Row ${index + 2}: ${parsed.error.message}`,
            });
          }
        });

        setValidData(valid);
        setInvalidData(invalid);
      },
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  const handleUpload = async () => {
    if (!eventId) {
      setMessage("Please enter an Event ID before uploading.");
      return;
    }

    setIsUploading(true);
    setMessage("");

    const payload = validData.map((row) => ({
      ...row,
      eventId,
    }));

    try {
      const res = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Upload failed");

      setMessage(`Success! ${data.message}`);
      setValidData([]);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 font-sans">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard: Data Ingestion</h1>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Event ID (UUID)</label>
        <input
          type="text"
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          placeholder="Enter the UUID of the event..."
          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed p-12 text-center rounded-lg cursor-pointer transition-colors ${
          isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:bg-gray-50"
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-600 font-medium">
          Drag & drop a CSV file here, or click to select
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Required columns: name, email. Optional: participantId, scorePosition.
        </p>
      </div>

      {invalidData.length > 0 && (
        <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="flex items-center text-red-700 font-bold mb-2">
            <AlertCircle className="mr-2 h-5 w-5" />
            {invalidData.length} Invalid Rows Found
          </h3>
          <ul className="text-sm text-red-600 list-disc pl-5 max-h-32 overflow-y-auto">
            {invalidData.map((item, i) => (
              <li key={i}>{item.error}</li>
            ))}
          </ul>
          <p className="text-xs text-red-500 mt-2 font-semibold">
            These rows have been stripped out and will NOT be uploaded.
          </p>
        </div>
      )}

      {validData.length > 0 && (
        <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="flex items-center text-green-700 font-bold mb-2">
            <CheckCircle className="mr-2 h-5 w-5" />
            {validData.length} Valid Rows Ready
          </h3>
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="mt-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {isUploading ? "Uploading..." : "Upload Valid Data to Server"}
          </button>
        </div>
      )}

      {message && (
        <div className="mt-6 p-4 rounded bg-gray-100 border text-gray-800 font-medium">
          {message}
        </div>
      )}
    </div>
  );
}