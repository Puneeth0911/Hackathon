import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Plus, 
  X, 
  Save, 
  Settings,
  Tag,
  Search
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SkillManager = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await axios.get(`${API}/skills`);
      setSkills(response.data.skills);
    } catch (error) {
      toast.error('Error fetching skills');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    
    if (skills.includes(newSkill.trim())) {
      toast.warning('Skill already exists');
      return;
    }

    setSkills(prev => [...prev, newSkill.trim()]);
    setNewSkill('');
    toast.success('Skill added (remember to save changes)');
  };

  const removeSkill = (index) => {
    const skillToRemove = skills[index];
    setSkills(prev => prev.filter((_, i) => i !== index));
    toast.success(`${skillToRemove} removed (remember to save changes)`);
  };

  const saveSkills = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/skills`, skills);
      toast.success('Skills updated successfully');
    } catch (error) {
      toast.error('Error updating skills');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const filteredSkills = skills.filter(skill => 
    skill.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addSkill();
    }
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
          <Link to="/dashboard" className="glass px-4 py-2 rounded-full text-white font-semibold hover:bg-white/20 transition-all">
            Dashboard
          </Link>
        </div>
      </nav>

      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 flex items-center justify-center space-x-3">
              <Settings className="w-12 h-12 text-purple-400" />
              <span>Skill Management</span>
            </h1>
            <p className="text-xl text-white/70">
              Customize the skill database for more accurate resume evaluation
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="loading-spinner mx-auto mb-4"></div>
              <p className="text-white/70">Loading skills...</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Add New Skill */}
              <div className="glass p-6 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
                  <Plus className="w-6 h-6 text-purple-400" />
                  <span>Add New Skill</span>
                </h2>
                
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Enter skill name..."
                    className="flex-1 px-4 py-3 bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-purple-400 focus:outline-none"
                  />
                  <button
                    onClick={addSkill}
                    className="glass px-6 py-3 rounded-lg text-white font-semibold hover:bg-white/20 transition-all flex items-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Skills List */}
              <div className="glass p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                    <Tag className="w-6 h-6 text-purple-400" />
                    <span>Current Skills ({skills.length})</span>
                  </h2>
                  
                  <button
                    onClick={saveSkills}
                    disabled={saving}
                    className="glass px-6 py-3 rounded-lg text-white font-semibold hover:bg-white/20 transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? (
                      <>
                        <div className="loading-spinner"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                  <div className="relative">
                    <Search className="w-5 h-5 text-white/50 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search skills..."
                      className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Skills Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
                  {filteredSkills.map((skill, index) => (
                    <div key={`${skill}-${index}`} className="glass p-3 rounded-lg flex items-center justify-between group">
                      <span className="text-white text-sm font-medium truncate">{skill}</span>
                      <button
                        onClick={() => removeSkill(skills.indexOf(skill))}
                        className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all ml-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {filteredSkills.length === 0 && searchTerm && (
                  <div className="text-center py-8">
                    <Search className="w-12 h-12 text-white/30 mx-auto mb-4" />
                    <p className="text-white/50">No skills found matching "{searchTerm}"</p>
                  </div>
                )}
              </div>

              {/* Guidelines */}
              <div className="glass p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Skill Management Guidelines</h3>
                <div className="space-y-3 text-white/70">
                  <p>• <strong className="text-white">Be Specific:</strong> Add specific technologies (e.g., "React.js" instead of just "JavaScript")</p>
                  <p>• <strong className="text-white">Include Variations:</strong> Add common abbreviations and full names (e.g., both "ML" and "Machine Learning")</p>
                  <p>• <strong className="text-white">Soft Skills:</strong> Include relevant soft skills like "Communication", "Leadership", etc.</p>
                  <p>• <strong className="text-white">Industry-Specific:</strong> Tailor skills to your industry and job requirements</p>
                  <p>• <strong className="text-white">Regular Updates:</strong> Keep the skill list updated as technology trends evolve</p>
                </div>
              </div>

              {/* Preset Categories */}
              <div className="glass p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Quick Add Categories</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      const webSkills = ["HTML5", "CSS3", "JavaScript ES6", "TypeScript", "Bootstrap", "Tailwind CSS"];
                      const newSkills = webSkills.filter(skill => !skills.includes(skill));
                      if (newSkills.length > 0) {
                        setSkills(prev => [...prev, ...newSkills]);
                        toast.success(`Added ${newSkills.length} web development skills`);
                      } else {
                        toast.info('All web development skills already present');
                      }
                    }}
                    className="glass p-4 rounded-lg text-left hover:bg-white/10 transition-all"
                  >
                    <h4 className="text-white font-semibold mb-2">Web Development</h4>
                    <p className="text-white/60 text-sm">HTML5, CSS3, JavaScript ES6, TypeScript, etc.</p>
                  </button>

                  <button
                    onClick={() => {
                      const dataSkills = ["Data Analysis", "Data Visualization", "Statistical Analysis", "SQL Optimization", "ETL", "Big Data"];
                      const newSkills = dataSkills.filter(skill => !skills.includes(skill));
                      if (newSkills.length > 0) {
                        setSkills(prev => [...prev, ...newSkills]);
                        toast.success(`Added ${newSkills.length} data science skills`);
                      } else {
                        toast.info('All data science skills already present');
                      }
                    }}
                    className="glass p-4 rounded-lg text-left hover:bg-white/10 transition-all"
                  >
                    <h4 className="text-white font-semibold mb-2">Data Science</h4>
                    <p className="text-white/60 text-sm">Data Analysis, Visualization, Statistical Analysis, etc.</p>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillManager;