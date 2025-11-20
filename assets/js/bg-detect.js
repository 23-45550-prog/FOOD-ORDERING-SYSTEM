// bg-detect.js
// Detects if the preferred dashboard WebP background exists and applies
// the `dashboard-bg` class to <body> only when it successfully loads.
(function() {
    // Use an absolute path from the web server root so it works when served via http.server
    var bgPath = '/assets/images/backgrounds/bg.webp';
    var img = new Image();
    var applied = false;

    img.onload = function() {
        // WebP loaded successfully — apply the class so CSS uses the WebP
        document.documentElement.classList && document.documentElement.classList.add('bg-webp-supported');
        document.body && document.body.classList && document.body.classList.add('dashboard-bg');
        applied = true;
    };

    img.onerror = function() {
        // WebP not available or failed to load. Do not apply the dashboard class to avoid showing the SVG fallback.
        // If you'd prefer to show the SVG fallback instead, change this behavior to add the class here.
        applied = false;
    };

    // Start loading the image
    img.src = bgPath;

    // Safety: if the image doesn't load within 2.5s, don't hang — assume not available
    setTimeout(function() {
        if (!applied) {
            // no-op: do not add class if not loaded
        }
    }, 2500);
})();
