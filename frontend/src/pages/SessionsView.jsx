import { useState, useEffect } from 'react';
import { Clock, MousePointer2, ChevronRight, Eye, Calendar, ArrowLeft } from 'lucide-react';

export default function SessionsView() {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionEvents, setSessionEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3001/api/sessions')
      .then(res => res.json())
      .then(data => {
        setSessions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSessionClick = (sessionId) => {
    fetch(`http://localhost:3001/api/sessions/${sessionId}/events`)
      .then(res => res.json())
      .then(data => {
        setSessionEvents(data);
        setSelectedSession(sessionId);
      })
      .catch(err => console.error(err));
  };

  const formatDate = (ts) => {
    return new Date(ts).toLocaleString(undefined, { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (selectedSession) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectedSession(null)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold">Session Timeline</h2>
            <p className="text-gray-400 text-sm font-mono mt-1">{selectedSession}</p>
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="relative border-l border-gray-700 ml-3 space-y-8">
            {sessionEvents.map((event, i) => (
              <div key={event.id} className="relative pl-8 group">
                {/* Timeline Dot */}
                <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-gray-900 group-hover:scale-125 transition-transform"></div>
                
                <div className="bg-gray-800/40 rounded-lg p-4 border border-gray-700/50 hover:border-indigo-500/30 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {event.event_type === 'page_view' ? (
                        <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md text-xs font-medium">
                          <Eye className="w-3.5 h-3.5" /> Page View
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-purple-400 bg-purple-400/10 px-2.5 py-1 rounded-md text-xs font-medium">
                          <MousePointer2 className="w-3.5 h-3.5" /> Click
                        </span>
                      )}
                    </div>
                    <span className="text-gray-400 text-sm flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDate(event.timestamp)}
                    </span>
                  </div>
                  
                  <div className="text-gray-300 text-sm">
                    <span className="text-gray-500 mr-2">URL:</span> 
                    <span className="font-mono bg-gray-900 px-2 py-0.5 rounded text-xs">{event.page_url}</span>
                  </div>
                  
                  {event.event_type === 'click' && (
                    <div className="mt-3 flex gap-4 text-sm text-gray-400 border-t border-gray-700/50 pt-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-500">X:</span> {Math.round(event.click_x)}px
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-500">Y:</span> {Math.round(event.click_y)}px
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Sessions</h2>
        <p className="text-gray-400 mt-1">Select a session to view the detailed user journey.</p>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-700/50 bg-gray-800/30">
              <th className="px-6 py-4 font-medium text-gray-400 text-sm">Session ID</th>
              <th className="px-6 py-4 font-medium text-gray-400 text-sm">Total Events</th>
              <th className="px-6 py-4 font-medium text-gray-400 text-sm">Start Time</th>
              <th className="px-6 py-4 font-medium text-gray-400 text-sm">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700/50">
            {sessions.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                  No sessions recorded yet. Try clicking around the demo page!
                </td>
              </tr>
            ) : sessions.map((session) => (
              <tr 
                key={session.session_id} 
                onClick={() => handleSessionClick(session.session_id)}
                className="hover:bg-gray-800/50 transition-colors cursor-pointer group"
              >
                <td className="px-6 py-4 font-mono text-sm text-gray-300">
                  {session.session_id.substring(0, 16)}...
                </td>
                <td className="px-6 py-4">
                  <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-full text-xs font-medium">
                    {session.total_events} events
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  {formatDate(session.start_time)}
                </td>
                <td className="px-6 py-4">
                  <button className="text-indigo-400 flex items-center gap-1 text-sm font-medium group-hover:translate-x-1 transition-transform">
                    View Journey <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
