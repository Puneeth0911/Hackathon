import React from 'react';
import { X, File, BarChart3, AlertTriangle, CheckCircle } from 'lucide-react';

const EvaluationModal = ({ result, onClose, showRawText = false }) => {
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

  const getBarColor = (score) => {
    if (score >= 0.75) return 'bg-green-400';
    if (score >= 0.5) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <File className="w-6 h-6 text-purple-400" />
            <h2 className="text-2xl font-bold text-white">{result.filename}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Score Overview */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="text-center">
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(result.score)}`}>
                {result.score}/100
              </div>
              <div className={`inline-flex px-4 py-2 rounded-full text-lg font-semibold ${getVerdictColor(result.verdict)}`}>
                {result.verdict} Match
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-purple-400" />
                <span>Score Breakdown</span>
              </h3>

              {/* Hard Skills */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Hard Skills Match</span>
                  <span className="font-semibold">{Math.round(result.breakdown.hard * 100)}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${getBarColor(result.breakdown.hard)}`}
                    style={{ width: `${result.breakdown.hard * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Soft Skills */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Semantic Similarity</span>
                  <span className="font-semibold">{Math.round(result.breakdown.soft * 100)}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${getBarColor(result.breakdown.soft)}`}
                    style={{ width: `${result.breakdown.soft * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Fuzzy Match */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Fuzzy Text Match</span>
                  <span className="font-semibold">{Math.round(result.breakdown.fuzzy * 100)}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${getBarColor(result.breakdown.fuzzy)}`}
                    style={{ width: `${result.breakdown.fuzzy * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Missing Skills */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              <span>Missing Skills ({result.missing_skills.length})</span>
            </h3>
            
            {result.missing_skills.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {result.missing_skills.map((skill, index) => (
                  <div key={index} className="glass p-3 rounded-lg">
                    <span className="text-orange-400 text-sm font-medium">{skill}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-green-400">
                <CheckCircle className="w-5 h-5" />
                <span>All required skills are present!</span>
              </div>
            )}
          </div>

          {/* Scoring Methodology */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Scoring Methodology</h3>
            <div className="glass p-4 rounded-lg">
              <p className="text-white/70 text-sm leading-relaxed">
                <strong className="text-white">Final Score = </strong>
                50% Hard Skills Match + 40% Semantic Similarity + 10% Fuzzy Text Match
              </p>
              <ul className="text-white/60 text-sm mt-3 space-y-1">
                <li>• <strong>Hard Skills:</strong> Direct keyword matching against curated skill list</li>
                <li>• <strong>Semantic Similarity:</strong> AI-powered content understanding using sentence transformers</li>
                <li>• <strong>Fuzzy Match:</strong> Approximate string matching for variations and typos</li>
              </ul>
            </div>
          </div>

          {/* Raw Text (if available) */}
          {showRawText && result.raw_text && (
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Extracted Resume Text</h3>
              <div className="glass p-4 rounded-lg max-h-60 overflow-y-auto">
                <pre className="text-white/70 text-sm whitespace-pre-wrap font-mono">
                  {result.raw_text}
                </pre>
              </div>
            </div>
          )}

          {/* Additional Info */}
          {result.timestamp && (
            <div className="text-center text-white/50 text-sm">
              Evaluated on {new Date(result.timestamp).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvaluationModal;