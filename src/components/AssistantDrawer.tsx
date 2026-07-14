import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  X, 
  Send, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Image,
  Mic,
  MicOff,
  Paperclip,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import { Movement } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isFunctionCall?: boolean;
  status?: 'pending' | 'success' | 'error';
  attachment?: {
    type: 'image' | 'audio';
    url: string;
  };
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Movement, 'id' | 'type'>) => void;
  availableBalance: number;
  userName: string;
}

export default function AssistantDrawer({ isOpen, onClose, onRegisterExpense, availableBalance, userName }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola ${userName}! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes decirme cosas como "Gasté 50.000 en pizza hoy" o subir un ticket.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Media states
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [pendingFile, setPendingFile] = useState<{ data: string; mimeType: string; url: string; type: 'image' | 'audio' } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, pendingFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setPendingFile({
        data: base64,
        mimeType: file.type,
        url: URL.createObjectURL(file),
        type: 'image'
      });
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          setPendingFile({
            data: base64,
            mimeType: 'audio/webm',
            url: URL.createObjectURL(audioBlob),
            type: 'audio'
          });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      setError('No se pudo acceder al micrófono. Por favor verifica los permisos.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !pendingFile) || isLoading) return;

    const userMessage = input.trim();
    const currentFile = pendingFile;
    
    setInput('');
    setPendingFile(null);
    setError(null);
    
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: userMessage || (currentFile?.type === 'image' ? 'He subido una imagen' : 'He enviado un audio'),
      attachment: currentFile ? { type: currentFile.type, url: currentFile.url } : undefined
    }]);
    
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          file: currentFile ? { data: currentFile.data, mimeType: currentFile.mimeType } : null,
          context: {
            userName,
            availableBalance,
            currentDate: new Date().toISOString().split('T')[0]
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.status === 503) {
          throw new Error('El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.');
        } else if (data.status === 429) {
          throw new Error('He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.');
        } else {
          throw new Error(data.error || 'Algo salió mal');
        }
      }

      const { text, functionCalls } = data;

      if (text) {
        setMessages(prev => [...prev, { role: 'assistant', content: text }]);
      }

      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          if (call.name === 'registerExpense') {
            const { amount, date, description, category } = call.args as any;
            
            // Format date correctly if needed
            const formattedDate = new Date(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) + '.';
            
            onRegisterExpense({
              amount,
              description,
              category,
              date: formattedDate,
              time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false })
            });

            setMessages(prev => [...prev, { 
              role: 'assistant', 
              content: `He registrado el gasto: ${description} por $${amount.toLocaleString()} en la categoría ${category}.`,
              isFunctionCall: true,
              status: 'success'
            }]);
          }
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0d0f14] border-l border-slate-800 shadow-2xl z-[60] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-[#16181d]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold tracking-tight">Asistente Inteligente</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">En línea</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, idx) => (
                <div 
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.attachment && (
                      <div className="mb-2">
                        {msg.attachment.type === 'image' ? (
                          <img 
                            src={msg.attachment.url} 
                            alt="Attachment" 
                            className="max-w-full rounded-xl border border-slate-700 shadow-lg"
                          />
                        ) : (
                          <div className="bg-indigo-600/20 border border-indigo-500/30 p-3 rounded-xl flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                              <Mic className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs text-indigo-200 font-medium italic">Nota de voz enviada</span>
                          </div>
                        )}
                      </div>
                    )}
                    <div className={`
                      p-4 rounded-2xl text-sm leading-relaxed
                      ${msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-[#16181d] text-slate-200 border border-slate-800/50 rounded-tl-none'}
                    `}>
                      {msg.content}
                      {msg.isFunctionCall && msg.status === 'success' && (
                        <div className="mt-3 pt-3 border-t border-slate-700/30 flex items-center gap-2 text-emerald-400 font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Gasto registrado</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider px-1">
                      {msg.role === 'user' ? 'Tú' : 'Asistente'}
                    </span>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#16181d] border border-slate-800/50 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                    <div className="flex gap-1">
                      <motion.div 
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                      />
                      <motion.div 
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                      />
                      <motion.div 
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                        className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                      />
                    </div>
                    <span className="text-xs text-slate-500 font-medium">Pensando...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-200 leading-relaxed">{error}</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-[#16181d]/50 border-t border-slate-800">
              {pendingFile && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 bg-[#1c1f26] border border-slate-700 rounded-2xl flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {pendingFile.type === 'image' ? (
                      <div className="relative w-12 h-12">
                        <img src={pendingFile.url} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                        <div className="absolute inset-0 bg-black/20 rounded-lg" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                        <Mic className="w-6 h-6 text-indigo-400" />
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {pendingFile.type === 'image' ? 'Imagen seleccionada' : 'Audio grabado'}
                      </p>
                      <p className="text-xs text-white font-medium truncate max-w-[200px]">
                        Listo para enviar
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setPendingFile(null)}
                    className="p-2 hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              <div className="flex flex-col gap-4">
                <div className="relative flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input 
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Escribe un mensaje..."
                      className="w-full bg-[#0d0f14] border border-slate-800 rounded-2xl py-4 pl-4 pr-12 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-600/50 transition-all"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <input 
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept="image/*"
                        className="hidden"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                        title="Subir imagen"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  {isRecording ? (
                    <button 
                      onClick={stopRecording}
                      className="w-14 h-14 bg-rose-600 text-white rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-rose-600/20 animate-pulse"
                    >
                      <MicOff className="w-6 h-6" />
                    </button>
                  ) : (
                    <button 
                      onClick={startRecording}
                      className="w-14 h-14 bg-[#16181d] border border-slate-800 text-slate-400 hover:text-white rounded-2xl flex items-center justify-center transition-all active:scale-95"
                    >
                      <Mic className="w-6 h-6" />
                    </button>
                  )}

                  <button 
                    onClick={handleSend}
                    disabled={isLoading || (!input.trim() && !pendingFile)}
                    className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                  >
                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-600 text-center font-medium uppercase tracking-[0.2em]">
                  Usa el asistente para registrar gastos con voz o imagen
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
