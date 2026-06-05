import React, { useState, useEffect } from 'react';
import { Dices, Copy, X, Table2, Download } from 'lucide-react';

export default function App() {
  const [participants, setParticipants] = useState([
    "Person 1", "Person 2", "Person 3", "Person 4", "Person 5", "Person 6"
  ]);
  const [newParticipant, setNewParticipant] = useState("");
  const [teamsPerPerson, setTeamsPerPerson] = useState(3);
  const [results, setResults] = useState([]);
  const [copied, setCopied] = useState(false);

  // 48 Teams for WC 2026, using the exact provided ranking to create fair "Buckets"
  const allTeamsSorted = [
    "🇫🇷 France", "🇪🇸 Spain", "🇦🇷 Argentina", "🏴󠁧󠁢󠁥󠁮󠁧󠁿 England", "🇵🇹 Portugal", "🇧🇷 Brazil",
    "🇲🇦 Morocco", "🇳🇱 Netherlands", "🇧🇪 Belgium", "🇩🇪 Germany", "🇭🇷 Croatia", "🇨🇴 Colombia",
    "🇸🇳 Senegal", "🇲🇽 Mexico", "🇺🇸 USA", "🇺🇾 Uruguay", "🇯🇵 Japan", "🇨🇭 Switzerland",
    "🇮🇷 Iran", "🇹🇷 Turkey", "🇦🇹 Austria", "🇪🇨 Ecuador", "🇰🇷 South Korea", "🇦🇺 Australia",
    "🇩🇿 Algeria", "🇪🇬 Egypt", "🇨🇦 Canada", "🇳🇴 Norway", "🇵🇦 Panama", "🇨🇮 Ivory Coast",
    "🇸🇪 Sweden", "🇵🇾 Paraguay", "🇨🇿 Czechia", "🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scotland", "🇨🇩 DR Congo", "🇹🇳 Tunisia",
    "🇺🇿 Uzbekistan", "🇶🇦 Qatar", "🇮🇶 Iraq", "🇿🇦 South Africa", "🇸🇦 Saudi Arabia", "🇯🇴 Jordan",
    "🇧🇦 Bosnia and Herzegovina", "🇨🇻 Cape Verde", "🇬🇭 Ghana", "🇭🇹 Haiti", "🇨🇼 Curaçao", "🇳🇿 New Zealand"
  ];

  const maxTeamsPerPerson = Math.floor(allTeamsSorted.length / (participants.length || 1));

  // Ensure teamsPerPerson doesn't exceed the available teams if participants change
  useEffect(() => {
    if (teamsPerPerson > maxTeamsPerPerson) {
      setTeamsPerPerson(maxTeamsPerPerson || 1);
    }
  }, [participants.length, maxTeamsPerPerson, teamsPerPerson]);

  const addParticipant = () => {
    if (newParticipant.trim() && participants.length < 48) {
      setParticipants([...participants, newParticipant.trim()]);
      setNewParticipant("");
      setResults([]); // Clear previous run
    }
  };

  const removeParticipant = (index) => {
    setParticipants(participants.filter((_, i) => i !== index));
    setResults([]); // Clear previous run
  };

  const runSweepstake = () => {
    if (participants.length < 2) return;

    let newResults = participants.map(p => ({ name: p, teams: [] }));

    // Create pots based on the number of participants so everyone gets exactly 1 team per pot
    for (let potIndex = 0; potIndex < teamsPerPerson; potIndex++) {
      const start = potIndex * participants.length;
      const end = start + participants.length;
      
      // Extract the bucket of teams and shuffle them
      let currentPot = [...allTeamsSorted.slice(start, end)];
      
      // Fisher-Yates Shuffle
      for (let i = currentPot.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentPot[i], currentPot[j]] = [currentPot[j], currentPot[i]];
      }

      // Assign one random team from this pot to everyone
      participants.forEach((p, idx) => {
        newResults[idx].teams.push(currentPot[idx]);
      });
    }

    setResults(newResults);
  };

  const copyToSheets = () => {
    if (!results.length) return;
    
    // Create Tab-Separated Values (TSV) which pastes perfectly into Google Sheets
    let tsv = "Participant\t" + Array.from({length: teamsPerPerson}, (_, i) => `Team ${i + 1} (Pot ${i + 1})`).join("\t") + "\n";
    results.forEach(r => {
      tsv += `${r.name}\t` + r.teams.join("\t") + "\n";
    });

    const textArea = document.createElement("textarea");
    textArea.value = tsv;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
    document.body.removeChild(textArea);
  };

  const downloadCsv = () => {
    if (!results.length) return;
    let csv = "Participant," + Array.from({length: teamsPerPerson}, (_, i) => `Team ${i + 1} (Pot ${i + 1})`).join(",") + "\n";
    results.forEach(r => {
      csv += `"${r.name}",` + r.teams.map(t => `"${t}"`).join(",") + "\n";
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "world_cup_sweepstake.csv";
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-emerald-700">World Cup 2026 Sweepstake Generator</h1>
            <p className="text-gray-500 text-sm mt-1">Configure players, run the draw, and paste straight into Google Sheets.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={runSweepstake}
              disabled={participants.length < 2}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
            >
              <Dices className="w-5 h-5" />
              Run Sweepstake
            </button>
            {results.length > 0 && (
              <>
                <button onClick={copyToSheets} className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg font-medium transition-colors">
                  <Copy className="w-4 h-4" />
                  {copied ? "Copied!" : "Copy for Sheets"}
                </button>
                <button onClick={downloadCsv} className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg font-medium transition-colors" title="Download CSV">
                  <Download className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Configuration Sidebar */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6 h-fit">
            <div>
              <h2 className="text-lg font-semibold mb-3 text-gray-800">1. Draw Settings</h2>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teams per Person</label>
              <select
                value={teamsPerPerson}
                onChange={(e) => {
                  setTeamsPerPerson(Number(e.target.value));
                  setResults([]);
                }}
                className="w-full border border-gray-300 rounded-lg p-2.5 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {Array.from({length: maxTeamsPerPerson || 1}, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>{n} Teams each ({n * participants.length} total teams)</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="block text-sm font-medium text-gray-700">2. Participants ({participants.length})</label>
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newParticipant}
                  onChange={(e) => setNewParticipant(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addParticipant()}
                  placeholder="Add a name..."
                  className="flex-1 border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button onClick={addParticipant} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium">Add</button>
              </div>
              <ul className="space-y-2 max-h-64 overflow-y-auto pr-2">
                {participants.map((p, i) => (
                  <li key={i} className="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">{p}</span>
                    <button onClick={() => removeParticipant(i)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Results Area */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">3. Results</h2>
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                <Table2 className="w-12 h-12 mb-3 opacity-40 text-emerald-600" />
                <p className="font-medium text-gray-500">Ready for the draw</p>
                <p className="text-sm mt-1">Click "Run Sweepstake" when you're set.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="border-b-2 border-gray-200 p-3 bg-gray-50 font-semibold text-gray-700 whitespace-nowrap">Participant</th>
                      {Array.from({length: teamsPerPerson}, (_, i) => (
                        <th key={i} className="border-b-2 border-gray-200 p-3 bg-gray-50 font-semibold text-gray-700 whitespace-nowrap">
                          Pot {i + 1} Team
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => (
                      <tr key={i} className="hover:bg-emerald-50/50 transition-colors">
                        <td className="border-b border-gray-100 p-3 font-medium text-gray-800 whitespace-nowrap">{r.name}</td>
                        {r.teams.map((t, j) => (
                          <td key={j} className="border-b border-gray-100 p-3 text-gray-600 whitespace-nowrap">{t}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        
        {/* Pots Preview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Active Seeding Pots</h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full font-medium">
              Top {participants.length * teamsPerPerson} teams used
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Teams are grouped by strength into dynamic pots based on your number of participants. Every player draws exactly one team from each pot.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({length: teamsPerPerson}, (_, i) => {
              const start = i * participants.length;
              const end = start + participants.length;
              const currentPot = allTeamsSorted.slice(start, end);
              return (
                <div key={i} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <h3 className="font-semibold text-sm mb-3 text-emerald-700 border-b border-gray-200 pb-2">Pot {i + 1}</h3>
                  <ul className="text-sm text-gray-600 grid grid-cols-2 gap-x-2 gap-y-1.5">
                    {currentPot.map(t => <li key={t} className="truncate" title={t}>• {t}</li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}