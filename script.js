const { useState, useEffect, useRef, useMemo } = React;

const DIET_TYPES = [
    { id: 'meat', label: 'Carnivore', factor: 3.3 },
    { id: 'mixed', label: 'Flexitarien', factor: 1.5 },
    { id: 'veggie', label: 'Végétarien', factor: 0.5 },
    { id: 'vegan', label: 'Végétalien', factor: 0.2 }
];

const BADGES_DATA = [
    { id: 'bike', title: 'Vélo Hero', icon: '🚲', condition: (data) => data.transport < 20, desc: 'Moins de 20km voiture/sem' },
    { id: 'food', title: 'Chef Green', icon: '🥗', condition: (data) => data.dietFactor <= 0.5, desc: 'Régime bas carbone' },
    { id: 'digital', title: 'Digital Monk', icon: '📵', condition: (data) => data.streaming < 5, desc: 'Moins de 5h streaming/sem' },
    { id: 'master', title: 'Eco Master', icon: '🌍', condition: (data) => data.total < 15, desc: 'Empreinte totale minime' }
];

const Header = () => (
    <header className="text-center py-8 px-4 animate-fade-in-down">
        <div className="inline-block p-3 rounded-full bg-eco-100 mb-4 animate-bounce">🌱</div>
        <h1 className="text-4xl font-bold text-eco-800 mb-2">EcoTrack Dashboard</h1>
        <p className="text-gray-600 max-w-lg mx-auto">
            Visualise ton impact carbone hebdomadaire et débloque des badges.
        </p>
    </header>
);

const CarbonChart = ({ data }) => {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (canvasRef.current) {
            if (chartRef.current) chartRef.current.destroy();

            const ctx = canvasRef.current.getContext('2d');
            chartRef.current = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Transport', 'Alimentation', 'Numérique'],
                    datasets: [{
                        data: [data.transport, data.diet, data.digital],
                        backgroundColor: ['#f87171', '#fbbf24', '#60a5fa'],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: { position: 'bottom', labels: { font: { family: 'Outfit' } } },
                        tooltip: { 
                            callbacks: { 
                                label: (ctx) => `${ctx.label}: ${Math.round(ctx.raw)} kg CO2` 
                            } 
                        }
                    },
                    animation: { animateScale: true, animateRotate: true }
                }
            });
        }
    }, [data]);

    return (
        <div className="h-64 relative">
            <canvas ref={canvasRef}></canvas>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-gray-700 transition-all duration-300">{Math.round(data.total)}</span>
                <span className="text-xs text-gray-500 uppercase tracking-wider">kg CO2/sem</span>
            </div>
        </div>
    );
};

const Badges = ({ stats, inputs }) => {
    const logicData = { 
        transport: inputs.transportKm, 
        dietFactor: inputs.diet.factor, 
        streaming: inputs.streamingHours,
        total: stats.total
    };

    return (
        <div className="grid grid-cols-2 gap-4 mt-6">
            {BADGES_DATA.map(badge => {
                const isUnlocked = badge.condition(logicData);
                return (
                    <div key={badge.id} className={`p-3 rounded-xl border-2 flex items-center gap-3 transition-all duration-500 ${isUnlocked ? 'border-eco-500 bg-white shadow-md transform scale-105' : 'border-gray-200 bg-gray-50 opacity-50 grayscale'}`}>
                        <span className="text-2xl">{badge.icon}</span>
                        <div>
                            <h4 className={`font-bold text-sm ${isUnlocked ? 'text-eco-800' : 'text-gray-400'}`}>{badge.title}</h4>
                            <p className="text-[10px] text-gray-500 leading-tight">{badge.desc}</p>
                        </div>
                    </div>
                )
            })}
        </div>
    );
};

const App = () => {
    const [inputs, setInputs] = useState({
        transportKm: 150,
        diet: DIET_TYPES[1],
        streamingHours: 10
    });

    const stats = useMemo(() => {
        const transport = inputs.transportKm * 0.12;
        const diet = 2.5 * inputs.diet.factor * 7; 
        const digital = inputs.streamingHours * 0.1;
        return { transport, diet, digital, total: transport + diet + digital };
    }, [inputs]);

    return (
        <div className="min-h-screen flex flex-col items-center pb-12">
            <Header />
            <main className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                    <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">⚙️ Tes Habitudes</h2>
                    
                    <div className="mb-8">
                        <label className="flex justify-between text-gray-700 font-medium mb-2">
                            <span>Transport (Voiture)</span>
                            <span className="text-eco-600 font-bold">{inputs.transportKm} km/sem</span>
                        </label>
                        <input type="range" min="0" max="500" step="10" value={inputs.transportKm} 
                            onChange={(e) => setInputs({...inputs, transportKm: Number(e.target.value)})}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none" />
                    </div>

                    <div className="mb-8">
                        <label className="block text-gray-700 font-medium mb-3">Régime Alimentaire</label>
                        <div className="grid grid-cols-2 gap-2">
                            {DIET_TYPES.map((type) => (
                                <button key={type.id} onClick={() => setInputs({...inputs, diet: type})}
                                    className={`py-2 px-3 text-sm rounded-lg border transition-all ${inputs.diet.id === type.id ? 'bg-eco-500 text-white border-eco-500 shadow-md' : 'bg-white text-gray-600 hover:border-eco-300'}`}>
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="flex justify-between text-gray-700 font-medium mb-2">
                            <span>Streaming & Vidéo</span>
                            <span className="text-blue-500 font-bold">{inputs.streamingHours} h/sem</span>
                        </label>
                        <input type="range" min="0" max="100" value={inputs.streamingHours} 
                            onChange={(e) => setInputs({...inputs, streamingHours: Number(e.target.value)})}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none" />
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 card-hover">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">Ton Empreinte Carbone</h2>
                        <CarbonChart data={stats} />
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                        <h2 className="text-xl font-bold text-gray-800 mb-2">🏆 Tes Badges</h2>
                        <Badges stats={stats} inputs={inputs} />
                    </div>
                </div>
            </main>
            <footer className="mt-12 text-center text-gray-400 text-sm pb-6">
                &copy; 2025 EcoTrack.
            </footer>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);