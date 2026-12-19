import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAT_ENDPOINTS } from '../../config';
import { useShoppingList } from '../../context/ShoppingListContext';

const INITIAL_SUGGESTIONS = [
  'Stores in Kochi',
  'Opening hours',
  'Phone & address for FreshMart',
  'Which store stays open latest?',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! Ask me to find supermarkets by area, check opening hours, phone numbers, addresses, or look up grocery prices.',
  stores: [],
  products: [],
  suggestions: INITIAL_SUGGESTIONS,
};

const MODE_LABELS = {
  gemini: 'Gemini AI',
  openai: 'OpenAI',
  local: 'Live DB',
};

export default function ChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState('local');
  const endRef = useRef(null);
  const shoppingList = useShoppingList();

  useEffect(() => {
    if (!isOpen) return;
    fetch(CHAT_ENDPOINTS.STATUS)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.mode) setMode(data.mode);
      })
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, isOpen]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      stores: [],
      products: [],
      suggestions: [],
    };

    const history = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch(CHAT_ENDPOINTS.SEND, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not reach the assistant.');
      }

      if (data.mode) setMode(data.mode);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Here is what I found:',
          stores: Array.isArray(data.stores) ? data.stores : [],
          products: Array.isArray(data.products) ? data.products : [],
          suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: err.message || 'Sorry, I could not connect to the server. Please make sure the backend is running.',
          stores: [],
          products: [],
          suggestions: INITIAL_SUGGESTIONS.slice(0, 2),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[78vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-chat-pop origin-bottom-right"
          aria-label="ShopFinder AI Assistant"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-700 to-teal-700 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">ShopFinder Assistant</h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  <span className="text-[11px] text-emerald-100 font-medium">
                    {MODE_LABELS[mode] || 'Live DB'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors"
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors"
                title="Close chat"
                aria-label="Close chat"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-emerald-600 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Store Result Cards */}
                  {!isUser && msg.stores.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {msg.stores.map((store) => (
                        <div
                          key={store.name}
                          className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-900">{store.name}</p>
                              <p className="text-[11px] font-semibold text-emerald-700">{store.location}</p>
                            </div>
                            <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {store.inStockCount}/{store.productCount} in stock
                            </span>
                          </div>

                          <div className="text-xs text-slate-600 space-y-1">
                            <p className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-700">Hours:</span>
                              <span>{store.openingHours}</span>
                            </p>
                            <p className="flex items-start gap-1.5">
                              <span className="font-semibold text-slate-700">Address:</span>
                              <span>{store.address}</span>
                            </p>
                            {store.phone && (
                              <p className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-700">Phone:</span>
                                <a
                                  href={`tel:${store.phone}`}
                                  className="text-emerald-700 font-semibold hover:underline"
                                >
                                  {store.phone}
                                </a>
                              </p>
                            )}
                          </div>

                          <Link
                            to={`/shops/${encodeURIComponent(store.name)}`}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-1"
                          >
                            View Store Inventory &rarr;
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Compact Product Cards */}
                  {!isUser && msg.products.length > 0 && (
                    <div className="mt-2 w-full space-y-1.5">
                      {msg.products.map((prod) => {
                        const inStock = (prod.availability || 'Available') === 'Available';
                        return (
                          <div
                            key={prod.id}
                            className="bg-white rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 shadow-xs"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {prod.shopName} · {prod.unit} ·{' '}
                                <span className={inStock ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                                  {inStock ? 'In Stock' : 'Out of Stock'}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-extrabold text-slate-900">
                                ₹{Number(prod.price || 0).toFixed(0)}
                              </span>
                              {shoppingList && inStock && (
                                <button
                                  type="button"
                                  onClick={() => shoppingList.addItem(prod)}
                                  className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                                  title="Add to shopping list"
                                >
                                  + List
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Follow-up Suggestions (only on latest assistant message) */}
                  {!isUser && msg.id === messages[messages.length - 1]?.id && msg.suggestions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => sendMessage(suggestion)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-slate-200 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about stores, hours, phone..."
              maxLength={500}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              aria-label="Message ShopFinder Assistant"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors"
              aria-label="Send message"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <div className="relative">
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring pointer-events-none"
          />
        )}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="relative h-14 px-5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center gap-2.5 font-bold text-sm"
          aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
        >
        {isOpen ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Ask AI'}</span>
        </button>
      </div>
    </div>
  );
}
