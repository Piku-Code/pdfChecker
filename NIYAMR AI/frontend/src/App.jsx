import React, { useState } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [rules, setRules] = useState(['', '', '']);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false); // added loading state

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleRuleChange = (index, value) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const handleSubmit = async () => {
    if (!file || rules.some(r => r === '')) {
      alert('Please upload a PDF and enter all 3 rules.');
      return;
    }
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('rules', JSON.stringify(rules));
    setLoading(true); // set loading before API call
    try {
      const response = await fetch('http://localhost:3001/check', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error(error);
      alert('Error checking PDF');
    } finally {
      setLoading(false); // set loading false after API call ends
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">PDF Checker</h1>
      <div className="mb-4">
        <label className="block mb-2">Upload PDF:</label>
        <input type="file" accept=".pdf" onChange={handleFileChange} className="border p-2" />
      </div>
      <div className="mb-4">
        <label className="block mb-2">Rules:</label>
        {rules.map((rule, index) => (
          <input
            key={index}
            type="text"
            value={rule}
            onChange={(e) => handleRuleChange(index, e.target.value)}
            placeholder={`Rule ${index + 1}`}
            className="border p-2 mb-2 w-full"
          />
        ))}
      </div>
      <button 
        onClick={handleSubmit} 
        className="bg-blue-500 text-white p-2 rounded"
        disabled={loading} // disable button while loading to prevent duplicate submissions
      >
        {loading ? 'Checking...' : 'Check Document'}
      </button>
      {loading && (
        <p className="mt-2 text-blue-600 font-semibold">Checking document, please wait...</p>
      )}
      {results.length > 0 && !loading && (
        <table className="mt-4 w-full border">
          <thead>
            <tr>
              <th className="border p-2">Rule</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Evidence</th>
              <th className="border p-2">Reasoning</th>
              <th className="border p-2">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index}>
                <td className="border p-2">{result.rule}</td>
                <td className="border p-2">{result.status}</td>
                <td className="border p-2">{result.evidence}</td>
                <td className="border p-2">{result.reasoning}</td>
                <td className="border p-2">{result.confidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
