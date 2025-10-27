import React, { useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Camera, Upload, Image as ImageIcon } from 'lucide-react';
import Webcam from 'react-webcam';

export default function HbA1cPage() {
  const [showCamera, setShowCamera] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ image_url: string; created_at: string }[]>([]);
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadImage = async (file: File | Blob) => {
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Upload to Supabase Storage
      const fileName = `${user.id}/${Date.now()}.jpg`;
      const { error: uploadError, data } = await supabase.storage
        .from('hba1c-results')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('hba1c-results')
        .getPublicUrl(fileName);

      // Save to database
      const { error: dbError } = await supabase
        .from('hba1c_results')
        .insert({
          user_id: user.id,
          image_url: publicUrl,
        });

      if (dbError) throw dbError;

      // Refresh results
      loadResults();
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
      setShowCamera(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadImage(file);
    }
  };

  const captureImage = async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      // Convert base64 to blob
      const res = await fetch(imageSrc);
      const blob = await res.blob();
      await uploadImage(blob);
    }
  };

  const loadResults = async () => {
    try {
      const { data, error } = await supabase
        .from('hba1c_results')
        .select('image_url, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResults(data || []);
    } catch (error) {
      console.error('Error loading results:', error);
    }
  };

  React.useEffect(() => {
    loadResults();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">HbA1c Test Results Upload</h1>

          <div className="space-y-6">
            {showCamera ? (
              <div className="space-y-4">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full rounded-lg"
                />
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={captureImage}
                    disabled={uploading}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <Camera className="h-5 w-5 mr-2" />
                    Capture
                  </button>
                  <button
                    onClick={() => setShowCamera(false)}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setShowCamera(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Use Camera
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  Upload File
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            )}

            {results.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Previous Results</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.map((result, index) => (
                    <div key={index} className="border rounded-lg overflow-hidden">
                      <img
                        src={result.image_url}
                        alt={`HbA1c Result ${index + 1}`}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-2 bg-gray-50">
                        <p className="text-sm text-gray-600">
                          {new Date(result.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}