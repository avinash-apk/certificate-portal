"use client";

import { useState } from "react";
import { Search, Download, Award, Loader2 } from "lucide-react";

type SearchResult = {
  participantName: string;
  email: string;
  eventId: string;
  eventName: string;
  eventDate: string;
};

export default function UserPortal() {
  const [email, setEmail] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const res = await fetch(`/api/participants/search?email=${encodeURIComponent(email)}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to search");

      setResults(data.results);
    } catch (err: any) {
      setError(err.message);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = (eventId: string) => {
    window.location.href = `/api/certificate?email=${encodeURIComponent(email)}&eventId=${eventId}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-20 font-sans">
      <div className="max-w-2xl w-full px-6">
        <div className="text-center mb-10">
          <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Award className="text-white w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Certificate Portal</h1>
          <p className="text-gray-600 text-lg">Enter your registered email to download your event certificates.</p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-8">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address..."
            className="w-full pl-5 pr-14 py-4 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg text-gray-900 placeholder-gray-400 transition-all"
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 flex items-center justify-center transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200 text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!isLoading && hasSearched && results.length === 0 && !error && (
            <div className="text-center py-10 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-gray-500 text-lg">No certificates found for this email.</p>
            </div>
          )}

          {results.map((cert) => (
            <div
              key={cert.eventId}
              className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-bold text-xl text-gray-900">{cert.eventName}</h3>
                <p className="text-gray-500 mt-1">Issued to: <span className="font-medium text-gray-700">{cert.participantName}</span></p>
                <p className="text-sm text-gray-400 mt-1">
                  Date: {new Date(cert.eventDate).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => handleDownload(cert.eventId)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-3 rounded-lg font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}