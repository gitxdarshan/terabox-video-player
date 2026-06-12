// This version uses local server proxy to avoid CORS
// Use this if you're running with server.js

const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/api/fetch' // Use local proxy
    : 'https://gold-newt-367030.hostingersite.com/tera.php'; // Direct API for hosted version

let currentVideoData = null;

// Elements
const teraboxUrlInput = document.getElementById('teraboxUrl');
const fetchBtn = document.getElementById('fetchBtn');
const errorMessage = document.getElementById('errorMessage');
const videoSection = document.getElementById('videoSection');
const videoPlayer = document.getElementById('videoPlayer');
const videoSource = document.getElementById('videoSource');
const thumbnail = document.getElementById('thumbnail');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const shareUrl = document.getElementById('shareUrl');
const qualitySelect = document.getElementById('qualitySelect');
const currentQualityDisplay = document.getElementById('currentQuality');

// Initialize HLS player
let hls = null;
let preferredQuality = 1080; // Default 1080p

// Fetch video data from API
async function fetchVideo() {
    const url = teraboxUrlInput.value.trim();
    
    if (!url) {
        showError('Please enter a Terabox URL');
        return;
    }

    // Basic URL validation
    if (!url.includes('terabox') && !url.includes('1024tera')) {
        showError('Please enter a valid Terabox URL');
        return;
    }

    hideError();
    showLoading(true);
    hideVideoSection();

    try {
        const fetchUrl = `${API_URL}?url=${encodeURIComponent(url)}`;
        
        console.log('Fetching from:', fetchUrl);
        
        const response = await fetch(fetchUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        console.log('API Response:', data);

        if (!data.success || !data.data || !data.data.response || data.data.response.length === 0) {
            throw new Error('No video data found. The URL might be invalid or the file is not accessible.');
        }

        currentVideoData = data.data.response[0];
        
        console.log('Video Data:', currentVideoData);
        
        displayVideo(currentVideoData);
        
    } catch (error) {
        console.error('Error fetching video:', error);
        showError(`Failed to fetch video: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// Display video player and info
function displayVideo(data) {
    // Set video info
    fileName.textContent = data.file_name;
    fileSize.textContent = data.file_size;
    
    // Use proxy for external images if on localhost
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const thumbnailUrl = isLocalhost ? `/proxy?url=${encodeURIComponent(data.thumbnail)}` : data.thumbnail;
    const posterUrl = isLocalhost ? `/proxy?url=${encodeURIComponent(data.thumbnail)}` : data.thumbnail;
    
    thumbnail.src = thumbnailUrl;
    videoPlayer.poster = posterUrl;
    shareUrl.href = data.share_url;

    // Check for stream URL - use fast_stream_url from new API
    const streamUrl = data.fast_stream_url || data.stream_final_url || data.new_stream_url || data.stream_url;
    
    if (streamUrl && streamUrl.trim() !== '') {
        // Use proxy for video stream if on localhost
        const finalStreamUrl = isLocalhost ? `/proxy?url=${encodeURIComponent(streamUrl)}` : streamUrl;
        loadVideoStream(finalStreamUrl);
    } else {
        showError('No stream URL available for this video. This might be a download-only file.');
        // Still show the section so user can download
    }

    // Show video section
    showVideoSection();
}

// Load video stream using HLS.js
function loadVideoStream(streamUrl) {
    // Destroy previous HLS instance if exists
    if (hls) {
        hls.destroy();
    }

    // Check if browser supports HLS natively (Safari)
    if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
        videoSource.src = streamUrl;
        videoPlayer.load();
        currentQualityDisplay.textContent = 'Auto (Native)';
    } 
    // Use HLS.js for other browsers
    else if (Hls.isSupported()) {
        hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90,
            startLevel: -1, // Start with auto, we'll set preferred after manifest loads
            capLevelToPlayerSize: false, // Don't limit quality based on player size
            maxBufferLength: 30,
            maxMaxBufferLength: 600
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(videoPlayer);

        hls.on(Hls.Events.MANIFEST_PARSED, function(event, data) {
            console.log('Video manifest loaded');
            console.log('Available quality levels:', data.levels);
            
            // Set preferred quality after manifest is loaded
            setPreferredQuality();
            updateQualityDisplay();
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, function(event, data) {
            const level = hls.levels[data.level];
            console.log('Quality switched to:', level.height + 'p');
            updateQualityDisplay();
        });

        hls.on(Hls.Events.ERROR, function(event, data) {
            console.error('HLS Error:', data);
            if (data.fatal) {
                switch(data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        console.log('Network error, trying to recover...');
                        hls.startLoad();
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        console.log('Media error, trying to recover...');
                        hls.recoverMediaError();
                        break;
                    default:
                        showError('Fatal error playing video');
                        hls.destroy();
                        break;
                }
            }
        });
    } else {
        showError('Your browser does not support HLS video streaming');
    }
}

// Set preferred quality based on selection
function setPreferredQuality() {
    if (!hls || !hls.levels || hls.levels.length === 0) return;
    
    const selectedQuality = parseInt(qualitySelect.value);
    
    if (selectedQuality === -1) {
        // Auto quality
        hls.currentLevel = -1;
        console.log('Quality set to: Auto');
    } else {
        // Find closest matching quality
        let closestLevel = 0;
        let closestDiff = Math.abs(hls.levels[0].height - selectedQuality);
        
        hls.levels.forEach((level, index) => {
            const diff = Math.abs(level.height - selectedQuality);
            if (diff < closestDiff) {
                closestDiff = diff;
                closestLevel = index;
            }
        });
        
        hls.currentLevel = closestLevel;
        console.log(`Quality set to: ${hls.levels[closestLevel].height}p (requested ${selectedQuality}p)`);
    }
    
    updateQualityDisplay();
}

// Update quality display
function updateQualityDisplay() {
    if (!hls || !hls.levels || hls.levels.length === 0) {
        currentQualityDisplay.textContent = 'Loading...';
        return;
    }
    
    if (hls.currentLevel === -1) {
        const autoLevel = hls.levels[hls.loadLevel];
        currentQualityDisplay.textContent = autoLevel ? `Auto (${autoLevel.height}p)` : 'Auto';
    } else {
        const currentLevel = hls.levels[hls.currentLevel];
        currentQualityDisplay.textContent = currentLevel ? `${currentLevel.height}p` : 'Unknown';
    }
}

// Handle quality change
qualitySelect.addEventListener('change', function() {
    preferredQuality = parseInt(this.value);
    setPreferredQuality();
});

// Download video
function downloadVideo() {
    if (!currentVideoData) {
        showError('No video data available');
        return;
    }

    // Try different download URL fields (new API uses fast_stream_url for downloads too)
    const downloadUrl = currentVideoData.download_url || currentVideoData.fast_stream_url;
    
    if (!downloadUrl || downloadUrl.trim() === '') {
        showError('No download URL available for this video');
        return;
    }

    // Create a temporary link and trigger download
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = currentVideoData.file_name || 'video.mp4';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('Download started! Opening in new tab...');
}

// Copy stream URL to clipboard
async function copyStreamUrl() {
    if (!currentVideoData) {
        showError('No video data available');
        return;
    }

    // Check for stream URL - priority order (new API structure)
    const streamUrl = currentVideoData.fast_stream_url || 
                     currentVideoData.stream_final_url || 
                     currentVideoData.new_stream_url || 
                     currentVideoData.stream_url;
    
    if (!streamUrl || streamUrl.trim() === '') {
        showError('No stream URL available for this video');
        return;
    }

    try {
        await navigator.clipboard.writeText(streamUrl);
        showNotification('Stream URL copied to clipboard!');
    } catch (error) {
        console.error('Failed to copy:', error);
        showError('Failed to copy URL to clipboard');
    }
}

// Helper functions
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
        hideError();
    }, 5000);
}

function hideError() {
    errorMessage.classList.remove('show');
}

function showLoading(isLoading) {
    if (isLoading) {
        fetchBtn.classList.add('loading');
        fetchBtn.disabled = true;
    } else {
        fetchBtn.classList.remove('loading');
        fetchBtn.disabled = false;
    }
}

function showVideoSection() {
    videoSection.classList.remove('hidden');
}

function hideVideoSection() {
    videoSection.classList.add('hidden');
}

function showNotification(message) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: fadeInDown 0.3s ease;
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'fadeInUp 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Event listeners
teraboxUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchVideo();
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (hls) {
        hls.destroy();
    }
});
