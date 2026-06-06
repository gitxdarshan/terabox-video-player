# 🌪 Terabox Video Player & Downloader

A modern web application for streaming and downloading videos from Terabox using a free API.

## Features

- 🎥 **Video Streaming**: Stream videos directly in the browser using HLS technology
- ⬇️ **Download Support**: Download videos to your device
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🎨 **Modern UI**: Beautiful gradient design with smooth animations
- 📋 **Copy Stream URL**: Copy the stream URL for use in external players
- 🖼️ **Thumbnail Preview**: Display video thumbnails and metadata
- ⚡ **Fast Loading**: Optimized for quick video loading and playback

## How to Use

1. Open `index.html` in your web browser
2. Enter a Terabox share URL (e.g., `https://teraboxshare.com/s/...`)
3. Click "Fetch Video" or press Enter
4. Watch the video in the player or download it

## API Information

This application uses the free Terabox API:
- **API Endpoint**: `https://gold-newt-367030.hostingersite.com/tera.php`
- **Parameter**: `url` (Terabox share URL)

## API Response Structure

```json
{
  "success": true,
  "data": [
    {
      "file_name": "Video Name",
      "thumbnail": "https://...",
      "download_url": "https://...",
      "stream_final_url": "https://...m3u8",
      "file_size": "1.09 GB",
      "file_size_bytes": 1170360461,
      "share_url": "https://teraboxshare.com/...",
      "duration": "00:00",
      "share_id": 123456789,
      "extension": ".zip"
    }
  ]
}
```

## Technologies Used

- **HTML5**: Structure and video player
- **CSS3**: Modern styling with gradients and animations
- **JavaScript (ES6+)**: API integration and video handling
- **HLS.js**: HTTP Live Streaming support for browsers
- **Fetch API**: API requests

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

Safari has native HLS support, while other browsers use HLS.js library.

## File Structure

```
├── index.html          # Main HTML file
├── style.css           # Stylesheet
├── script.js           # JavaScript logic
└── README.md          # Documentation
```

## Features Breakdown

### Video Player
- Uses HLS.js for adaptive streaming
- Native HLS support for Safari
- Error recovery mechanisms
- Automatic quality adjustment

### Download Function
- Direct download from API
- Preserves original filename
- Opens in new tab for better compatibility

### User Interface
- Input validation
- Loading states
- Error messages
- Success notifications
- Responsive layout

## Deployment

### Local Development
Simply open `index.html` in your browser.

### Web Hosting
Upload all files to any web hosting service:
- GitHub Pages
- Netlify
- Vercel
- Traditional web hosting

No server-side code required - this is a static website.

## Notes

- The API is provided by a third party and availability may vary
- Stream URLs are temporary and expire after some time
- Video quality depends on the source file and network speed
- Some videos may be in ZIP format and require extraction after download

## Troubleshooting

**Video won't play:**
- Check if the Terabox URL is valid
- Ensure the video is publicly shared
- Try refreshing the page

**Download not working:**
- Check your browser's pop-up blocker
- Ensure sufficient storage space
- Try using a different browser

**API errors:**
- Verify the Terabox URL is correct
- Check your internet connection
- The API might be temporarily unavailable

## License

This project is for educational purposes. Respect copyright and terms of service of content providers.


## CORS Issues?

If you're getting CORS errors when opening the HTML file directly:

**Solution 1: Use the local server**
```bash
node server.js
```
Then open http://localhost:3000

**Solution 2: Deploy to a web host**
- The CORS issue only happens when opening local HTML files
- Deploy to any web hosting and it will work fine

**Solution 3: Use Chrome with disabled security (Not recommended)**
```bash
chrome.exe --disable-web-security --user-data-dir="C:/temp"
```

## Running the Server

```bash
# Make sure Node.js is installed
node --version

# Run the server
node server.js

# Open in browser
http://localhost:3000
```

The server will:
- Serve all static files (HTML, CSS, JS)
- Proxy API requests to avoid CORS issues
- Run on port 3000 by default
