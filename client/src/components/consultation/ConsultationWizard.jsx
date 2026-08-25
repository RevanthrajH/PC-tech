import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  Cpu,
  Briefcase,
  Video,
  Database,
  ArrowRight,
  ArrowLeft,
  Search,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Sliders,
  DollarSign,
  Monitor,
  Zap,
  RotateCcw
} from 'lucide-react';
import axios from 'axios';
import RecommendationResultsPage from './RecommendationResultsPage';

const POPULAR_GAMES = [
  { name: 'Valorant', category: 'Esports / FPS', icon: '🎯' },
  { name: 'CS2 (Counter-Strike 2)', category: 'Esports / FPS', icon: '💣' },
  { name: 'Fortnite', category: 'Battle Royale', icon: '⚡' },
  { name: 'GTA V', category: 'Open World', icon: '🚗' },
  { name: 'Cyberpunk 2077', category: 'AAA / Ray Tracing', icon: '🌆' },
  { name: 'Red Dead Redemption 2', category: 'AAA / Open World', icon: '🤠' },
  { name: 'Minecraft', category: 'Sandbox / Modded', icon: '⛏️' },
  { name: 'Apex Legends', category: 'Battle Royale', icon: '🏹' },
  { name: 'Call of Duty: Warzone', category: 'Esports / FPS', icon: '🎖️' },
  { name: 'Black Myth: Wukong', category: 'AAA / Unreal Engine 5', icon: '🐒' },
  { name: 'Elden Ring', category: 'Action RPG', icon: '⚔️' },
  { name: 'Forza Horizon 5', category: 'Racing Simulator', icon: '🏎️' }
];

const POPULAR_SOFTWARE = [
  { name: 'AutoCAD', category: 'CAD Drafting' },
  { name: 'SolidWorks', category: '3D Mechanical Design' },
  { name: 'CATIA', category: 'Aerospace / Automotive CAD' },
  { name: 'MATLAB', category: 'Numerical Computing' },
  { name: 'ANSYS', category: 'Simulation / FEA / CFD' },
  { name: 'Revit', category: 'Architectural BIM' },
  { name: 'Fusion 360', category: 'Product Design' },
  { name: 'Premiere Pro', category: 'Video Editing' },
  { name: 'DaVinci Resolve', category: 'Video & Color Grading' },
  { name: 'After Effects', category: 'Motion Graphics / VFX' },
  { name: 'Blender', category: '3D Modeling & Rendering' },
  { name: 'Maya / 3ds Max', category: '3D Animation' },
  { name: 'VS Code', category: 'Programming IDE' },
  { name: 'Visual Studio', category: 'C++ / .NET Development' },
  { name: 'Android Studio', category: 'Mobile App Development' },
  { name: 'Docker / Kubernetes', category: 'Containerization' },
  { name: 'PyTorch / TensorFlow', category: 'AI & Deep Learning' },
  { name: 'Jupyter Lab', category: 'Data Science' }
];

export default function ConsultationWizard({ setActiveTab }) {
  // Main Questionnaire State
  const [step, setStep] = useState(1);
  const [purpose, setPurpose] = useState(''); // GAMING, ENGINEERING, OFFICE, CREATOR, DATA_SCIENCE
  
  // Specific answers
  const [gamingLevels, setGamingLevels] = useState([]);
  const [selectedGames, setSelectedGames] = useState([]);
  const [gameSearch, setGameSearch] = useState('');
  const [resolution, setResolution] = useState('1440p');
  const [performanceLevel, setPerformanceLevel] = useState('High FPS');
  const [streamingRequirement, setStreamingRequirement] = useState('No');
  
  // Engineering / Creation / Office / Data Science fields
  const [studyField, setStudyField] = useState('Engineering');
  const [selectedSoftware, setSelectedSoftware] = useState([]);
  const [softwareSearch, setSoftwareSearch] = useState('');
  const [workload, setWorkload] = useState('Moderate');
  const [cadUsage, setCadUsage] = useState('Moderate');
  const [programmingUsage, setProgrammingUsage] = useState('Basic');
  const [vmUsage, setVmUsage] = useState('Sometimes');
  const [creationTypes, setCreationTypes] = useState([]);
  const [dataScienceWorkloads, setDataScienceWorkloads] = useState([]);
  const [gpuRequirement, setGpuRequirement] = useState('CUDA / NVIDIA preferred');
  const [cpuPreference, setCpuPreference] = useState('No preference');
  const [gpuPreference, setGpuPreference] = useState('No preference');
  const [monitorCount, setMonitorCount] = useState(1);
  
  // Common hardware requirements
  const [budgetOption, setBudgetOption] = useState('70000-100000');
  const [customBudget, setCustomBudget] = useState('90000');
  const [ramRequirement, setRamRequirement] = useState('16GB');
  const [storageRequirement, setStorageRequirement] = useState('1TB SSD');
  const [upgradePlans, setUpgradePlans] = useState(['Yes — GPU', 'Yes — RAM']);
  const [purchaseTimeframe, setPurchaseTimeframe] = useState('THIS_WEEK');

  // Recommendation Results State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // LocalStorage progress persistence (Part 23)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('pctech_consultation_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.purpose) setPurpose(parsed.purpose);
        if (parsed.step && parsed.step > 1) setStep(parsed.step);
        if (parsed.gamingLevels) setGamingLevels(parsed.gamingLevels);
        if (parsed.selectedGames) setSelectedGames(parsed.selectedGames);
        if (parsed.resolution) setResolution(parsed.resolution);
        if (parsed.performanceLevel) setPerformanceLevel(parsed.performanceLevel);
        if (parsed.streamingRequirement) setStreamingRequirement(parsed.streamingRequirement);
        if (parsed.budgetOption) setBudgetOption(parsed.budgetOption);
        if (parsed.customBudget) setCustomBudget(parsed.customBudget);
        if (parsed.ramRequirement) setRamRequirement(parsed.ramRequirement);
        if (parsed.storageRequirement) setStorageRequirement(parsed.storageRequirement);
        if (parsed.upgradePlans) setUpgradePlans(parsed.upgradePlans);
        if (parsed.purchaseTimeframe) setPurchaseTimeframe(parsed.purchaseTimeframe);
        if (parsed.selectedSoftware) setSelectedSoftware(parsed.selectedSoftware);
        if (parsed.studyField) setStudyField(parsed.studyField);
        if (parsed.workload) setWorkload(parsed.workload);
      }
    } catch (e) {
      console.warn('Could not restore consultation draft', e);
    }
  }, []);

  // Save progress changes to localStorage
  useEffect(() => {
    try {
      const draft = {
        step,
        purpose,
        gamingLevels,
        selectedGames,
        resolution,
        performanceLevel,
        streamingRequirement,
        budgetOption,
        customBudget,
        ramRequirement,
        storageRequirement,
        upgradePlans,
        purchaseTimeframe,
        selectedSoftware,
        studyField,
        workload
      };
      localStorage.setItem('pctech_consultation_draft', JSON.stringify(draft));
    } catch (e) {}
  }, [step, purpose, gamingLevels, selectedGames, resolution, performanceLevel, streamingRequirement, budgetOption, customBudget, ramRequirement, storageRequirement, upgradePlans, purchaseTimeframe, selectedSoftware, studyField, workload]);

  // Calculate Effective Numeric Budget
  const getNumericBudget = () => {
    if (budgetOption === '30000-50000') return 45000;
    if (budgetOption === '50000-70000') return 65000;
    if (budgetOption === '70000-100000') return 89999;
    if (budgetOption === '100000-150000') return 125000;
    if (budgetOption === '150000+') return 175000;
    return Number(customBudget) || 75000;
  };

  // Determine Total Steps depending on purpose
  const getTotalSteps = () => {
    return 8; // Consistent 8-stage consultation workflow
  };

  const handleNext = () => {
    setStep(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    if (confirm('Reset questionnaire answers and start fresh?')) {
      localStorage.removeItem('pctech_consultation_draft');
      setStep(1);
      setPurpose('');
      setSelectedGames([]);
      setSelectedSoftware([]);
      setAnalysisResult(null);
    }
  };

  // Submit Final Requirements to API
  const handleFindMyPC = async () => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        purpose,
        budget: getNumericBudget(),
        workload,
        targetGames: selectedGames,
        targetSoftware: selectedSoftware,
        resolution,
        performanceLevel,
        streamingRequirement,
        studyField,
        monitorCount,
        creationType: creationTypes,
        dataScienceWorkload: dataScienceWorkloads,
        ramRequirement,
        storageRequirement,
        cpuPreference,
        gpuPreference: gpuPreference !== 'No preference' ? gpuPreference : gpuRequirement,
        upgradePlans,
        purchaseTimeframe,
        rawAnswers: {
          gamingLevels,
          cadUsage,
          programmingUsage,
          vmUsage,
          budgetOption,
          customBudget
        }
      };

      const res = await axios.post('/api/consultation/submit-requirements', payload);
      setAnalysisResult(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to analyze PC requirements. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If recommendations have been generated, render the Results Page!
  if (analysisResult) {
    return (
      <RecommendationResultsPage
        analysisData={analysisResult}
        onEditRequirements={() => setAnalysisResult(null)}
        setActiveTab={setActiveTab}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-white font-sans animate-fadeIn">
      
      {/* Progress & Header Bar */}
      <div className="mb-8 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              SMART HARDWARE CONSULTATION
            </span>
            <span className="text-slate-400 font-mono">Step {step} of {getTotalSteps()}</span>
          </div>

          <div className="flex items-center space-x-3">
            {step > 1 && (
              <button
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center space-x-1"
                title="Restart Questionnaire"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 rounded-full transition-all duration-500 shadow-glow-cyan"
            style={{ width: `${(step / getTotalSteps()) * 100}%` }}
          />
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> {errorMessage}
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 1: MAIN PURPOSE SELECTION (PART 1) */}
      {/* ========================================================== */}
      {step === 1 && (
        <div className="space-y-8 animate-fadeIn">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
              Build Your Perfect PC
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tell us what you need. We'll recommend the right PC for your work, gaming, and budget.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            {[
              {
                id: 'GAMING',
                title: 'GAMING & STREAMING',
                icon: Gamepad2,
                desc: 'Gaming, competitive esports, AAA games, high-FPS titles, streaming and recording.',
                color: 'from-blue-600 to-cyan-500'
              },
              {
                id: 'ENGINEERING',
                title: 'ENGINEERING & STUDY',
                icon: Cpu,
                desc: 'Engineering software, CAD, simulation, programming, education, and technical workloads.',
                color: 'from-cyan-600 to-teal-500'
              },
              {
                id: 'OFFICE',
                title: 'OFFICE & BUSINESS',
                icon: Briefcase,
                desc: 'Office work, business applications, browsing, accounting, multi-monitor setups, and productivity.',
                color: 'from-indigo-600 to-blue-500'
              },
              {
                id: 'CREATOR',
                title: 'PRODUCTION & CREATION',
                icon: Video,
                desc: 'Video editing, VFX, 3D modeling, Blender, animation, rendering, photo editing, and content creation.',
                color: 'from-purple-600 to-pink-500'
              },
              {
                id: 'DATA_SCIENCE',
                title: 'DATA SCIENCE & OTHER',
                icon: Database,
                desc: 'Data science, AI/ML development, Python, research, virtual machines, and other professional workloads.',
                color: 'from-amber-600 to-orange-500'
              }
            ].map((cat) => {
              const isSelected = purpose === cat.id;
              const Icon = cat.icon;

              return (
                <div
                  key={cat.id}
                  onClick={() => { setPurpose(cat.id); }}
                  className={`p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-950/60 to-slate-900 border-cyan-500 shadow-glow-cyan scale-[1.02]'
                      : 'glass-panel border-white/10 hover:border-cyan-500/50 hover:bg-white/5'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-gradient-to-tr ${cat.color} shadow-glow`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                        isSelected ? 'bg-cyan-500 border-cyan-400 text-slate-950 font-black' : 'border-white/20'
                      }`}>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-slate-950" />}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold uppercase tracking-wide text-white group-hover:text-cyan-300 transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {cat.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleNext}
              disabled={!purpose}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center space-x-2 disabled:opacity-40"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 2: WORKLOAD & APPLICATION SELECTION */}
      {/* ========================================================== */}
      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          {purpose === 'GAMING' && (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 1 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">What type of gaming do you do?</h2>
                <p className="text-xs text-slate-400">Select all playstyles that apply to you.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'Casual Gaming',
                  'Competitive / Esports',
                  'AAA Gaming',
                  'AAA + High FPS',
                  'Gaming + Modded Games',
                  'Gaming + Streaming',
                  'Gaming + Recording',
                  'Gaming + Streaming + Recording'
                ].map((lvl) => {
                  const isSelected = gamingLevels.includes(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setGamingLevels(prev => isSelected ? prev.filter(x => x !== lvl) : [...prev, lvl]);
                      }}
                      className={`p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                          : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{lvl}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 ml-1" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {purpose === 'ENGINEERING' && (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 1 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">What are you studying or practicing?</h2>
                <p className="text-xs text-slate-400">Choose your technical discipline.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'Engineering (General)',
                  'Computer Science & IT',
                  'Mechanical Engineering',
                  'Civil & Structural',
                  'Electrical & Electronics',
                  'Architecture & Interior Design',
                  'Robotics & Automation',
                  'Other Technical Field'
                ].map((field) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() => setStudyField(field)}
                    className={`p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                      studyField === field
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {field}
                  </button>
                ))}
              </div>
            </>
          )}

          {purpose === 'OFFICE' && (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 1 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">What is your primary office workload?</h2>
                <p className="text-xs text-slate-400">Select your core business daily activity.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'General Office & Browsing',
                  'Advanced Excel & Large Datasets',
                  'Accounting (Tally / QuickBooks)',
                  'Web Applications & ERP',
                  'Frequent HD Video Meetings',
                  'Programming & DB Work'
                ].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWorkload(w)}
                    className={`p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                      workload === w
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </>
          )}

          {purpose === 'CREATOR' && (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 1 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">What do you create?</h2>
                <p className="text-xs text-slate-400">Select all creation formats you work in.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  '1080p Video Editing',
                  '4K Video Editing',
                  '8K RAW Video Editing',
                  'VFX & Motion Graphics',
                  '3D Modeling & Animation',
                  'Blender Cycles Rendering',
                  'Photo Editing & Graphics',
                  'Live Streaming & Content Creation'
                ].map((type) => {
                  const isSel = creationTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setCreationTypes(prev => isSel ? prev.filter(x => x !== type) : [...prev, type])}
                      className={`p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                        isSel
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                          : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {purpose === 'DATA_SCIENCE' && (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 1 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">What data science tasks do you run?</h2>
                <p className="text-xs text-slate-400">Select your computational focus.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'Machine Learning & Deep Learning',
                  'Local LLM Models (Ollama / Llama 3)',
                  'Python & Jupyter Data Analysis',
                  'Virtual Machines & Docker',
                  'CUDA Accelerated Research',
                  'High-Performance Data Pipelines'
                ].map((task) => {
                  const isSel = dataScienceWorkloads.includes(task);
                  return (
                    <button
                      key={task}
                      type="button"
                      onClick={() => setDataScienceWorkloads(prev => isSel ? prev.filter(x => x !== task) : [...prev, task])}
                      className={`p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                        isSel
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                          : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {task}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button
              onClick={handleBack}
              className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleNext}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 3: TARGET GAMES / SOFTWARE SELECTION */}
      {/* ========================================================== */}
      {step === 3 && (
        <div className="space-y-6 animate-fadeIn">
          {purpose === 'GAMING' ? (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 2 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">Which games do you play?</h2>
                <p className="text-xs text-slate-400">Select popular games to help calibrate hardware GPU & CPU allocation.</p>
              </div>

              {/* Game Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gameSearch}
                  onChange={(e) => setGameSearch(e.target.value)}
                  placeholder="Search games (e.g. Valorant, Cyberpunk, GTA V)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-white focus:outline-none"
                />
              </div>

              {/* Games Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {POPULAR_GAMES.filter(g => g.name.toLowerCase().includes(gameSearch.toLowerCase())).map((game) => {
                  const isSelected = selectedGames.includes(game.name);
                  return (
                    <button
                      key={game.name}
                      type="button"
                      onClick={() => {
                        setSelectedGames(prev => isSelected ? prev.filter(x => x !== game.name) : [...prev, game.name]);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500 shadow-glow-cyan'
                          : 'glass-panel border-white/10 hover:border-cyan-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg">{game.icon}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                      </div>
                      <h4 className="font-bold text-xs text-white mt-2">{game.name}</h4>
                      <p className="text-[10px] text-slate-400">{game.category}</p>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 2 of 8</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">Which software do you use regularly?</h2>
                <p className="text-xs text-slate-400">Select all applications you run on your machine.</p>
              </div>

              {/* Software Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={softwareSearch}
                  onChange={(e) => setSoftwareSearch(e.target.value)}
                  placeholder="Search software (e.g. AutoCAD, Blender, Premiere Pro)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-white focus:outline-none"
                />
              </div>

              {/* Software Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {POPULAR_SOFTWARE.filter(s => s.name.toLowerCase().includes(softwareSearch.toLowerCase())).map((soft) => {
                  const isSelected = selectedSoftware.includes(soft.name);
                  return (
                    <button
                      key={soft.name}
                      type="button"
                      onClick={() => {
                        setSelectedSoftware(prev => isSelected ? prev.filter(x => x !== soft.name) : [...prev, soft.name]);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? 'bg-purple-500/20 border-purple-500 shadow-glow'
                          : 'glass-panel border-white/10 hover:border-purple-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white">{soft.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-purple-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">{soft.category}</p>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5">
              <ArrowLeft className="w-4 h-4" /> <span>Back</span>
            </button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5">
              <span>Continue</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 4: RESOLUTION & PERFORMANCE TARGETS */}
      {/* ========================================================== */}
      {step === 4 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 3 & 4 of 8</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">What resolution and performance do you target?</h2>
            <p className="text-xs text-slate-400">Determines graphics throughput and display fidelity.</p>
          </div>

          {/* Resolution Options */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">Target Display Resolution</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: '1080p', label: '1080p (Full HD)', desc: 'Standard Esports' },
                { id: '1440p', label: '1440p (2K QHD)', desc: 'Sharp & Crisp' },
                { id: '4K', label: '4K (Ultra HD)', desc: 'Maximum Detail' },
                { id: 'Not Sure', label: 'Not Sure', desc: 'Auto Recommend' }
              ].map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setResolution(res.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    resolution === res.id
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  <span className="font-extrabold text-xs text-white block">{res.label}</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{res.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Performance Target */}
          <div className="space-y-2 pt-4">
            <label className="block text-xs font-bold text-slate-300">Frame Rate & Workload Performance</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                '60 FPS / Standard',
                'High FPS',
                '144 FPS+',
                '240 FPS+',
                'Maximum Quality',
                'Balanced'
              ].map((perf) => (
                <button
                  key={perf}
                  type="button"
                  onClick={() => setPerformanceLevel(perf)}
                  className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                    performanceLevel === perf
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  {perf}
                </button>
              ))}
            </div>
          </div>

          {/* Streaming Check */}
          <div className="space-y-2 pt-4">
            <label className="block text-xs font-bold text-slate-300">Do you want to stream or record?</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                'No',
                'Yes — Casual Streaming',
                'Yes — Pro Streaming',
                'Gaming + Recording'
              ].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStreamingRequirement(st)}
                  className={`p-3 rounded-2xl border text-center text-xs font-bold transition-all ${
                    streamingRequirement === st
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5">
              <ArrowLeft className="w-4 h-4" /> <span>Back</span>
            </button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5">
              <span>Continue</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 5: BUDGET SELECTION (PART 2 - QUESTION 6) */}
      {/* ========================================================== */}
      {step === 5 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 5 of 8</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">What is your PC budget?</h2>
            <p className="text-xs text-slate-400">We will recommend the highest performance configuration within your budget.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: '30000-50000', label: '₹30,000 – ₹50,000', desc: 'Entry-Level / Esports' },
              { id: '50000-70000', label: '₹50,000 – ₹70,000', desc: 'Mainstream 1080p' },
              { id: '70000-100000', label: '₹70,000 – ₹1,00,000', desc: '1440p High-Performance' },
              { id: '100000-150000', label: '₹1,00,000 – ₹1,50,000', desc: 'Enthusiast & Pro Creator' },
              { id: '150000+', label: '₹1,50,000+', desc: 'Flagship 4K & Workstation' },
              { id: 'CUSTOM', label: 'Custom Budget', desc: 'Enter exact amount' }
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBudgetOption(b.id)}
                className={`p-5 rounded-3xl border text-left transition-all ${
                  budgetOption === b.id
                    ? 'bg-gradient-to-br from-blue-950/80 to-cyan-950/60 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                    : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                }`}
              >
                <span className="font-extrabold text-sm text-white block font-mono">{b.label}</span>
                <span className="text-[10px] text-slate-400 mt-1 block">{b.desc}</span>
              </button>
            ))}
          </div>

          {/* Custom Budget Input */}
          {budgetOption === 'CUSTOM' && (
            <div className="p-5 rounded-2xl glass-panel border border-cyan-500/40 space-y-2 animate-fadeIn">
              <label className="block text-xs font-bold text-slate-200">Enter Exact Budget Amount (in Indian Rupees ₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-cyan-400 font-mono">₹</span>
                <input
                  type="number"
                  min="25000"
                  max="1000000"
                  value={customBudget}
                  onChange={(e) => setCustomBudget(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 rounded-xl glass-input text-base font-extrabold text-white font-mono focus:outline-none"
                  placeholder="e.g. 85000"
                />
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5">
              <ArrowLeft className="w-4 h-4" /> <span>Back</span>
            </button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5">
              <span>Continue</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 6: RAM & STORAGE REQUIREMENTS (WITH SMART WARNING) */}
      {/* ========================================================== */}
      {step === 6 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 6 of 8</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">How much RAM & Storage do you need?</h2>
            <p className="text-xs text-slate-400">Select memory and fast NVMe SSD capacity.</p>
          </div>

          {/* RAM Selection */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-300">Memory (RAM) Preference</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {['8GB', '16GB', '32GB', '64GB+', 'Not Sure'].map((ram) => (
                <button
                  key={ram}
                  type="button"
                  onClick={() => setRamRequirement(ram)}
                  className={`p-4 rounded-2xl border text-center font-bold text-xs transition-all ${
                    ramRequirement === ram
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  <span className="font-mono text-sm block">{ram}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {ram === '8GB' ? 'Basic Entry' : ram === '16GB' ? 'Recommended' : ram === '32GB' ? 'Heavy / Pro' : ram === '64GB+' ? 'Workstation' : 'Auto'}
                  </span>
                </button>
              ))}
            </div>

            {/* Smart RAM Warning (Part 2 - Question 7 requirement) */}
            {ramRequirement === '8GB' && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs animate-fadeIn">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-amber-300">Your selected RAM may limit this workload.</h4>
                  <p className="text-amber-200/90 leading-relaxed">
                    Modern gaming titles and multithreaded rendering applications frequently exceed 12GB+ system memory with background tasks running. We strongly recommend <strong>16GB or 32GB RAM</strong> for stable frame pacing and zero memory bottlenecks.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Storage Selection */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <label className="block text-xs font-bold text-slate-300">Storage (NVMe SSD) Preference</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: '500GB SSD', label: '500GB Gen4 SSD', desc: 'OS + Core Games' },
                { id: '1TB SSD', label: '1TB Gen4 SSD', desc: 'Most Popular Choice' },
                { id: '2TB SSD', label: '2TB Ultra Fast SSD', desc: 'Large Game Library & 4K' },
                { id: '2TB+', label: '2TB+ High Capacity', desc: 'Massive Storage' },
                { id: 'SSD + HDD', label: 'SSD + HDD Combo', desc: 'Fast Boot + Bulk Media' },
                { id: 'Not Sure', label: 'Not Sure', desc: 'System Optimized' }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStorageRequirement(st.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    storageRequirement === st.id
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  <span className="font-bold text-xs text-white block">{st.label}</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{st.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5">
              <ArrowLeft className="w-4 h-4" /> <span>Back</span>
            </button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5">
              <span>Continue</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 7: UPGRADE PLANS & PURCHASE TIMEFRAME (PART 14) */}
      {/* ========================================================== */}
      {step === 7 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">QUESTION 7 of 8</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">Future upgrades & purchase urgency</h2>
            <p className="text-xs text-slate-400">Helps us select the right motherboard, PSU headroom, and fulfillment tier.</p>
          </div>

          {/* Upgrades */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-300">Do you plan to upgrade your PC later?</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                'No (Keep As Is)',
                'Maybe Later',
                'Yes — GPU Upgrade',
                'Yes — RAM Upgrade',
                'Yes — Storage Expansion',
                'Yes — CPU Upgrade'
              ].map((up) => {
                const isSel = upgradePlans.includes(up);
                return (
                  <button
                    key={up}
                    type="button"
                    onClick={() => setUpgradePlans(prev => isSel ? prev.filter(x => x !== up) : [...prev, up])}
                    className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                      isSel
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                    }`}
                  >
                    {up}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Purchase Urgency (Part 14) */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <label className="block text-xs font-bold text-slate-300">When do you need your PC?</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'RIGHT_NOW', label: 'I want it right now', desc: 'Prioritize in-stock & immediate dispatch' },
                { id: 'THIS_WEEK', label: 'Within this week', desc: 'Fast turn-key fulfillment & bench testing' },
                { id: 'THIS_MONTH', label: 'Within this month', desc: 'Plan & reserve pre-order configuration' },
                { id: 'RESEARCHING', label: "I'm just researching", desc: 'Save requirements & compare builds' },
                { id: 'NOT_DECIDED', label: 'Not decided yet', desc: 'Explore consultation options' }
              ].map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setPurchaseTimeframe(tf.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    purchaseTimeframe === tf.id
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'glass-panel border-white/10 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  <span className="font-bold text-xs text-white block">{tf.label}</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{tf.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-white/10">
            <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center space-x-1.5">
              <ArrowLeft className="w-4 h-4" /> <span>Back</span>
            </button>
            <button onClick={handleNext} className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5">
              <span>Review Summary</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STEP 8: SMART REQUIREMENT SUMMARY (PART 8) */}
      {/* ========================================================== */}
      {step === 8 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">STEP 8 of 8 — FINAL REVIEW</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">Your PC Requirements Summary</h2>
            <p className="text-xs text-slate-400">Review your selected profile before our engine runs database-grounded product matching.</p>
          </div>

          {/* Summary Card */}
          <div className="p-6 rounded-3xl glass-panel-glow border border-cyan-500/40 bg-[#090d16]/90 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Primary Purpose</span>
                <span className="font-extrabold text-white mt-1 text-sm block">{purpose}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Calculated Budget</span>
                <span className="font-extrabold text-cyan-300 font-mono mt-1 text-sm block">
                  ₹{getNumericBudget().toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Resolution</span>
                <span className="font-extrabold text-white mt-1 text-sm block">{resolution}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Target RAM</span>
                <span className="font-extrabold text-white mt-1 text-sm block">{ramRequirement}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Storage</span>
                <span className="font-extrabold text-white mt-1 text-sm block">{storageRequirement}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Streaming</span>
                <span className="font-extrabold text-white mt-1 text-sm block">{streamingRequirement}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Purchase Urgency</span>
                <span className="font-extrabold text-amber-300 mt-1 text-sm block">
                  {purchaseTimeframe.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Upgrade Plans</span>
                <span className="font-semibold text-slate-200 mt-1 block">
                  {upgradePlans.length > 0 ? upgradePlans.join(', ') : 'Standard'}
                </span>
              </div>
            </div>

            {/* Selected Games/Software */}
            {(selectedGames.length > 0 || selectedSoftware.length > 0) && (
              <div className="pt-4 border-t border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Target Applications:</span>
                <div className="flex flex-wrap gap-2">
                  {selectedGames.map(g => (
                    <span key={g} className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-300 text-xs font-semibold border border-cyan-500/20">
                      🎮 {g}
                    </span>
                  ))}
                  {selectedSoftware.map(s => (
                    <span key={s} className="px-3 py-1 rounded-xl bg-purple-500/10 text-purple-300 text-xs font-semibold border border-purple-500/20">
                      ⚙️ {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons (Part 8: Edit Requirements & Find My PC) */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <button
              onClick={() => setStep(1)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Edit Requirements</span>
            </button>

            <button
              onClick={handleFindMyPC}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-black text-sm uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className="w-5 h-5 text-slate-950 animate-pulse" />
              <span>{isSubmitting ? 'Matching Hardware Database...' : 'Find My PC'}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
