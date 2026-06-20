(function() {
  const API_URL = 'http://localhost:3001/api/events';
  
  // Get or create session ID
  let sessionId = localStorage.getItem('causal_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('causal_session_id', sessionId);
  }

  function sendEvent(eventType, extraData = {}) {
    const payload = {
      session_id: sessionId,
      event_type: eventType,
      page_url: window.location.pathname + window.location.search,
      timestamp: Date.now(),
      ...extraData
    };

    fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    }).catch(err => console.error('Analytics error:', err));
  }

  // Track page view
  window.addEventListener('load', () => {
    sendEvent('page_view');
  });

  // Track clicks
  document.addEventListener('click', (e) => {
    // Only track left clicks
    if (e.button !== 0) return;

    const extraData = {
      click_x: e.clientX + window.scrollX,
      click_y: e.clientY + window.scrollY
    };
    sendEvent('click', extraData);
  });

})();
