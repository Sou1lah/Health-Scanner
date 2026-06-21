import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, FileText, ChevronRight, Menu, X, User } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('upload');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Banner */}
      <div className="bg-[#ff5500] text-white text-xs font-semibold py-2 px-4 flex justify-center items-center gap-2 relative">
        <span className="w-2 h-2 rounded-full bg-white opacity-80"></span>
        AI Radiology Reports in 60 seconds • 50% off today only • Use code <span className="bg-white text-[#ff5500] px-1 rounded font-bold">SAVE50</span>
        <button className="absolute right-4 text-white hover:text-slate-200"><X size={14}/></button>
      </div>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded text-white">
                <FileText size={20} />
              </div>
              <span className="font-bold text-lg tracking-tight">AI Health Scanner</span>
            </div>
            <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600">
              <a href="#" className="hover:text-blue-600 border-b-2 border-transparent hover:border-blue-600 pb-1">How it Works</a>
              <a href="#" className="hover:text-blue-600 pb-1">Pricing</a>
              <a href="#" className="hover:text-blue-600 pb-1">Blog</a>
              <button className="bg-blue-600 text-white px-4 py-1.5 rounded shadow-sm hover:bg-blue-700 transition">Analyze Scan</button>
              
              <div className="h-6 w-px bg-slate-200 mx-2"></div>
              
              <a href="#" className="hover:text-blue-600">Log in</a>
              <button className="bg-blue-600 text-white px-4 py-1.5 rounded shadow-sm hover:bg-blue-700 transition">Sign up</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 py-12 flex flex-col items-center">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Start Your Analysis</h1>
          <p className="text-slate-500 text-sm">Provide scan details or upload a DICOM folder for auto-selection.</p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 w-full overflow-hidden">
          <div className="p-6">
            
            {/* Scan Type Toggle */}
            <div className="flex gap-2 mb-6">
              <button className="flex-1 bg-blue-600 text-white rounded-lg py-2.5 text-sm font-medium flex items-center justify-center gap-2 shadow-sm">
                <User size={16} />
                Human Scan
              </button>
              <button className="flex-1 bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-lg py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition">
                <span className="text-slate-400">⚡</span>
                Pet Scan (Vet)
              </button>
            </div>

            {/* Folder / File Toggle */}
            <div className="bg-slate-50 p-1 rounded-lg flex mb-6 border border-slate-200">
              <button className="flex-1 bg-white shadow-sm text-blue-600 text-sm font-medium py-1.5 rounded">Single Images</button>
              <button className="flex-1 text-slate-500 text-sm font-medium py-1.5 hover:text-slate-700">DICOM Folder (Auto Select)</button>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-blue-50 transition mb-6">
              <div className="bg-blue-100 p-3 rounded-full text-blue-600 mb-4">
                <UploadCloud size={24} />
              </div>
              <h3 className="font-semibold text-slate-700 mb-1">Upload Radiology Scans</h3>
              <p className="text-slate-500 text-sm mb-4">Drag and drop images here</p>
              <button className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded shadow-sm text-sm font-medium hover:bg-slate-50">
                Choose Files
              </button>
            </div>

            {/* Form Fields */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-700 mb-1 tracking-wider uppercase">
                Age (Years) <span className="text-red-500">*</span>
              </label>
              <input 
                type="number" 
                placeholder="e.g. 45" 
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="mb-6 cursor-pointer text-slate-500 text-sm flex items-center gap-1 hover:text-blue-600 transition">
              <ChevronRight size={16} /> Optional - improve analysis accuracy
            </div>

            <button className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg shadow-sm hover:bg-blue-700 transition">
              Analyze Scan
            </button>
            
            <p className="text-center text-xs text-slate-400 mt-4">
              50% off with code SAVE50 · Valid until April 30th · Results in 60 seconds
            </p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 p-1 rounded text-white">
                  <FileText size={16} />
                </div>
                <span className="font-bold text-slate-800 tracking-tight">AI Health Scanner</span>
              </div>
              <p className="text-slate-500 text-sm mb-6 max-w-sm">
                Providing swift, reliable, and accessible radiology interpretations for medical professionals, patients, and pet owners worldwide using cutting-edge AI technology.
              </p>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-600 cursor-pointer transition">𝕏</div>
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-100 hover:text-blue-600 cursor-pointer transition">in</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-xs uppercase text-slate-800 mb-4 tracking-wider">Company</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-blue-600">About Us</a></li>
                <li><a href="#" className="hover:text-blue-600">Contact</a></li>
                <li><a href="#" className="hover:text-blue-600">Our Mission</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-xs uppercase text-slate-800 mb-4 tracking-wider">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-blue-600">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-600">Blog</a></li>
                <li><a href="#" className="hover:text-blue-600">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-blue-600">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-slate-200">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-center max-w-3xl mx-auto mb-8">
              <p className="text-xs text-blue-800 font-medium leading-relaxed">
                <span className="font-bold">Note:</span> Powered by cutting-edge medical AI. For educational clinical insights only—not a substitute for professional medical advice. Always consult a licensed physician or veterinarian.
              </p>
            </div>
            <p className="text-center text-xs text-slate-400">
              © 2026 AI Health Scanner. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
