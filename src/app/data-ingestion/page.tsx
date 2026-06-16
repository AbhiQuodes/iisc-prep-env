/**
 * @file src/app/data-ingestion/page.tsx
 * @description Administrative interface for uploading and parsing the master .md file.
 */

'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export default function DataIngestionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.name.endsWith('.md')) {
        setFile(selectedFile);
        setStatus('idle');
        setMessage('');
      } else {
        setStatus('error');
        setMessage('Please upload a valid Markdown (.md) file.');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    setMessage('Parsing Markdown and generating distractors. Please wait...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'Data successfully ingested and synchronized.');
        setFile(null);
      } else {
        throw new Error(data.error || 'Failed to process the file.');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      setStatus('error');
      setMessage(error.message || 'An unexpected error occurred during ingestion.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pt-10">
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">Data Ingestion Engine</h1>
        <p className="text-sm font-mono text-slate-400">
          Upload your master syllabus Markdown file. The system will automatically parse the questions and generate simulated multiple-choice distractors.
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-glass-panel p-8 rounded-2xl space-y-8"
      >
        {/* Drag & Drop / Selection Area */}
        <div 
          className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-all ${
            file ? 'border-slate-500 bg-slate-800/20' : 'border-white/10 hover:border-slate-500 hover:bg-slate-800/10'
          }`}
        >
          <input 
            type="file" 
            accept=".md" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
          />
          
          {file ? (
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700">
                <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <div>
                <p className="text-slate-200 font-medium">{file.name}</p>
                <p className="text-xs font-mono text-slate-500 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
              <button 
                onClick={() => setFile(null)}
                className="text-xs font-mono text-slate-400 hover:text-slate-200 underline underline-offset-4 mt-2"
              >
                Remove File
              </button>
            </div>
          ) : (
            <div className="space-y-4 flex flex-col items-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700">
                <UploadCloud className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-slate-200 font-medium">Click to browse or drag your .md file here</p>
                <p className="text-xs font-mono text-slate-500 mt-1">Strictly supports standard Markdown format.</p>
              </div>
            </div>
          )}
        </div>

        {/* Status Indicators */}
        {status !== 'idle' && (
          <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-mono border ${
            status === 'uploading' ? 'bg-slate-800/50 border-slate-700 text-slate-300' :
            status === 'success' ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-400' :
            'bg-rose-900/20 border-rose-500/30 text-rose-400'
          }`}>
            {status === 'uploading' && <Loader2 className="w-5 h-5 animate-spin" />}
            {status === 'success' && <CheckCircle2 className="w-5 h-5" />}
            {status === 'error' && <AlertTriangle className="w-5 h-5" />}
            <span>{message}</span>
          </div>
        )}

        {/* Action Button */}
        <button 
          onClick={handleUpload}
          disabled={!file || status === 'uploading'}
          className="w-full py-3.5 bg-slate-200 hover:bg-white text-slate-900 disabled:opacity-50 disabled:hover:bg-slate-200 rounded-xl font-bold tracking-wide transition-all flex justify-center items-center gap-2"
        >
          {status === 'uploading' ? 'PROCESSING...' : 'INITIALIZE UPLOAD'}
        </button>
      </motion.div>
    </div>
  );
}