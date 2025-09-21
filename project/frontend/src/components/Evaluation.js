import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Upload, 
  File, 
  X, 
  ArrowLeft, 
  Play, 
  CheckCircle, 
  AlertCircle,
  BarChart3,
  Eye,
  Download
} from 'lucide-react';
import EvaluationModal from './EvaluationModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Evaluation = () => {
  const [jdFile, setJdFile] = useState(null);
  const [jdText, setJdText] = useState('');
  const [jdTitle, setJdTitle] = useState('');
  const [resumeFiles, setResumeFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // JD File Upload
  const onJdDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.toLowerCase().match(/\.(pdf|docx|txt)$/)) {
      toast.error('Only PDF, DOCX, and TXT files are supported for job descriptions');
      return;
    }

    setJdFile(file);
    setJdTitle(file.name);
    
    // Parse JD
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API}/parse-jd`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setJdText(response.data.text);
      toast.success('Job description parsed successfully');
    } catch (error) {
      toast.error('Error parsing job description');
      console.error(error);
    }
  }, []);

  // Resume Files Upload
  const onResumesDrop = useCallback((acceptedFiles) => {
    const validFiles = acceptedFiles.filter(file => 
      file.name.toLowerCase().match(/\.(pdf|docx|txt)$/)
    );
    
    if (validFiles.length !== acceptedFiles.length) {
      toast.warning('Some files were skipped. Only PDF, DOCX, and TXT files are supported.');
    }

    setResumeFiles(prev => [...prev, ...validFiles]);
    toast.success(`${validFiles.length} resume(s) added`);
  }, []);

  const { getRootProps: getJdRootProps, getInputProps: getJdInputProps, isDragActive: isJdDragActive } = useDropzone({
    onDrop: onJdDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxFiles: 1
  });

  const { getRootProps: getResumesRootProps, getInputProps: getResumesInputProps, isDragActive: isResumesDragActive } = useDropzone({
    onDrop: onResumesDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    multiple: true
  });

  const removeResumeFile = (index) => {
    setResumeFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleEvaluate = async () => {
    if (!jdText.trim()) {
      toast.error('Please upload a job description first');
      return;
    }

    if (resumeFiles.length === 0) {
      toast.error('Please upload at least one resume');
      return;
    }

    setLoading(true);
    setResults([]);

    const formData = new FormData();
    formData.append('jd_text', jdText);
    formData.append('jd_title', jdTitle);
    
    resumeFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await axios.post(`${API}/evaluate`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setResults(response.data.results);
      toast.success(`Evaluated ${response.data.results.length} resumes successfully`);
    } catch (error) {
      toast.error('Error evaluating resumes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'High': return 'text-green-400 bg-green-400/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'Low': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const viewDetails = (result) => {
    setSelectedResult(result);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="px-6 py-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to Home</span>
          </Link>
          <div className="text-2xl font-bold text-white">
            Resume<span className="text-purple-400">Relevance</span>
          </div>
          <Link to="/dashboard" className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors">
            <BarChart3 className="w-5 h-5" />
            <span className="font-semibold">Dashboard</span>
          </Link>
        </div>
      </nav>

      <div className="px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Resume Evaluation
            </h1>
            <p className="text-xl text-white/70">
              Upload job description and resumes to get instant relevance analysis
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            {/* Job Description Upload */}
            <div className="glass p-8 rounded-2xl">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
                <File className="w-6 h-6 text-purple-400" />
                <span>Job Description</span>
              </h2>
              
              <div 
                {...getJdRootProps()} 
                className={`file-upload-area p-8 text-center cursor-pointer transition-all duration-300 ${
                  isJdDragActive ? 'dragover' : ''
                }`}
              >
                <input {...getJdInputProps()} />
                <Upload className="w-12 h-12 text-white/50 mx-auto mb-4" />
                <p className="text-white mb-2">
                  {isJdDragActive ? 'Drop job description here...' : 'Drag & drop JD file here'}
                </p>
                <p className="text-white/50 text-sm">Supports PDF, DOCX, and TXT files</p>
              </div>

              {jdFile && (
                <div className="mt-6 p-4 glass rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <File className="w-5 h-5 text-purple-400" />
                      <span className="text-white font-medium">{jdFile.name}</span>
                    </div>
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  {jdText && (
                    <div className="mt-4 p-4 bg-black/20 rounded-lg">
                      <p className="text-white/70 text-sm line-clamp-3">{jdText.substring(0, 200)}...</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Resume Upload */}
            <div className="glass p-8 rounded-2xl">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
                <Upload className="w-6 h-6 text-purple-400" />
                <span>Resumes ({resumeFiles.length})</span>
              </h2>
              
              <div 
                {...getResumesRootProps()} 
                className={`file-upload-area p-8 text-center cursor-pointer transition-all duration-300 ${
                  isResumesDragActive ? 'dragover' : ''
                }`}
              >
                <input {...getResumesInputProps()} />
                <Upload className="w-12 h-12 text-white/50 mx-auto mb-4" />
                <p className="text-white mb-2">
                  {isResumesDragActive ? 'Drop resume files here...' : 'Drag & drop resume files here'}
                </p>
                <p className="text-white/50 text-sm">Supports multiple PDF, DOCX, and TXT files</p>
              </div>

              {resumeFiles.length > 0 && (
                <div className="mt-6 space-y-2 max-h-48 overflow-y-auto">
                  {resumeFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 glass rounded-lg">
                      <div className="flex items-center space-x-3">
                        <File className="w-4 h-4 text-purple-400" />
                        <span className="text-white text-sm">{file.name}</span>
                      </div>
                      <button
                        onClick={() => removeResumeFile(index)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Evaluate Button */}
          <div className="text-center mb-8">
            <button
              onClick={handleEvaluate}
              disabled={loading || !jdText || resumeFiles.length === 0}
              className="btn-hover glass px-12 py-4 rounded-full text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3 mx-auto"
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Evaluating...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>Start Evaluation</span>
                </>
              )}
            </button>
          </div>

          {/* Results */}
          {results.length > 0 && (
            <div className="glass p-8 rounded-2xl">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
                <BarChart3 className="w-6 h-6 text-purple-400" />
                <span>Evaluation Results</span>
              </h2>

              <div className="grid gap-4">
                {results.map((result, index) => (
                  <div key={index} className="glass p-6 rounded-xl">
                    {result.error ? (
                      <div className="flex items-center space-x-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-white font-medium">{result.filename}</span>
                        <span className="text-red-400 text-sm">Error: {result.error}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <File className="w-5 h-5 text-purple-400" />
                          <span className="text-white font-medium">{result.filename}</span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getVerdictColor(result.verdict)}`}>
                            {result.verdict}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`text-2xl font-bold ${getScoreColor(result.score)}`}>
                            {result.score}/100
                          </span>
                          <button
                            onClick={() => viewDetails(result)}
                            className="flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Details</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Evaluation Modal */}
      {showModal && selectedResult && (
        <EvaluationModal
          result={selectedResult}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default Evaluation;