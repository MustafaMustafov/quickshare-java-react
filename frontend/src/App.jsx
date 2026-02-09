import React, { useState } from 'react';
import { Upload, Download, Copy, Check, ArrowLeft } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function App() {
  const [mode, setMode] = useState(null);
  const [file, setFile] = useState(null);
  const [shareCode, setShareCode] = useState('');
  const [downloadCode, setDownloadCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    setError('');
    
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be under 5MB');
        setFile(null);
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSend = async () => {
    if (!file) return;
    
    setLoading(true);
    setError('');

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: file.name,
          fileType: file.type,
          fileSize: file.size,
          fileData: base64,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setShareCode(data.code);
      setFile(null);
    } catch (err) {
      setError(err.message || 'Failed to upload file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReceive = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/download/${downloadCode}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Download failed');
      }

      const link = document.createElement('a');
      link.href = data.fileData;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloadCode('');
      setMode(null);
    } catch (err) {
      setError(err.message || 'Failed to download file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(shareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const goHome = () => {
    setMode(null);
    setFile(null);
    setShareCode('');
    setDownloadCode('');
    setError('');
    setCopied(false);
  };

  if (!mode && !shareCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">QuickShare</h1>
            <p className="text-gray-600">Send files securely with a simple code</p>
          </div>
          
          <div className="grid gap-4">
            <button
              onClick={() => setMode('send')}
              className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-2 border-transparent hover:border-blue-500"
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">Send</h2>
              <p className="text-gray-600">Upload a file and get a code</p>
            </button>
            
            <button
              onClick={() => setMode('receive')}
              className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-2 border-transparent hover:border-green-500"
            >
              <Download className="w-12 h-12 mx-auto mb-4 text-green-600" />
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">Receive</h2>
              <p className="text-gray-600">Enter a code to download</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'send' && !shareCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <button onClick={goHome} className="flex items-center text-gray-600 hover:text-gray-800 mb-6">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          
          <div className="text-center mb-6">
            <Upload className="w-16 h-16 mx-auto mb-4 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Send a File</h2>
            <p className="text-gray-600">Max file size: 5MB</p>
          </div>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                onChange={handleFileSelect}
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                {file ? (
                  <div>
                    <p className="text-gray-800 font-medium">{file.name}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-600">Click to select a file</p>
                )}
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleSend}
              disabled={!file || loading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Uploading...' : 'Generate Code'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (shareCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">File Uploaded!</h2>
            <p className="text-gray-600 mb-6">Share this code with the recipient</p>
            
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <p className="text-5xl font-bold text-blue-600 tracking-wider mb-4">{shareCode}</p>
              <button
                onClick={copyCode}
                className="flex items-center justify-center gap-2 mx-auto text-gray-600 hover:text-gray-800"
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    Copy Code
                  </>
                )}
              </button>
            </div>

            <p className="text-sm text-gray-500 mb-6">
              ⚠️ This file will be deleted after the first download
            </p>

            <button
              onClick={goHome}
              className="w-full bg-gray-100 text-gray-800 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Send Another File
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'receive') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <button onClick={goHome} className="flex items-center text-gray-600 hover:text-gray-800 mb-6">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          
          <div className="text-center mb-6">
            <Download className="w-16 h-16 mx-auto mb-4 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Receive a File</h2>
            <p className="text-gray-600">Enter the 6-digit code</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={downloadCode}
              onChange={(e) => setDownloadCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full text-center text-4xl font-bold tracking-widest border-2 border-gray-300 rounded-xl py-4 focus:border-green-500 focus:outline-none"
              maxLength="6"
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleReceive}
              disabled={downloadCode.length !== 6 || loading}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Downloading...' : 'Download File'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
