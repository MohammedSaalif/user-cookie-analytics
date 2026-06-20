import { useState } from 'react';
import { Search, Info } from 'lucide-react';

export default function HeatmapView() {
  const [url, setUrl] = useState('/');
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchHeatmap = (e) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setSearched(true);
    
    fetch(`http://localhost:3001/api/heatmap?page_url=${encodeURIComponent(url)}`)
      .then(res => res.json())
      .then(data => {
        setClicks(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div>
        <h2 className="text-2xl font-bold">Heatmap Analysis</h2>
        <p className="text-gray-400 mt-1">Visualize where users are clicking on specific pages.</p>
      </div>

      <div className="glass-panel p-4 flex-shrink-0">
        <form onSubmit={fetchHeatmap} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input 
              type="text" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter page URL (e.g. / or /about)"
              className="w-full bg-gray-900/50 border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? 'Generating...' : 'Generate Heatmap'}
          </button>
        </form>
      </div>

      <div className="glass-panel flex-1 relative overflow-hidden bg-[#f9fafb] rounded-xl flex flex-col border-2 border-dashed border-gray-700">
        {!searched ? (
          <div className="m-auto text-center p-8">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-200 mb-2">Search a URL to generate heatmap</h3>
            <p className="text-gray-400 max-w-sm mx-auto">Enter a path like "/" to see where users have been interacting on that specific page.</p>
          </div>
        ) : loading ? (
          <div className="m-auto flex items-center gap-3 text-gray-400">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            Loading interactions...
          </div>
        ) : (
          <>
            <div className="absolute top-4 left-4 z-10 bg-gray-900/80 backdrop-blur text-xs px-3 py-1.5 rounded-full border border-gray-700 flex items-center gap-2 text-gray-300">
              <Info className="w-3.5 h-3.5" />
              Showing {clicks.length} interactions for <span className="font-mono text-indigo-400">{url}</span>
            </div>
            
            {/* The actual heatmap container representing the demo page */}
            <div className="relative w-full h-full overflow-auto custom-scrollbar">
              <div 
                className="absolute inset-0 min-w-[800px] min-h-[800px]" 
                style={{
                  // Faint grid to simulate the page dimensions
                  backgroundImage: `linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)`,
                  backgroundSize: '50px 50px'
                }}
              >
                {/* Heatmap Dots */}
                {clicks.map((click, i) => (
                  <div 
                    key={i}
                    className="absolute w-6 h-6 rounded-full transform -translate-x-1/2 -translate-y-1/2 pointer-events-none mix-blend-multiply"
                    style={{
                      left: `${click.click_x}px`,
                      top: `${click.click_y}px`,
                      background: 'radial-gradient(circle, rgba(239,68,68,0.8) 0%, rgba(239,68,68,0.4) 40%, rgba(239,68,68,0) 80%)',
                      boxShadow: '0 0 10px rgba(239,68,68,0.5)'
                    }}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
