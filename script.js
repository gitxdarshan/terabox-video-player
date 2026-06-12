const API_URL = 'https://gold-newt-367030.hostingersite.com/tera.php';
let currentVideoData = null;

// CORS proxy alternatives (if direct API fails)
const CORS_PROXIES = [
    '', // Try direct first
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?'
];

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

// Initialize HLS player
let hls = null;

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

    // Try with different CORS proxy options
    for (let i = 0; i < CORS_PROXIES.length; i++) {
        try {
            const proxy = CORS_PROXIES[i];
            const apiEndpoint = `${API_URL}?url=${encodeURIComponent(url)}`;
            const fetchUrl = proxy ? `${proxy}${encodeURIComponent(apiEndpoint)}` : apiEndpoint;
            
            console.log(`Attempt ${i + 1}: Fetching from ${proxy ? 'proxy' : 'direct'}...`);
            
            const response = await fetch(fetchUrl, {
                method: 'GET',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json',
                },
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            console.log('API Response:', data);

            if (!data.success || !data.data || data.data.length === 0) {
                throw new Error('No video data found. The URL might be invalid or the file is not accessible.');
            }

            currentVideoData = data.data[0];
            
            console.log('Video Data:', currentVideoData);
            
            displayVideo(currentVideoData);
            showLoading(false);
            return; // Success, exit the loop
            
        } catch (error) {
            console.error(`Attempt ${i + 1} failed:`, error);
            
            // If this is the last attempt, show error
            if (i === CORS_PROXIES.length - 1) {
                showError('Failed to fetch video. This might be due to CORS restrictions. Please try using a local server or deploying to a web host.');
                showLoading(false);
            }
            // Otherwise, try next proxy
        }
    }
}

// Display video player and info
function displayVideo(data) {
    // Set video info
    fileName.textContent = data.file_name;
    fileSize.textContent = data.file_size;
    thumbnail.src = data.thumbnail;
    videoPlayer.poster = data.thumbnail;
    shareUrl.href = data.share_url;

    // Check for stream URL - use fast_stream_url from new API
    const streamUrl = data.fast_stream_url || data.stream_final_url || data.new_stream_url || data.stream_url;
    
    if (streamUrl && streamUrl.trim() !== '') {
        loadVideoStream(streamUrl);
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
    } 
    // Use HLS.js for other browsers
    else if (Hls.isSupported()) {
        hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(videoPlayer);

        hls.on(Hls.Events.MANIFEST_PARSED, function() {
            console.log('Video manifest loaded, ready to play');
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
