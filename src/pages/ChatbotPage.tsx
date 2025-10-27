import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';

export default function ChatbotPage() {
  const [botUrl, setBotUrl] = useState('');
  const [canRenderBot, setCanRenderBot] = useState(false);

  useEffect(() => {
    const sessionId = `gluco_${Math.random().toString(36).substring(2, 10)}`;
    const fullUrl = `https://cdn.botpress.cloud/webchat/v3.0/shareable.html?configUrl=https://files.bpcontent.cloud/2025/05/28/18/20250528180826-V6ZLI8D5.json&userId=${sessionId}`;

    // Set iframe URL
    setBotUrl(fullUrl);
  }, []);

  // When the hidden reset iframe loads, allow the chatbot iframe to render
  const handleResetLoad = () => {
    setCanRenderBot(true);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="p-4 bg-blue-600">
          <div className="flex items-center text-white">
            <MessageSquare className="h-6 w-6 mr-2" />
            <h1 className="text-xl font-semibold">GlucoAid Chatbot Assistant</h1>
          </div>
        </div>

        <div className="p-6 text-center">
          <p className="text-gray-600 mb-4">
            Your diabetes assistant is ready below.
          </p>

          {/* Hidden reset trigger iframe */}
          <iframe
            src="https://messaging.botpress.cloud/conversations/reset"
            style={{ display: 'none' }}
            onLoad={handleResetLoad}
            title="BotpressReset"
          />

          {/* Main chatbot iframe rendered only after reset */}
          {canRenderBot && botUrl && (
            <iframe
              title="GlucoBot"
              src={botUrl}
              width="100%"
              height="600px"
              style={{ border: '1px solid #ccc', borderRadius: '8px' }}
              allow="microphone; autoplay"
            />
          )}
        </div>
      </div>
    </div>
  );
}
