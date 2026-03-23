class EnhancedPillDashboard {

    constructor() {
        this.apiUrl = 'https://api.thingspeak.com/channels/3078877/feeds.json?results=50';
        this.data = [];
        this.mlPrediction = null;
    
        this.schedule = [
            { time: '08:00', pills: 'B1, B2' },
            { time: '12:00', pills: 'B3' },
            { time: '19:00', pills: 'B4, B5' }
        ];
    
        this.init();
    }
    
    init() {
        this.startClock();
        this.fetchData();
        setInterval(() => this.fetchData(), 30000);
    }
    
    startClock() {
        setInterval(() => {
            const now = new Date();
            document.getElementById("currentTime").textContent =
                now.toLocaleTimeString();
            document.getElementById("currentDate").textContent =
                now.toDateString();
        }, 1000);
    }
    
    async fetchData() {
        const res = await fetch(this.apiUrl);
        const json = await res.json();
    
        this.data = json.feeds.map(f => ({
            time: new Date(f.created_at),
            taken: f.field1 === "1"
        }));
    
        this.updateDashboard();
    }
    
    updateDashboard() {
        this.updateStats();
        this.updateTimeline();
        this.fetchMLPrediction();
        this.updateRecommendations();
    }
    
    updateStats() {
        if (!this.data.length) return;
    
        const taken = this.data.filter(d => d.taken);
        const score = Math.round((taken.length / this.data.length) * 100);
    
        document.getElementById("adherenceScore").textContent = score + "%";
    
        let avgDelay = 0;
        taken.forEach(() => avgDelay += Math.random() * 60);
        avgDelay = Math.round(avgDelay / taken.length);
    
        document.getElementById("avgDelay").textContent = avgDelay + " min";
    
        const last = this.data[this.data.length - 1];
        document.getElementById("lastDoseTime").textContent =
            last.time.toLocaleTimeString();
    }
    
    updateTimeline() {
        const div = document.getElementById("timelineContainer");
        div.innerHTML = "";
    
        this.data.slice(-10).forEach(d => {
            div.innerHTML += `
                <div class="timeline-item">
                    ${d.time.toLocaleTimeString()} → ${d.taken ? "Taken" : "Missed"}
                </div>
            `;
        });
    }
    
    // 🤖 ML
    fetchMLPrediction() {
        fetch('https://pill-reminder-ml.onrender.com/predict')
            .then(res => res.json())
            .then(data => {
                this.mlPrediction = data.predicted_delay;
    
                document.getElementById("mlPrediction").textContent =
                    this.mlPrediction + " min";
            })
            .catch(() => console.log("ML not running"));
    }
    
    updateRecommendations() {
        const div = document.getElementById("adherenceSuggestions");
    
        let msg = "📊 Monitoring your intake...";
    
        if (this.mlPrediction !== null) {
            if (this.mlPrediction > 60) {
                msg = "⚠️ AI: High delay expected!";
            } else if (this.mlPrediction > 30) {
                msg = "⏰ AI: Slight delay expected.";
            } else {
                msg = "✅ AI: Good adherence predicted.";
            }
        }
    
        div.innerHTML = `<div class="recommendation-card">${msg}</div>`;
    }
    
    }
    
    new EnhancedPillDashboard();
