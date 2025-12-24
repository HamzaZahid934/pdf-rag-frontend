import React, { useState } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState("");
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  // Upload PDF to backend
  const uploadPDF = async () => {
    if (!file) {
      setUploadMsg("Select a PDF file first.");
      return;
    }
    setUploadMsg("Uploading...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadMsg(`${data.message} — chunks stored: ${data.chunksStored}`);
      } else {
        setUploadMsg(data.error || "Upload failed");
      }
    } catch (err) {
      setUploadMsg(err.message);
    }
  };

  // Ask backend (RAG)
  const askQuestion = async () => {
    if (!query) return;
    setLoading(true);
    setAnswer("");
    setSources([]);
    try {
      const res = await fetch("http://localhost:5000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, match_count: 5 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnswer("Error: " + (data.error || "unknown"));
      } else {
        setAnswer(data.answer);
        setSources(data.sources || []);
      }
    } catch (err) {
      setAnswer(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-200 via-teal-100 to-green-200 p-6">
      <div className="w-full max-w-3xl bg-white/80 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-gray-200 transition-all duration-300">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-700 tracking-tight drop-shadow-lg mb-2 animate-fade-in">
            <span className="inline-block bg-gradient-to-r from-blue-500 via-green-400 to-teal-400 bg-clip-text text-transparent">
              PDF Chatbot
            </span>{" "}
            <span className="text-green-600">(RAG)</span>
          </h1>
          <p className="text-gray-500 mt-2 text-base font-medium">
            <span className="inline-block px-2 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold shadow-sm">
              Upload a PDF
            </span>{" "}
            and ask questions about its content.
          </p>
        </header>

        {/* Upload Section */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="inline-block w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold shadow">
              1
            </span>
            Upload PDF
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0])}
              className="block w-full sm:w-auto text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all duration-200"
            />
            <button
              onClick={uploadPDF}
              className="bg-gradient-to-r from-green-500 to-teal-400 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200"
            >
              Upload
            </button>
          </div>
          <span className="text-sm text-gray-600 mt-2 block">{uploadMsg}</span>
        </section>

        {/* Ask Section */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="inline-block w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold shadow">
              2
            </span>
            Ask a Question
          </h2>
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask something from the uploaded documents..."
              className="flex-1 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 transition shadow-sm text-lg"
            />
            <button
              onClick={askQuestion}
              disabled={loading}
              className={`bg-gradient-to-r from-blue-600 to-teal-500 text-white px-8 p-4 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 ${
                loading ? "opacity-60 cursor-not-allowed" : "hover:scale-105 hover:shadow-xl"
              }`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8z"
                    />
                  </svg>
                  Thinking...
                </span>
              ) : (
                "Ask"
              )}
            </button>
          </div>
        </section>

        {/* Answer Section */}
        {answer && (
          <section className="mt-6 p-6 bg-gradient-to-br from-blue-50 via-green-50 to-teal-50 border border-blue-200 rounded-xl shadow-md animate-fade-in">
            <h3 className="font-bold mb-2 text-blue-700 text-lg">Answer</h3>
            <div className="whitespace-pre-wrap text-gray-800 text-lg">{answer}</div>
          </section>
        )}

        {/* Sources Section */}
        {sources && sources.length > 0 && (
          <section className="mt-6">
            <h3 className="font-bold mb-3 text-green-700 text-lg">Sources (top matches)</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {sources.map((s) => (
                <div
                  key={s.id}
                  className="p-4 border border-gray-200 rounded-xl bg-white/80 shadow hover:shadow-lg transition-all duration-200"
                >
                  <div className="text-xs text-gray-500 mb-2 flex flex-wrap gap-2">
                    <span className="font-semibold text-gray-700">{s.source || "unknown"}</span>
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-mono">
                      chunk {s.chunk_index}
                    </span>
                    <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-mono">
                      similarity: {s.similarity ? Number(s.similarity).toFixed(3) : "N/A"}
                    </span>
                  </div>
                  <div className="text-gray-700">{s.content}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;