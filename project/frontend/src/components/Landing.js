import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload, BarChart3, Users, Zap, Shield, Clock } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold text-white">
            Resume<span className="text-purple-400">Relevance</span>
          </div>
          <div className="hidden md:flex space-x-8 text-white/80">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link to="/skills" className="hover:text-white transition-colors">Skills</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center fade-in">
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              Automated Resume
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                Relevance Check
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/70 mb-12 max-w-3xl mx-auto leading-relaxed">
              Streamline your placement process with AI-powered resume evaluation. 
              Get instant relevance scores, missing skills analysis, and smart recommendations.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link 
                to="/evaluate" 
                className="btn-hover glass px-8 py-4 rounded-full text-white font-semibold text-lg flex items-center space-x-2 min-w-[200px] justify-center"
              >
                <span>Try Demo</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <Link 
                to="/dashboard" 
                className="px-8 py-4 rounded-full text-white font-semibold text-lg border-2 border-white/30 hover:border-white/60 transition-all flex items-center space-x-2 min-w-[200px] justify-center"
              >
                <BarChart3 className="w-5 h-5" />
                <span>View Dashboard</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Floating cards animation */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 glass w-20 h-20 rounded-2xl opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-20 glass w-16 h-16 rounded-full opacity-30 animate-bounce"></div>
          <div className="absolute bottom-32 left-1/4 glass w-12 h-12 rounded-xl opacity-25"></div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-16">
            Powerful Features for
            <span className="block text-purple-400">Placement Teams</span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Upload className="w-8 h-8" />,
                title: "Smart File Processing",
                description: "Support for PDF, DOCX, and TXT files with intelligent OCR for scanned documents"
              },
              {
                icon: <BarChart3 className="w-8 h-8" />,
                title: "AI-Powered Scoring",
                description: "Advanced ML algorithms analyze resumes with 0-100 relevance scores and detailed breakdowns"
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Bulk Evaluation",
                description: "Process hundreds of resumes simultaneously with real-time progress tracking"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Instant Results",
                description: "Get High/Medium/Low verdicts with missing skills analysis in seconds"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Skill Management",
                description: "Customizable skill database tailored to your specific job requirements"
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: "Historical Dashboard",
                description: "Track all evaluations with advanced filtering and CSV export capabilities"
              }
            ].map((feature, index) => (
              <div key={index} className="glass p-8 rounded-2xl card-hover fade-in">
                <div className="text-purple-400 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/70 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-16">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload Job Description",
                description: "Upload your JD in PDF, DOCX, or TXT format. Our AI extracts key requirements and skills automatically."
              },
              {
                step: "02", 
                title: "Upload Resumes",
                description: "Drag and drop multiple resumes. We support batch processing with OCR for scanned documents."
              },
              {
                step: "03",
                title: "Get Smart Analysis",
                description: "Receive detailed scores, verdicts, and missing skills analysis with actionable insights."
              }
            ].map((step, index) => (
              <div key={index} className="text-center fade-in">
                <div className="glass w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-purple-400">
                  {step.step}
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
                <p className="text-white/70 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass p-12 rounded-3xl fade-in">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Transform Your Hiring Process?
            </h2>
            <p className="text-xl text-white/70 mb-8">
              Join hundreds of placement teams using AI to make smarter hiring decisions.
            </p>
            <Link 
              to="/evaluate" 
              className="btn-hover glass px-10 py-5 rounded-full text-white font-bold text-xl inline-flex items-center space-x-3"
            >
              <span>Start Evaluating</span>
              <ArrowRight className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-2xl font-bold text-white mb-4">
            Resume<span className="text-purple-400">Relevance</span>
          </div>
          <p className="text-white/50">
            Automated Resume Relevance Check System for College Placement Teams
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;