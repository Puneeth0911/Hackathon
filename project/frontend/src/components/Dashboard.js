import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  BarChart3, 
  Filter, 
  Download, 
  Eye, 
  Search,
  TrendingUp,
  Users,
  Award,
  Calendar
} from 'lucide-react';
import EvaluationModal from './EvaluationModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [evaluations, setEvaluations] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    scoreMin: '',
    scoreMax: '',
    verdict: '',
    jdTitle: ''
  });
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchEvaluations();
    fetchStats();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.scoreMin) params.append('score_min', filters.scoreMin);
      if (filters.scoreMax) params.append('score_max', filters.scoreMax);
      if (filters.verdict) params.append('verdict', filters.verdict);
      if (filters.jdTitle) params.append('jd_title', filters.jdTitle);

      const response = await axios.get(`${API}/evaluations?${params}`);
      setEvaluations(response.data.evaluations);
    } catch (error) {
      toast.error('Error fetching evaluations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setLoading(true);
    fetchEvaluations();
  };

  const clearFilters = () => {
    setFilters({
      scoreMin: '',
      scoreMax: '',
      verdict: '',
      jdTitle: ''
    });
    setLoading(true);
    fetchEvaluations();
  };

  const downloadCSV = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.scoreMin) params.append('score_min', filters.scoreMin);
      if (filters.scoreMax) params.append('score_max', filters.scoreMax);
      if (filters.verdict) params.append('verdict', filters.verdict);
      if (filters.jdTitle) params.append('jd_title', filters.jdTitle);

      const response = await axios.get(`${API}/export-csv?${params}`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'evaluations.csv';
      link.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('CSV downloaded successfully');
    } catch (error) {
      toast.error('Error downloading CSV');
      console.error(error);
    }
  };

  const viewDetails = async (evaluationId) => {
    try {
      const response = await axios.get(`${API}/evaluation/${evaluationId}`);
      setSelectedEvaluation(response.data);
      setShowModal(true);
    } catch (error) {
      toast.error('Error fetching evaluation details');
      console.error(error);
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
          <div className="flex space-x-2">
            <Link to="/evaluate" className="glass px-4 py-2 rounded-full text-white font-semibold hover:bg-white/20 transition-all">
              New Evaluation
            </Link>
            <Link to="/skills" className="glass px-4 py-2 rounded-full text-white font-semibold hover:bg-white/20 transition-all">
              Manage Skills
            </Link>
          </div>
        </div>
      </nav>

      <div className="px-6 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Dashboard
            </h1>
            <p className="text-xl text-white/70">
              Track and analyze resume evaluations
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center space-x-3 mb-2">
                <Users className="w-6 h-6 text-purple-400" />
                <span className="text-white/70">Total Evaluations</span>
              </div>
              <p className="text-3xl font-bold text-white">{stats.total_evaluations || 0}</p>
            </div>

            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center space-x-3 mb-2">
                <TrendingUp className="w-6 h-6 text-green-400" />
                <span className="text-white/70">Average Score</span>
              </div>
              <p className="text-3xl font-bold text-white">{stats.average_score || 0}/100</p>
            </div>

            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center space-x-3 mb-2">
                <Award className="w-6 h-6 text-green-400" />
                <span className="text-white/70">High Ratings</span>
              </div>
              <p className="text-3xl font-bold text-white">{stats.verdict_distribution?.High || 0}</p>
            </div>

            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center space-x-3 mb-2">
                <BarChart3 className="w-6 h-6 text-purple-400" />
                <span className="text-white/70">Success Rate</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {stats.total_evaluations > 0 
                  ? Math.round(((stats.verdict_distribution?.High || 0) / stats.total_evaluations) * 100)
                  : 0}%
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="glass p-6 rounded-2xl mb-8">
            <div className="flex items-center space-x-2 mb-6">
              <Filter className="w-5 h-5 text-purple-400" />
              <span className="text-white font-semibold">Filters</span>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-white/70 text-sm mb-2">Min Score</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.scoreMin}
                  onChange={(e) => handleFilterChange('scoreMin', e.target.value)}
                  className="w-full px-4 py-2 bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-purple-400 focus:outline-none"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Max Score</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.scoreMax}
                  onChange={(e) => handleFilterChange('scoreMax', e.target.value)}
                  className="w-full px-4 py-2 bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-purple-400 focus:outline-none"
                  placeholder="100"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Verdict</label>
                <select
                  value={filters.verdict}
                  onChange={(e) => handleFilterChange('verdict', e.target.value)}
                  className="w-full px-4 py-2 bg-black/20 border border-white/20 rounded-lg text-white focus:border-purple-400 focus:outline-none"
                >
                  <option value="">All</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Job Description</label>
                <input
                  type="text"
                  value={filters.jdTitle}
                  onChange={(e) => handleFilterChange('jdTitle', e.target.value)}
                  className="w-full px-4 py-2 bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-purple-400 focus:outline-none"
                  placeholder="Search JD..."
                />
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={applyFilters}
                className="glass px-6 py-2 rounded-lg text-white font-semibold hover:bg-white/20 transition-all flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>Apply Filters</span>
              </button>
              <button
                onClick={clearFilters}
                className="px-6 py-2 rounded-lg text-white/70 font-semibold border border-white/20 hover:border-white/40 transition-all"
              >
                Clear
              </button>
              <button
                onClick={downloadCSV}
                className="glass px-6 py-2 rounded-lg text-white font-semibold hover:bg-white/20 transition-all flex items-center space-x-2 ml-auto"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Evaluations Table */}
          <div className="glass p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
              <BarChart3 className="w-6 h-6 text-purple-400" />
              <span>Recent Evaluations</span>
            </h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="loading-spinner mx-auto mb-4"></div>
                <p className="text-white/70">Loading evaluations...</p>
              </div>
            ) : evaluations.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/70 text-lg">No evaluations found</p>
                <Link to="/evaluate" className="glass px-6 py-3 rounded-lg text-white font-semibold hover:bg-white/20 transition-all inline-block mt-4">
                  Start First Evaluation
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Resume</th>
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Job Description</th>
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Score</th>
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Verdict</th>
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Date</th>
                      <th className="text-left text-white/70 font-semibold py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evaluations.map((evaluation, index) => (
                      <tr key={evaluation.id} className={`${index % 2 === 0 ? 'bg-white/5' : ''} hover:bg-white/10 transition-colors`}>
                        <td className="py-4 px-4">
                          <span className="text-white font-medium">{evaluation.filename}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-white/70">{evaluation.jd_title}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-2xl font-bold ${getScoreColor(evaluation.score)}`}>
                            {evaluation.score}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getVerdictColor(evaluation.verdict)}`}>
                            {evaluation.verdict}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2 text-white/70">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(evaluation.timestamp).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <button
                            onClick={() => viewDetails(evaluation.id)}
                            className="flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Evaluation Modal */}
      {showModal && selectedEvaluation && (
        <EvaluationModal
          result={selectedEvaluation}
          onClose={() => setShowModal(false)}
          showRawText={true}
        />
      )}
    </div>
  );
};

export default Dashboard;