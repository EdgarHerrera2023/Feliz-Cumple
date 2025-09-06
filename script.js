document.addEventListener('DOMContentLoaded', () => {
    const heartContainer = document.getElementById('heart-container');
    const heart = document.getElementById('heart');
    const messageContainer = document.getElementById('birthday-message');
    const prompt = document.getElementById('prompt');
    const mainContainer = document.getElementById('main-container');

    const message = "Feliz Cumpleaños Vero";
    const colors = ['#ff6b6b', '#f9c56a', '#74b9ff', '#55efc4', '#a29bfe', '#fd79a8', '#ff9ff3'];

    // Split message into letters
    message.split('').forEach((char) => {
        const span = document.createElement('span');
        if (char === ' ') {
            span.innerHTML = '&nbsp;';
        } else {
            span.textContent = char;
        }
        span.style.color = colors[Math.floor(Math.random() * colors.length)];
        messageContainer.appendChild(span);
    });

    // Audio setup
    let audioContext;
    let explosionBuffer;

    function initAudio() {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    async function loadSound(url) {
        if (!audioContext) initAudio();
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            explosionBuffer = await audioContext.decodeAudioData(arrayBuffer);
        } catch (error) {
            console.error('Error loading sound:', error);
        }
    }

    function playSound(buffer) {
        if (!audioContext || !buffer) return;
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
    }
    
    loadSound('explosion.mp3');

    const handleClick = () => {
        if (heartContainer.classList.contains('exploded')) return;
        
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
        }
        
        playSound(explosionBuffer);

        heartContainer.classList.add('exploded');
        prompt.classList.add('hidden');

        createParticles(120);

        setTimeout(() => {
            messageContainer.classList.add('visible');
            const letters = messageContainer.querySelectorAll('span');
            letters.forEach((letter, index) => {
                letter.style.transitionDelay = `${index * 0.05}s`;
            });
        }, 300); // Start showing message after explosion starts
        
        heartContainer.removeEventListener('click', handleClick);
    };

    heartContainer.addEventListener('click', handleClick);


    function createParticles(count) {
        const heartRect = heart.getBoundingClientRect();
        const centerX = heartRect.left + heartRect.width / 2;
        const centerY = heartRect.top + heartRect.height / 2;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            document.body.appendChild(particle);

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 200 + 50;
            
            const startX = centerX;
            const startY = centerY;

            const targetX = Math.cos(angle) * distance;
            const targetY = Math.sin(angle) * distance;

            particle.style.left = `${startX}px`;
            particle.style.top = `${startY}px`;
            
            const size = Math.random() * 20 + 8;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            const animation = particle.animate([
                { transform: 'translate(0, 0) scale(0.5)', opacity: 1 },
                { transform: `translate(${targetX}px, ${targetY}px) scale(1)`, opacity: 0 }
            ], {
                duration: Math.random() * 1000 + 800,
                easing: 'cubic-bezier(0.17, 0.67, 0.83, 0.67)', // easeOut
                fill: 'forwards'
            });

            animation.onfinish = () => {
                particle.remove();
            };
        }
    }
});

