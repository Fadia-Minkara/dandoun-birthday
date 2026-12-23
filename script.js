const RECIPIENT_NAME = "Dandoun";

document.addEventListener("DOMContentLoaded", () => {
    initNightSky();
    initBackgroundMusic();

    // Inject RECIPIENT_NAME
    document.title = `Happy Birthday ${RECIPIENT_NAME}`;
    const msgNameLine = document.getElementById('msg-name-line');
    if (msgNameLine) msgNameLine.textContent = `Happiest birthday ${RECIPIENT_NAME},`;

    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', startMagicalExperience);
});

function initBackgroundMusic() {
    const music = document.getElementById('bg-music');
    const toggleBtn = document.getElementById('music-toggle');
    if (!music || !toggleBtn) return;

    music.volume = 0.5;
    let userPaused = false;

    const setToggleState = (isPlaying) => {
        toggleBtn.classList.toggle('is-muted', !isPlaying);
        toggleBtn.setAttribute('aria-pressed', String(isPlaying));
        toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    };

    const tryPlay = () => {
        if (userPaused) return;
        music.play().then(() => setToggleState(true)).catch(() => setToggleState(false));
    };

    // Attempt autoplay immediately; browsers that block it will reject the promise.
    tryPlay();

    // Fallback: start on the very first user interaction, satisfying autoplay policies.
    // Skip interactions on the toggle button itself - it has its own explicit play/pause handler below,
    // and letting both fire on the same click raced: play() would resolve, then the click handler
    // would immediately see "not paused" and pause it again, making the first click look like a no-op.
    const resumeEvents = ['pointerdown', 'keydown', 'touchstart'];
    const resumeOnInteraction = (e) => {
        if (e.target.closest && e.target.closest('#music-toggle')) return;
        tryPlay();
        resumeEvents.forEach(evt => document.removeEventListener(evt, resumeOnInteraction));
    };
    resumeEvents.forEach(evt => document.addEventListener(evt, resumeOnInteraction, { passive: true }));

    toggleBtn.addEventListener('click', () => {
        if (music.paused) {
            userPaused = false;
            tryPlay();
        } else {
            userPaused = true;
            music.pause();
            setToggleState(false);
        }
    });
}

function initNightSky() {
    const canvas = document.getElementById('night-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    
    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });
    
    // Setup Stars
    const stars = [];
    const numStars = width < 768 ? 200 : 500; // Lots of stars
    for(let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 1.5 + 0.2, // Tiny to medium
            baseAlpha: Math.random() * 0.8 + 0.2,
            twinkleSpeed: Math.random() * 0.02 + 0.005,
            twinklePhase: Math.random() * Math.PI * 2,
            isGlowing: Math.random() > 0.95 // 5% chance of being a prominent glowing star
        });
    }
    
    // Setup Petals
    const petals = [];
    const numPetals = width < 768 ? 70 : 180; // Significantly more petals
    
    for(let i = 0; i < numPetals; i++) {
        petals.push(createPetal(width, height, true));
    }
    
    // Wind Variables for complex turbulence
    let windTime = 0;
    
    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        // Update and draw stars
        stars.forEach(star => {
            star.twinklePhase += star.twinkleSpeed;
            // Sine wave for twinkling
            const twinkle = (Math.sin(star.twinklePhase) + 1) / 2; 
            const currentAlpha = star.baseAlpha * (0.3 + twinkle * 0.7); 
            
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
            ctx.fill();
            
            if (star.isGlowing) {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size * 3.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha * 0.15})`;
                ctx.fill();
            }
        });
        
        // Update wind
        windTime += 0.005;
        // Complex wind using multiple sine waves
        const globalWind = Math.sin(windTime) * 1.5 + Math.sin(windTime * 2.5) * 0.8 + 0.5; 
        
        // Sort petals by z-index (size) to simulate depth correctly
        petals.sort((a, b) => a.size - b.size);
        
        // Update and draw petals
        petals.forEach((petal, index) => {
            // Turbulence: individual wobble based on position
            const turbulence = Math.sin(windTime * 5 + petal.y * 0.01) * 0.5;
            
            // Physics
            // Petals curve slightly up or down based on turbulence and wind
            petal.vy += (turbulence * 0.015);
            // Cap falling speed
            if(petal.vy > petal.maxVy) petal.vy = petal.maxVy;
            if(petal.vy < petal.maxVy * 0.2) petal.vy = petal.maxVy * 0.2; // Prevent flying away completely
            
            petal.y += petal.vy;
            petal.x += petal.vx + globalWind * petal.windMultiplier + (turbulence * 0.5);
            petal.rotation += petal.rotationSpeed;
            petal.zRotation += petal.zRotationSpeed; // 3D tumbling effect
            
            // Render petal
            ctx.save();
            ctx.translate(petal.x, petal.y);
            ctx.rotate(petal.rotation);
            
            // Simulate 3D rotation by scaling on one axis
            const scaleY = Math.abs(Math.cos(petal.zRotation));
            ctx.scale(1, Math.max(scaleY, 0.1)); // avoid scaling to absolute 0
            
            // Draw a realistic white rose petal shape
            ctx.beginPath();
            
            if (petal.shapeType === 0) {
                // Classic teardrop/curved petal
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(petal.size * 0.8, petal.size * 0.2, petal.size * 1.2, petal.size * 1.0, 0, petal.size * 1.2);
                ctx.bezierCurveTo(-petal.size * 1.2, petal.size * 1.0, -petal.size * 0.8, petal.size * 0.2, 0, 0);
            } else if (petal.shapeType === 1) {
                // Wider, slightly folded petal
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(petal.size * 1.0, petal.size * -0.2, petal.size * 1.5, petal.size * 1.2, 0, petal.size * 1.4);
                ctx.bezierCurveTo(-petal.size * 1.0, petal.size * 0.8, -petal.size * 0.5, petal.size * 0.2, 0, 0);
            } else {
                // Irregular heart-like petal
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(petal.size, petal.size * 0.5, petal.size * 0.5, petal.size * 1.5, 0, petal.size * 1.3);
                ctx.bezierCurveTo(-petal.size * 0.8, petal.size * 1.2, -petal.size, petal.size * 0.4, 0, 0);
            }
            
            // Fill with slight ivory/warm white gradient variation
            ctx.fillStyle = petal.color;
            
            // Subtle shadow for depth
            ctx.shadowColor = 'rgba(0,0,0,0.15)';
            ctx.shadowBlur = petal.size * 0.3;
            ctx.shadowOffsetY = petal.size * 0.2;
            
            ctx.fill();
            ctx.restore();
            
            // Reset petal if it goes completely out of bounds
            if (petal.y > height + 50 || petal.x < -100 || petal.x > width + 100) {
                petals[index] = createPetal(width, height, false);
            }
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

function createPetal(width, height, initial = false) {
    // Generate different sizes to create depth layers
    // 30% small (distant), 50% medium, 20% large (foreground)
    const sizeRoll = Math.random();
    let size, opacity, maxVy;
    
    if (sizeRoll < 0.3) {
        // Distant
        size = Math.random() * 4 + 4; // 4 to 8
        opacity = Math.random() * 0.3 + 0.3; // 0.3 to 0.6
        maxVy = Math.random() * 0.8 + 0.4;
    } else if (sizeRoll < 0.8) {
        // Medium
        size = Math.random() * 6 + 8; // 8 to 14
        opacity = Math.random() * 0.4 + 0.5; // 0.5 to 0.9
        maxVy = Math.random() * 1.2 + 0.6;
    } else {
        // Foreground
        size = Math.random() * 10 + 14; // 14 to 24
        opacity = Math.random() * 0.2 + 0.8; // 0.8 to 1.0
        maxVy = Math.random() * 1.5 + 1.0;
    }
    
    // Slight color variations (white, slightly warm ivory, slightly cool white)
    const colorRoll = Math.random();
    let color;
    if (colorRoll < 0.6) color = `rgba(255, 250, 248, ${opacity})`; // Warm ivory
    else if (colorRoll < 0.8) color = `rgba(255, 255, 255, ${opacity})`; // Pure white
    else color = `rgba(248, 245, 255, ${opacity})`; // Very slight cool white

    return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -50,
        size: size,
        opacity: opacity,
        color: color,
        maxVy: maxVy,
        vy: maxVy * (Math.random() * 0.5 + 0.5), // Current falling speed
        vx: (Math.random() - 0.5) * 1.5, // Initial drift speed
        windMultiplier: (Math.random() * 0.8 + 0.2) * (size / 10), // Larger petals catch more wind
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.04,
        zRotation: Math.random() * Math.PI,
        zRotationSpeed: (Math.random() - 0.5) * 0.06,
        shapeType: Math.floor(Math.random() * 3) // 0, 1, or 2
    };
}

function startMagicalExperience() {
    const startBtn = document.getElementById('start-btn');
    const revealContainer = document.getElementById('birthday-reveal');
    const introPolaroid = document.getElementById('intro-polaroid');
    const introLayout = document.querySelector('.intro-layout');
    
    // 1. Button disappears
    startBtn.classList.add('fade-out');
    if (introPolaroid) introPolaroid.classList.add('fade-out');
    
    // Note: We deliberately do NOT add .magic to sky here to maintain consistent background brightness.
    
    // 2. Wait a moment, hide button from DOM, start text animation
    setTimeout(() => {
        if (introLayout) {
            introLayout.classList.add('hidden');
        } else {
            startBtn.classList.add('hidden');
            if (introPolaroid) introPolaroid.classList.add('hidden');
        }
        
        revealContainer.classList.remove('hidden');
        document.querySelector('.center-content').classList.add('reveal-mode');
        
        animateBalloons();
    }, 900);
}

function animateBalloons() {
    const text = "HAPPY BIRTHDAY";
    const container = document.getElementById('balloon-container');
    container.innerHTML = '';
    
    const words = text.split(' ');
    let globalIndex = 0;
    
    words.forEach((word, wordIndex) => {
        const wordDiv = document.createElement('div');
        wordDiv.classList.add('word');
        
        word.split('').forEach((letter) => {
            const letterDiv = document.createElement('div');
            letterDiv.classList.add('balloon-letter');
            letterDiv.innerText = letter;
            letterDiv.setAttribute('data-letter', letter); // For the shine pseudo-element
            
            // No balloon string anymore
            
            // Random start transform to make them "fly in" organically
            const startY = 150 + Math.random() * 200;
            const startScale = 0.2 + Math.random() * 0.4;
            const startRot = (Math.random() - 0.5) * 60; // -30 to 30 deg
            
            letterDiv.style.transform = `translateY(${startY}px) scale(${startScale}) rotate(${startRot}deg)`;
            
            wordDiv.appendChild(letterDiv);
            
            // Trigger animation with a stagger
            setTimeout(() => {
                letterDiv.classList.add('arrived');
                
                // Add floating bobbing animation after it arrives
                setTimeout(() => {
                    letterDiv.style.animation = `floating ${3.5 + Math.random() * 2}s ease-in-out infinite`;
                    letterDiv.style.animationDelay = `${Math.random()}s`;
                }, 900); // 900ms corresponds to transition time in CSS
                
            }, 300 + (globalIndex * 150) + (Math.random() * 100)); // Stagger
            
            globalIndex++;
        });
        
        container.appendChild(wordDiv);
        
        if (wordIndex < words.length - 1) {
            const spaceDiv = document.createElement('div');
            spaceDiv.classList.add('balloon-space');
            container.appendChild(spaceDiv);
        }
    });
    
    // 4. Reveal message after all letters have arrived
    const totalLetterTime = 300 + (globalIndex * 150) + 100 + 900;
    setTimeout(() => {
        const messageContainer = document.getElementById('message-container');
        messageContainer.classList.remove('hidden');
        
        // Small delay to let display:block apply before changing opacity
        setTimeout(() => {
            messageContainer.classList.add('visible');
        }, 50);
        
    }, totalLetterTime + 400); // 400ms extra dramatic pause
}
