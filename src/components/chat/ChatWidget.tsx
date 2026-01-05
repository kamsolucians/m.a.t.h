import React from 'react';
import { MessageCircle, X, Send, Phone } from 'lucide-react';
import { Button } from '../ui/Button';
import { useSettingsStore } from '../../store/useSettingsStore';

export function ChatWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [messages, setMessages] = React.useState<{ text: string; isUser: boolean }[]>([
    { text: 'Hello! How can we help you today?', isUser: false },
  ]);
  const { whatsappNumber } = useSettingsStore();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setMessages([...messages, { text: message, isUser: true }]);
    setMessage('');

    // Simulate response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { text: 'Thanks for your message. A support agent will reply shortly.', isUser: false },
      ]);
    }, 1000);
  };

  const openWhatsApp = () => {
    const url = `https://wa.me/${whatsappNumber}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full shadow-lg bg-green-600 hover:bg-green-700"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <div className="flex h-[500px] w-[350px] flex-col rounded-lg border bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-green-600 p-4 text-white rounded-t-lg">
            <h3 className="font-semibold">Support Chat</h3>
            <div className="flex items-center gap-2">
              <button onClick={openWhatsApp} className="rounded-full p-1 hover:bg-green-700" title="Chat on WhatsApp">
                <Phone className="h-4 w-4" />
              </button>
              <button onClick={() => setIsOpen(false)} className="rounded-full p-1 hover:bg-green-700">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 text-sm ${
                    msg.isUser
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="border-t p-4 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
              />
              <Button type="submit" size="icon" disabled={!message.trim()} className="bg-green-600 hover:bg-green-700">
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-2 text-center">
              <button
                type="button"
                onClick={openWhatsApp}
                className="text-xs text-green-600 hover:underline flex items-center justify-center gap-1 w-full"
              >
                <Phone className="h-3 w-3" />
                Continue on WhatsApp
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
