import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function PredictionPage() {
  const [formData, setFormData] = useState({
    pregnancies: 0,
    glucose: 0,
    blood_pressure: 0,
    insulin: 0,
    bmi: 0,
    age: 0,
    gender: 0,         // 0 = Female, 1 = Male
    heart_disease: 0,  // 0 or 1
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    risk: string;
    note: string;
    probability?: number;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // 🔗 Send to FastAPI backend
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Prediction API failed');

      const prediction = await response.json();
      console.log('Prediction result:', prediction);
      setResult({
        risk: prediction.risk,
        note: prediction.note,
        probability: prediction.probability,
      });

      // 📝 Log to Supabase
      const { error } = await supabase
        .from('diabetes_predictions')
        .insert({
          user_id: user.id,
          ...formData,
          prediction_result: prediction.risk,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Prediction error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: ['gender', 'heart_disease'].includes(name)
        ? parseInt(value)
        : parseFloat(value),
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Diabetes Risk Assessment</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Numeric fields */}
            {[
              { label: 'Pregnancies', name: 'pregnancies' },
              { label: 'Glucose Level (mg/dL)', name: 'glucose' },
              { label: 'Blood Pressure (mm Hg)', name: 'blood_pressure' },
              { label: 'Insulin (mu U/ml)', name: 'insulin' },
              { label: 'BMI', name: 'bmi', step: 0.1 },
              { label: 'Age', name: 'age' }
            ].map(({ label, name, step }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                <input
                  type="number"
                  name={name}
                  min="0"
                  step={step ?? 1}
                  value={formData[name as keyof typeof formData]}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
              </div>
            ))}

            {/* Gender select */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value={0}>Female</option>
                <option value={1}>Male</option>
              </select>
            </div>

            {/* Heart disease select */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Heart Disease</label>
              <select
                name="heart_disease"
                value={formData.heart_disease}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Assess Risk'}
          </button>
        </form>

        {result && (
          <div
            className={`mt-6 p-4 rounded-md ${
              result.risk === 'high'
                ? 'bg-red-50 text-red-800'
                : result.risk === 'medium'
                ? 'bg-yellow-50 text-yellow-800'
                : 'bg-green-50 text-green-800'
            }`}
          >
            <p className="font-medium">{result.note}</p>
            {result.probability !== undefined && (
              <p className="text-sm mt-1 opacity-80">
                Estimated probability: {(result.probability * 100).toFixed(1)}%
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
