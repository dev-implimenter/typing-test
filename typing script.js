// Typing Test Application
class TypingTest {
    constructor() {
        this.settings = {
            duration: 60,
            difficulty: 'intermediate',
            language: 'en'
        };
        
        this.testState = {
            isActive: false,
            isPaused: false,
            isComplete: false,
            
            timeLeft: 60,
            timeElapsed: 0,
            originalText: '',
            typedText: '',
            currentIndex: 0,
            wpm: 0,
            accuracy: 100,
            errors: 0,
            correctChars: 0,
            totalChars: 0
        };
        
        this.timer = null;
        this.startTime = null;
        this.soundEnabled = true;
        this.audioContext = null;
        
        this.initializeElements();
           this.initializeEventListeners();
        this.initializeAudio();
        this.loadSettings();


        this.generateNewText();
    }
    
    initializeElements() {
    
        this.durationButtons = document.querySelectorAll('.duration-btn');
        this.difficultySelect = document.getElementById('difficulty-select');
        this.languageSelect = document.getElementById('language-select');
        this.startBtn = document.getElementById('start-test-btn');
        
        
        this.textDisplay = document.getElementById('text-display');
        this.typingInput = document.getElementById('typing-input');
 this.inputStatus = document.getElementById('input-status');
        this.progressFill = document.getElementById('progress-fill');
        this.testControls = document.getElementById('test-controls');
        this.resetBtn = document.getElementById('reset-btn');
        
        
        this.statWpm = document.getElementById('stat-wpm');
  this.statAccuracy = document.getElementById('stat-accuracy');
        this.statErrors = document.getElementById('stat-errors');
        this.statTime = document.getElementById('stat-time');
        
    
        this.resultsModal = document.getElementById('results-modal');

               this.resultsMetrics = document.getElementById('results-metrics');
this.commonMistakes = document.getElementById('common-mistakes');
        this.mistakesList = document.getElementById('mistakes-list');
        this.retryBtn = document.getElementById('retry-btn');
        this.closeResultsBtn = document.getElementById('close-results-btn');
        
        
        this.themeToggle = document.getElementById('theme-toggle');
        this.soundToggle = document.getElementById('sound-toggle');
        this.personalBestContent = document.getElementById('personal-best-content');
        this.chartContent = document.getElementById('chart-content');
    }
    


    initializeEventListeners() {
        // Settings
        this.durationButtons.forEach(btn => {
            btn.addEventListener('click', () => this.setDuration(parseInt(btn.dataset.duration)));
        });
        
        this.difficultySelect.addEventListener('change', (e) => {
            this.settings.difficulty = e.target.value;
            this.saveSettings();
            if (!this.testState.isActive) {
                this.generateNewText();
            }
        });
        
        this.languageSelect.addEventListener('change', (e) => {
            this.settings.language = e.target.value;
            this.saveSettings();
        });
        
        this.startBtn.addEventListener('click', () => this.startTest());
        this.resetBtn.addEventListener('click', () => this.resetTest());
        
        // Typing input
        this.typingInput.addEventListener('input', (e) => this.handleInput(e.  
            
            target.value));
        this.typingInput.addEventListener('keydown', (e) => {
            if (this.testState.isActive && !this.testState.isPaused) {
                this.playSound('keyPress');
            }
        });
        
        // Modal
        this.retryBtn.addEventListener('click', () => this.handleRetry());
        this.closeResultsBtn.addEventListener('click', () => this.closeResultsModal());
        
        // Theme and sound Taking by internet 
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.soundToggle.addEventListener('click', () => this.toggleSound());
        
        // for cllose the modal 
        this.resultsModal.addEventListener('click', (e) => {
            if (e.target === this.resultsModal) {
                this.closeResultsModal();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeResultsModal();
            }
        });
    }
    
    initializeAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }
    
    playSound(type) {
        if (!this.audioContext || !this.soundEnabled) return;
        
        const frequencies = {
            keyPress: 800,
            correct: 600,
            incorrect: 200,
            complete: [523, 659, 784, 1047]
        };
        
        if (type === 'complete') {
            frequencies.complete.forEach((freq, index) => {
                setTimeout(() => this.createBeep(freq, 0.3, 0.1), index * 150);
            });
        } else {
            const freq = frequencies[type];
            const duration = type === 'incorrect' ? 0.15 : 0.08;
            const volume = type === 'incorrect' ? 0.05 : 0.03;
            this.createBeep(freq, duration, volume);
        }
    }
    
    createBeep(frequency, duration, volume = 0.1) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.
            
            currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    setDuration(duration) {
        this.settings.duration = duration;
        this.testState.timeLeft = duration;
        this.updateStats();
        this.saveSettings();
        
        // Update button states
        this.durationButtons.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.duration) === duration);
        });
    }
    // Copy by internet 
    generateNewText() {
        const textCorpus = {
            beginner: [
                "The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet and is commonly used for typing practice.",
                "A simple sentence for practice. Every word here is easy to type and understand. Practice makes perfect in typing.",
                "Learning to type fast requires patience and practice. Start with simple words and gradually increase your speed.",
                "The cat sat on the mat. The dog ran in the park. These simple sentences help build typing confidence.",
                "Today is a good day to practice typing. Focus on accuracy first, then work on increasing your speed."
            ],
            intermediate: [
                "Technology has revolutionized the way we communicate and work. From smartphones to artificial intelligence, our daily lives are increasingly intertwined with digital innovations.",
                "The development of renewable energy sources is crucial for combating climate change. Solar panels, wind turbines, and hydroelectric systems offer sustainable alternatives.",
                "Modern medicine has made remarkable advances in treating previously incurable diseases. Gene therapy, immunotherapy, and precision medicine are changing healthcare.",
                "Global economics involves complex interactions between countries, currencies, and markets. Understanding these relationships is essential for informed decision-making.",
                "Education systems worldwide are adapting to incorporate digital tools and methodologies. Online learning platforms have become increasingly sophisticated."
            ],
            advanced: [
                "Quantum computing represents a paradigm shift in computational capabilities, leveraging quantum mechanical phenomena such as superposition and entanglement to process information exponentially faster than classical computers.",
                "Bioengineering encompasses the application of engineering principles to biological systems, including genetic modification, synthetic biology, and tissue engineering for therapeutic applications.",
                "Cryptocurrency blockchain technology utilizes cryptographic hash functions, consensus algorithms, and distributed ledger systems to create decentralized financial networks.",
                "Machine learning algorithms, particularly deep neural networks, employ gradient descent optimization and backpropagation to identify complex patterns in multidimensional datasets.",
                "Nanotechnology manipulation involves precise control of matter at the atomic and molecular scale, enabling revolutionary applications in electronics, medicine, and materials science."
            ],
            expert: [
                "#!/usr/bin/env python3\\nimport sys, os, re\\nfrom typing import Dict, List, Optional\\n\\ndef parse_config(file_path: str) -> Dict[str, any]:\\n    \\\"\\\"\\\"Parse configuration file with regex validation.\\\"\\\"\\\"\\n    config = {}\\n    pattern = r'^([a-zA-Z_][a-zA-Z0-9_]*)\\\\s*=\\\\s*(.+)$'\\n    return config",
                "SELECT u.username, COUNT(p.id) as post_count, AVG(r.rating) as avg_rating\\nFROM users u\\nLEFT JOIN posts p ON u.id = p.user_id\\nLEFT JOIN ratings r ON p.id = r.post_id\\nWHERE u.created_at >= '2023-01-01'\\nGROUP BY u.id, u.username\\nHAVING COUNT(p.id) > 5\\nORDER BY avg_rating DESC;",
                "const fetchData = async <T>(url: string): Promise<T | null> => {\\n  try {\\n    const response = await fetch(url, {\\n      headers: { 'Content-Type': 'application/json' },\\n      credentials: 'include'\\n    });\\n    return response.ok ? await response.json() : null;\\n  } catch (error) {\\n    console.error('Fetch error:', error);\\n    return null;\\n  }\\n};",
                "export interface IUserRepository {\\n  findById(id: string): Promise<User | undefined>;\\n  create(data: CreateUserDTO): Promise<User>;\\n  update(id: string, data: Partial<User>): Promise<User | undefined>;\\n  delete(id: string): Promise<boolean>;\\n}\\n\\nclass UserService implements IUserRepository {",
                "@media (prefers-reduced-motion: no-preference) {\\n  .typing-animation {\\n    animation: typewriter 4s steps(40, end), blink-caret 0.75s step-end infinite;\\n  }\\n}\\n\\n@keyframes typewriter {\\n  from { width: 0; }\\n  to { width: 100%; }\\n}"
            ]
        };
        
        const texts = textCorpus[this.settings.difficulty];
        const randomText = texts[Math.floor(Math.random() * texts.length)];
        this.testState.originalText = randomText;
        this.renderText();
    }
    
    renderText() {
        if (!this.testState.originalText) {
            this.textDisplay.textContent = "Configure your test settings and click 'Start Test' to begin";
            return;
        }
        



        this.textDisplay.innerHTML = '';
        
        for (let i = 0; i < this.testState.originalText.length; i++) {
            const char = this.testState.originalText[i];
            const span = document.createElement('span');
            span.textContent = char;
            
            if (i < this.testState.typedText.length) {
                // character had been typed
                if (this.testState.originalText[i] === this.testState.typedText[i]) {
                    span.className = 'char-correct';
                } else {
                    span.className = 'char-incorrect';
                }
            } else if (i === this.testState.typedText.length) {
                // urrent character
                span.className = 'char-current';
            } else {
                // pending characters
                span.className = 'char-pending';
            }
            
            this.textDisplay.appendChild(span);
        }
    }
    
    startTest() {
        this.generateNewText();
        
        this.testState = {
            ...this.testState,
            isActive: true,
            
            isPaused: false,
            isComplete: false,
 timeLeft: this.settings.duration,
  timeElapsed: 0,
            typedText: '',
            currentIndex: 0,
            wpm: 0,


            accuracy: 100,
            errors: 0,
            correctChars: 0,
            totalChars: 0
        };
        
        this.startTime = Date.now();
        this.typingInput.disabled = false; 
 this.typingInput.value = '';
        this.typingInput.focus();
        this.startBtn.disabled = true;
        this.testControls.style.display = 'block';
        
        this.updateInputStatus();
        this.updateStats();
        this.renderText();
        this.startTimer();

        this.playSound('keyPress');
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.testState.timeLeft--;
            this.testState.timeElapsed++;
            
            if (this.testState.timeLeft <= 0) {
                this.completeTest();
            } else {
                this.updateStats();
            }
        }, 1000);
    }
    
    handleInput(value) {
        if (!this.testState.isActive || this.testState.isPaused || this.testState.isComplete) return;
        
        const oldLength = this.testState.typedText.length;
        this.testState.typedText = value;
        
        // Calculate stats
        let correctChars = 0;
        let errors = 0;
        
        for (let i = 0; i < value.length; i++) {
            if (this.testState.originalText[i] === value[i]) {
                correctChars++;
            } else {

                errors++;
            }
        }
        
        this.testState.correctChars = correctChars;
        this.testState.errors = errors;
        this.testState.totalChars = value.length;  
        // Calculate WPM and accuracy
        const timeElapsed = (Date.now() - this.startTime) / 1000;
        this.testState.wpm = timeElapsed > 0 ? Math.round((correctChars / 5) / (timeElapsed / 60)) : 0;
        this.testState.accuracy = value.length > 0 ? Math.round((correctChars / value.length) * 100) : 100;
        
        // Sound feedback for new characters
        if (value.length > oldLength) {
            const lastChar = value[value.length - 1];
            const expectedChar = this.testState.originalText[value.length - 1];
            
            if (lastChar === expectedChar) {
                this.playSound('correct');
            } else {



                this.playSound('incorrect');
            }
        }
        
        this.renderText();
        this.updateStats();

        this.updateProgress();
        
        // Check if test is complete
        if (value.length >= this.testState.originalText.length) {
            this.completeTest();
        }
    }
    
    updateStats() {
        this.statWpm.textContent = this.testState.wpm;
        this.statAccuracy.textContent = `${this.testState.accuracy}%`;
        this.statErrors.textContent = this.testState.errors;

        this.statTime.textContent = Math.max(0, this.testState.timeLeft);
    }
    
    updateProgress() {
        if (this.testState.isActive) {
            const progress = (this.testState.timeElapsed / (this.testState.timeElapsed + this.testState.timeLeft)) * 100;
            this.progressFill.style.width = `${progress}%`;
        }
    }
    
    updateInputStatus() {
        if (this.testState.isComplete) {
            this.inputStatus.textContent = "Test Complete!";
        } else if (this.testState.isPaused) {


            this.inputStatus.textContent = "Test Paused";
        } else if (this.testState.isActive) {
            this.inputStatus.textContent = "Typing...";
        } else {
            this.inputStatus.textContent = "Press 'Start Test' to begin";
        }
    }
    
    completeTest() {
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        const finalTimeElapsed = (Date.now() - this.startTime) / 1000;
        const mistakes = this.findCommonMistakes();
        
        const result = {
            wpm: this.testState.wpm,
            accuracy: this.testState.accuracy,
            errors: this.testState.errors,

            totalChars: this.testState.totalChars,
            timeElapsed: finalTimeElapsed,
            difficulty: this.settings.difficulty,
            date: new Date().toISOString(),
            mistakes: mistakes
        };
        
        this.testState.isActive = false;
        this.testState.isComplete = true;
        this.typingInput.disabled = true;
        this.startBtn.disabled = false;

        this.testControls.style.display = 'none';
        
        this.updateInputStatus();

        this.saveTestResult(result);

        this.showResultsModal(result);
        this.updatePersonalBest();
        this.updateChart();
        this.playSound('complete');
    }
    
    findCommonMistakes() {
        const mistakes = {};
        const minLength = Math.min(this.testState.originalText.length, this.testState.typedText.length);
        
        for (let i = 0; i < minLength; i++) {
            const original = this.testState.originalText[i];
            const typed = this.testState.typedText[i];
            
            if (original !== typed) {
                const mistake = `'${original}' → '${typed}'`;

                mistakes[mistake] = (mistakes[mistake] || 0) + 1;
            }
        }
        
        return mistakes;
    }
    
    resetTest() {
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        this.testState = {
            ...this.testState,
            isActive: false,
            isPaused: false,

            isComplete: false,
            timeLeft: this.settings.duration,
            timeElapsed: 0,

            typedText: '',
            currentIndex: 0,
            wpm: 0,
            accuracy: 100,
            errors: 0,
            correctChars: 0,
            totalChars: 0
        };
        
        this.typingInput.value = '';
        this.typingInput.disabled = true;
        this.startBtn.disabled = false;
        this.testControls.style.display = 'none';
        this.progressFill.style.width = '0%';
        
        this.updateStats();
        this.updateInputStatus();
        this.renderText();
    }
    
    showResultsModal(result) {
        //  metrics
        this.resultsMetrics.innerHTML = `
            <div class="result-metric">
                <div class="result-value">${result.wpm}</div>
                <div class="result-label">Words/Min</div>
            </div>
            <div class="result-metric">
                <div class="result-value">${result.accuracy}%</div>
                <div class="result-label">Accuracy</div>
            </div>
            <div class="result-metric">
                <div class="result-value">${result.totalChars}</div>
                <div class="result-label">Characters</div>
            </div>
            <div class="result-metric">
                <div class="result-value">${result.errors}</div>
                <div class="result-label">Errors</div>
            </div>
        `;
        
        // Populate mistakes  Taking help by ai model 
        const topMistakes = Object.entries(result.mistakes)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);
        
        if (topMistakes.length > 0) {
            this.mistakesList.innerHTML = topMistakes.map(([mistake, count]) => `
                <div class="mistake-item">
                    <span class="mistake-text">${mistake}</span>
                    <span class="mistake-count">${count} time${count !== 1 ? 's' : ''}</span>
                </div>
            `).join('');
            this.commonMistakes.style.display = 'block';
        } else {
            this.commonMistakes.style.display = 'none';
        }
        
        this.resultsModal.classList.add('show');
    }
    
    closeResultsModal() {
        this.resultsModal.classList.remove('show');
    }
    
    handleRetry() {
        this.closeResultsModal();
        this.resetTest();
        this.startTest();
    }
    
    saveTestResult(result) {
        try {
            const existingResults = JSON.parse(localStorage.getItem('typingTestResults') || '[]');
            existingResults.push(result);
            
            // Keep only the last 50 results ///Its changeable  acoording to choice 
            if (existingResults.length > 50) {
                existingResults.splice(0, existingResults.length - 50);
            }
            
            localStorage.setItem('typingTestResults', JSON.stringify(existingResults));
        } catch (error) {
            console.error('Failed to save test result:', error);
        }
    }
    
    getTestResults() {
        try {
            return JSON.parse(localStorage.getItem('typingTestResults') || '[]');
        } catch (error) {
            console.error('Failed to load test results:', error);
            return [];
        }
    }
    
    getBestResult() {
        const results = this.getTestResults();
        if (results.length === 0) return null;
        
        return results.reduce((best, current) => {
            if (current.wpm > best.wpm) return current;
            if (current.wpm === best.wpm && current.accuracy > best.accuracy) return current;
            return best;
        });
    }
    
    updatePersonalBest() {
        const best = this.getBestResult();
        const results = this.getTestResults().slice(-3).reverse();
        
        if (!best && results.length === 0) {
            this.personalBestContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📊</div>
                    <p>Complete your first test to see your records here</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        
        if (best) {
            html += `
                <div class="best-record">
                    <div class="best-header">
                        <div>
                            <div class="best-wpm">${best.wpm} WPM</div>
                            <div class="best-details">${best.accuracy}% accuracy • ${this.formatDate(best.date)}</div>
                        </div>
                        <div class="best-difficulty">${this.capitalizeFirst(best.difficulty)}</div>
                    </div>
                </div>
            `;
        }
        
        if (results.length > 0) {
            html += '<div class="recent-title">Recent Results</div>';
            results.forEach(result => {
                html += `
                    <div class="recent-result">
                        <div>
                            <div class="best-wpm">${result.wpm} WPM</div>
                            <div class="best-details">${result.accuracy}% accuracy • ${this.formatDate(result.date)}</div>
                        </div>
                        <div class="best-difficulty">${this.capitalizeFirst(result.difficulty)}</div>
                    </div>
                `;
            });
        }
        
        this.personalBestContent.innerHTML = html;
    }
    
    updateChart() {
        const results = this.getTestResults().slice(-10);
        
        if (results.length === 0) {
            this.chartContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📈</div>
                    <p>Complete multiple tests to see your progress chart</p>
                </div>
            `;
            return;
        }
        
        const maxWpm = Math.max(...results.map(r => r.wpm));
        const minWpm = Math.min(...results.map(r => r.wpm));
        const range = maxWpm - minWpm || 1;
        
        let barsHtml = '';
        results.forEach((result, index) => {
            const height = ((result.wpm - minWpm) / range) * 100;
            const date = new Date(result.date);
            
            barsHtml += `
                <div class="chart-bar" style="height: ${Math.max(height, 10)}%">
                    <div class="chart-tooltip">
                        <div>${result.wpm} WPM</div>
                        <div>${result.accuracy}% accuracy</div>
                        <div>${date.toLocaleDateString()}</div>
                    </div>
                </div>
            `;
        });
        
        this.chartContent.innerHTML = `
            <div class="chart-container">
                ${barsHtml}
            </div>
            <div class="chart-labels">
                <span>${minWpm} WPM</span>
                <span>${maxWpm} WPM</span>
            </div>
        `;
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());

        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';


        if (diffDays <= 7) return `${diffDays - 1} days ago`;
        return date.toLocaleDateString();
    }
    
    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    
    toggleTheme() {
        document.body.classList.toggle('dark');

        const isDark = document.body.classList.contains('dark');


        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        localStorage.setItem('soundEnabled', this.soundEnabled);

        

        const icon = this.soundToggle.querySelector('.volume-icon');
        icon.textContent = this.soundEnabled ? '🔊' : '🔇';
    }
    
    loadSettings() {
        // Load theme
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.body.classList.add('dark');
        }
        
        // Load sound setting
        const soundEnabled = localStorage.getItem('soundEnabled');
        if (soundEnabled !== null) {

            this.soundEnabled = soundEnabled === 'true';
            const icon = this.soundToggle.querySelector('.volume-icon');
            icon.textContent = this.soundEnabled ? '🔊' : '🔇';
        }
        
        // load test settings
        const savedSettings = localStorage.getItem('testSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.settings = { ...this.settings, ...settings };
                

                // update Ui
                this.setDuration(this.settings.duration);
                this.difficultySelect.value = this.settings.difficulty;
                this.languageSelect.value = this.settings.language;
            } catch (error) {
                console.error('Failed to load settings:', error);
            }
        }
        
        // update initial display
        this.updatePersonalBest();
        this.updateChart();
    }
    
    saveSettings() {
        localStorage.setItem('testSettings', JSON.stringify(this.settings));
    }
}

// initialize the application when DOM is loaded


document.addEventListener('DOMContentLoaded', () => {
    new TypingTest();
});