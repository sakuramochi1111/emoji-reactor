document.addEventListener('DOMContentLoaded', () => {
    const emojiInput = document.getElementById('emoji-input');
    const runButton = document.getElementById('run-button');
    const emojiDisplay = document.getElementById('emoji-display');
    const loadingIndicator = document.getElementById('loading');
    const downloadButton = document.getElementById('download-button');

    let gif; // To store the GIF object globally
    let frames = []; // To store captured frames

    const animations = ['bounce', 'rotate', 'pulse', 'fall'];

    runButton.addEventListener('click', async () => {
        const emoji = emojiInput.value.trim();
        if (!emoji) {
            alert('絵文字を入力してください！');
            return;
        }

        // Clear previous state
        emojiDisplay.innerHTML = '';
        emojiDisplay.className = ''; // Remove all animation classes
        downloadButton.style.display = 'none';
        loadingIndicator.style.display = 'block';
        frames = [];

        emojiDisplay.textContent = emoji;

        // Apply a random animation
        const randomAnimation = animations[Math.floor(Math.random() * animations.length)];
        emojiDisplay.classList.add(randomAnimation);

        // Capture frames for GIF
        const gifConfig = {
            workers: 2,
            quality: 10,
            width: emojiDisplay.offsetWidth,
            height: emojiDisplay.offsetHeight,
            debug: true // For debugging
        };
        gif = new GIF(gifConfig);

        // Function to capture a frame
        const captureFrame = async () => {
            return html2canvas(emojiDisplay, {
                backgroundColor: null, // Transparent background
                useCORS: true // Important for external resources
            });
        };

        // Capture 30 frames over 3 seconds for smoother GIF
        for (let i = 0; i < 30; i++) {
            const canvas = await captureFrame();
            gif.addFrame(canvas, { delay: 100 }); // 100ms delay per frame = 10 frames per second
            await new Promise(resolve => setTimeout(resolve, 100)); // Wait for 100ms before next capture
        }

        gif.on('finished', (blob) => {
            const url = URL.createObjectURL(blob);
            downloadButton.href = url;
            downloadButton.download = 'emoji-reaction.gif';
            loadingIndicator.style.display = 'none';
            downloadButton.style.display = 'block';
        });

        gif.on('error', (error) => {
            console.error('GIF generation error:', error);
            loadingIndicator.style.display = 'none';
            alert('GIF生成中にエラーが発生しました。');
        });

        gif.render();
    });

    downloadButton.addEventListener('click', () => {
        // The href and download attributes are set when GIF is finished
        // Just ensure it triggers download
    });
});
