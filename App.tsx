import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { analyzeChart } from './services/geminiService';
import { AnalysisResult, HistoryItem } from './types';

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Generate learning context string from history
  const getLearningContext = () => {
    const recentHistory = history.slice(0, 5); // Use last 5 items for context
    if (recentHistory.length === 0) return "";

    return recentHistory
      .filter(item => item.outcome) // Only completed items
      .map(item => `Operação Anterior: ${item.result.prediction} na Estratégia [${item.result.strategies.join(', ')}] resultou em ${item.outcome}.`)
      .join('\n');
  };

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setCurrentHistoryId(null);
    setError(null);
    setLoading(true);

    try {
      const learningContext = getLearningContext();
      console.log("Contexto de aprendizado enviado:", learningContext);
      
      const analysis = await analyzeChart(file, learningContext);
      setResult(analysis);
      
      // Create new history item ID
      const newId = Date.now().toString();
      setCurrentHistoryId(newId);

      // Add to history
      const newItem: HistoryItem = {
        id: newId,
        timestamp: Date.now(),
        imageUrl: URL.createObjectURL(file), // create separate url for history
        result: analysis
      };
      setHistory(prev => [newItem, ...prev]);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido ao analisar imagem.");
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = (outcome: 'WIN' | 'LOSS') => {
    if (!currentHistoryId) return;

    // Update history state
    setHistory(prev => prev.map(item => {
        if (item.id === currentHistoryId) {
            return { ...item, outcome };
        }
        return item;
    }));
  };

  const getCurrentOutcome = () => {
    const item = history.find(h => h.id === currentHistoryId);
    return item?.outcome;
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setCurrentHistoryId(null);
    setError(null);
  };

  const loadFromHistory = (item: HistoryItem) => {
    setResult(item.result);
    setPreviewUrl(item.imageUrl);
    setCurrentHistoryId(item.id);
    setSelectedFile(null); // It's from history, not file input
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/95 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={handleReset}>
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              VelocTrade AI
            </span>
          </div>
          <div className="flex items-center space-x-4">
             <div className="hidden sm:flex items-center space-x-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
               <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
               <span>Sistema Online</span>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Intro Section (only show if no file selected and no result) */}
        {!selectedFile && !result && (
          <div className="text-center mb-12 animate-fade-in-up">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
              Domine o <span className="text-blue-500">OTC</span> com Inteligência Artificial
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Carregue o print do seu gráfico e deixe nossa IA analisar padrões de velas, suporte, resistência e tendências para te dar o sinal de entrada perfeito.
            </p>
          </div>
        )}

        {/* Upload Area */}
        <div className={`transition-all duration-500 ${result ? 'mb-8' : 'mb-12'}`}>
          {!selectedFile && !result ? (
            <FileUpload onFileSelect={handleFileSelect} isLoading={loading} />
          ) : (
            // Preview & Reset Mode
            <div className="bg-slate-800 rounded-xl overflow-hidden shadow-xl border border-slate-700 animate-fade-in">
              <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                 <h3 className="font-semibold text-slate-300 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Gráfico Analisado
                 </h3>
                 <button 
                   onClick={handleReset}
                   className="text-xs text-slate-400 hover:text-white hover:bg-slate-700 px-3 py-1 rounded transition-colors flex items-center"
                 >
                   <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                   </svg>
                   Nova Análise
                 </button>
              </div>
              {/* Only show image if not in result view or if explicitly desired, here we hide huge image when result is shown to save space, or keep it small */}
              {!result && (
                <div className="relative h-64 sm:h-80 w-full bg-slate-900 flex justify-center items-center">
                    {previewUrl && (
                    <img 
                        src={previewUrl} 
                        alt="Chart Preview" 
                        className={`max-h-full max-w-full object-contain ${loading ? 'opacity-50 blur-sm scale-95' : 'opacity-100 scale-100'} transition-all duration-700`} 
                    />
                    )}
                    
                    {loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                        <div className="relative w-20 h-20">
                            <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-700 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-full h-full border-t-4 border-blue-500 rounded-full animate-spin"></div>
                        </div>
                        <p className="mt-4 text-blue-400 font-medium animate-pulse">Analisando Algoritmo...</p>
                        <p className="text-xs text-slate-500 mt-2">Verificando padrões de vela e tendências</p>
                    </div>
                    )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-center animate-fade-in">
            <p className="font-semibold">Erro na análise</p>
            <p className="text-sm opacity-80">{error}</p>
            <button onClick={handleReset} className="mt-3 text-sm underline hover:text-rose-300">Tentar Novamente</button>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <AnalysisDisplay 
            result={result} 
            onFeedback={handleFeedback}
            currentOutcome={getCurrentOutcome()}
          />
        )}

        {/* Session History */}
        {history.length > 0 && !loading && !selectedFile && !result && (
             <div className="mt-12 animate-fade-in-up">
                <h3 className="text-xl font-bold text-slate-200 mb-6 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Histórico da Sessão
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {history.map((item) => (
                        <div 
                           key={item.id} 
                           onClick={() => loadFromHistory(item)}
                           className="bg-slate-800 border border-slate-700 rounded-lg p-4 cursor-pointer hover:border-blue-500 transition-all hover:bg-slate-800/80 group"
                        >
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-xs text-slate-500 font-mono">
                                    {new Date(item.timestamp).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                                </span>
                                <div className="flex gap-2">
                                    {item.outcome && (
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                                            item.outcome === 'WIN' 
                                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                                        }`}>
                                            {item.outcome}
                                        </span>
                                    )}
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                                        item.result.prediction === 'COMPRA' ? 'bg-emerald-500/20 text-emerald-400' : 
                                        item.result.prediction === 'VENDA' ? 'bg-rose-500/20 text-rose-400' : 
                                        'bg-slate-500/20 text-slate-400'
                                    }`}>
                                        {item.result.prediction}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-slate-900 rounded overflow-hidden flex-shrink-0">
                                    <img src={item.imageUrl} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" alt="thumbnail" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-300 group-hover:text-white">{item.result.confidence}% Confiança</p>
                                    <p className="text-xs text-slate-500">{item.result.strategies[0] || "Análise Técnica"}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
             </div>
        )}
      </main>
      
      <footer className="py-6 border-t border-slate-800 text-center text-slate-600 text-sm">
        &copy; {new Date().getFullYear()} VelocTrade AI. Desenvolvido para Traders Profissionais.
      </footer>
    </div>
  );
}