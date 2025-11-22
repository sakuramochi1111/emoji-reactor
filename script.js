document.addEventListener('DOMContentLoaded', () => {
    const emojiInput = document.getElementById('emoji-input');
    const runButton = document.getElementById('run-button');
    const emojiDisplay = document.getElementById('emoji-display');
    const loadingIndicator = document.getElementById('loading');
    const downloadButton = document.getElementById('download-button');

    // Define animation steps programmatically in JavaScript
    // Each animation will have a sequence of styles to apply
    const animations = [
        {
            name: 'bounce',
            getFrames: () => {
                const frames = [];
                for (let i = 0; i <= 20; i++) { // Increased frames for smoother bounce
                    const y = -30 * Math.sin(i / 20 * Math.PI); // Half sine wave for bounce
                    frames.push({ transform: `translateY(${y}px)` });
                }
                return frames;
            },
            applyFrame: (element, frameData) => {
                element.style.transform = frameData.transform;
            }
        },
        {
            name: 'rotate',
            getFrames: () => {
                const frames = [];
                for (let i = 0; i <= 36; i++) { // 10 degrees per frame for 36 frames = 360deg
                    frames.push({ transform: `rotate(${i * 10}deg)` });
                }
                return frames;
            },
            applyFrame: (element, frameData) => {
                element.style.transform = frameData.transform;
            }
        },
        {
            name: 'pulse',
            getFrames: () => {
                const frames = [];
                for (let i = 0; i <= 36; i++) {
                    const scale = 1 + 0.1 * Math.sin(i / 15 * Math.PI * 2); // Sine wave for pulse
                    frames.push({ transform: `scale(${scale})` });
                }
                return frames;
            },
            applyFrame: (element, frameData) => {
                element.style.transform = frameData.transform;
            }
        }
    ];

    let workerBlobURL = null; // Cache the generated blob URL

    async function getWorkerURL() {
        if (workerBlobURL) {
            return workerBlobURL;
        }
        try {
            console.log('Fetching worker script from CDN...');
            const response = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const scriptText = await response.text();
            const blob = new Blob([scriptText], { type: 'application/javascript' });
            workerBlobURL = URL.createObjectURL(blob);
            console.log('Worker script prepared as a local blob URL:', workerBlobURL);
            return workerBlobURL;
        } catch (error) {
            console.error('Failed to fetch and prepare worker script:', error);
            throw error;
        }
    }

    // Pre-fetch the worker script on page load so it's ready on first click
    getWorkerURL();

    runButton.addEventListener('click', async () => {
        const emoji = emojiInput.value.trim();
        if (!emoji) {
            alert('絵文字を入力してください！');
            return;
        }

        console.log('Starting GIF generation with JavaScript-controlled animation...');
        
        // 1. Reset UI
        emojiDisplay.innerHTML = '';
        emojiDisplay.className = ''; // Remove any CSS animation classes
        emojiDisplay.style.transform = ''; // Reset transform property
        downloadButton.style.display = 'none';
        loadingIndicator.style.display = 'block';
        
        try {
            // 2. Ensure the worker URL is ready
            const workerPath = await getWorkerURL();

            // 3. Set emoji and select animation
            emojiDisplay.textContent = emoji;
            const randomAnimationDefinition = animations[Math.floor(Math.random() * animations.length)];
            const animationFrames = randomAnimationDefinition.getFrames();
            console.log(`Applying JavaScript-controlled animation: ${randomAnimationDefinition.name}`);

            // Add an initial delay to ensure the emoji glyph is fully rendered before capture begins
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // 4. Initialize gif.js
            const gif = new GIF({
                workers: 2,
                quality: 10,
                workerScript: workerPath
            });

            // 5. Set up the 'finished' event listener
            gif.on('finished', (blob) => {
                console.log('GIF rendering finished.');
                const url = URL.createObjectURL(blob);
                downloadButton.href = url;
                downloadButton.download = 'emoji-reaction.gif';
                
                loadingIndicator.style.display = 'none';
                downloadButton.style.display = 'block';
                // Reset emoji style after GIF generation
                emojiDisplay.style.transform = '';
                // Clean up the blob URL to free memory
                if (workerBlobURL) {
                    URL.revokeObjectURL(workerBlobURL);
                    workerBlobURL = null; 
                }
            });

            // 6. Capture frames for the JavaScript-controlled animation
            const gifFrameDuration = 50; // Each GIF frame displayed for 50ms

            console.log(`Capturing ${animationFrames.length} frames...`);

            for (let i = 0; i < animationFrames.length; i++) {
                const frameData = animationFrames[i];
                randomAnimationDefinition.applyFrame(emojiDisplay, frameData); // Apply current animation state
                
                // Allow browser to render the style change
                await new Promise(resolve => setTimeout(resolve, 10)); // Small delay for rendering

                const canvas = await html2canvas(emojiDisplay, {
                    width: emojiDisplay.offsetWidth,
                    height: emojiDisplay.offsetHeight
                });
                gif.addFrame(canvas, { delay: gifFrameDuration });
                console.log(`Captured frame ${i + 1}/${animationFrames.length}`);
            }

            // 7. Render the GIF
            console.log('All frames captured. Rendering GIF...');
            gif.render();

        } catch (error) {
            console.error('An error occurred during GIF generation:', error);
            loadingIndicator.style.display = 'none';
            alert('GIFの生成中にエラーが発生しました。コンソールで詳細を確認してください。');
        }
    });
});
