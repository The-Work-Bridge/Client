
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import { 
  Loader2, Send, ArrowLeft, Paperclip, FileText, 
  Download, X, Image as ImageIcon, FolderArchive, MessageSquare
} from 'lucide-react';
import { orderApi } from '@/entities/order/api/orderApi';
import { chatApi, fileApi } from '@/entities/chat/api/chatApi';
import { apiClient } from '@/shared/api/apiClient';
import Header from '@/widgets/header/Header'; 

const getAuthData = () => {
  const token = localStorage.getItem('workbridge_token');
  if (!token) {
    console.error("DEBUG CHAT: Токен 'workbridge_token' відсутній у localStorage!");
    return null;
  }
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const data = {
      id: payload.id || payload.userId || (!isNaN(Number(payload.sub)) ? Number(payload.sub) : null),
      sub: payload.sub ? String(payload.sub) : null, 
      name: payload.name || payload.username || null,
      role: payload.role || payload.roles?.[0] || null
    };
    return data;
  } catch (e) { 
    console.error("DEBUG CHAT: Помилка парсингу JWT токена", e);
    return null; 
  }
};

const isImageFile = (file: any) => {
  if (file.mimeType && file.mimeType.startsWith('image/')) return true;
  const nameToCheck = file.originalName || file.key || '';
  return /\.(jpg|jpeg|png|gif|webp|avif)$/i.test(nameToCheck.split('?')[0]);
};

const formatBytes = (bytes: number, decimals = 1) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
};

interface AttachedFile {
  id: number;
  name: string;
}

const WorkspaceChatPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const authData = getAuthData(); 

  const [order, setOrder] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'chat' | 'files'>('chat');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isFileUploading, setIsFileUploading] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  useEffect(() => {
    if (!id) return;
    const orderId = Number(id);

    const loadChatData = async () => {
      try {
        const orderData = await orderApi.getOrderById(orderId);
        setOrder(orderData);
        const historyResponse = await chatApi.getHistory(orderId);
        const chatHistory = historyResponse.content ? [...historyResponse.content].reverse() : [];
        setMessages(chatHistory);
        
        if (chatHistory.length > 0) {
          console.log("=== ДІАГНОСТИКА БЕКЕНДУ ===");
          console.log("Мій профіль з токену:", authData);
          console.log("Дані замовлення (Order):", orderData);
          console.log("Перше повідомлення з беку повністю:", chatHistory[0]);
          console.log("===========================");
        }
      } catch (error) {
        console.error("Помилка завантаження чату:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChatData();

    const token = localStorage.getItem('workbridge_token');
    const stompClient = new Client({
      brokerURL: 'ws://localhost:8080/ws-chat',
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 5000,
    });

    stompClient.onConnect = () => {
      stompClient.subscribe(`/topic/order/${orderId}`, (message) => {
        const newMessage = JSON.parse(message.body);
        console.log("Нове повідомлення по WebSocket:", newMessage);
        setMessages((prev) => [...prev, newMessage]);
      });
    };

    stompClient.activate();
    stompClientRef.current = stompClient;

    return () => {
      if (stompClient.connected) {
        stompClient.deactivate();
      }
    };
  }, [id]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsFileUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const fileToUpload = files[i];
        const storageKey = await fileApi.uploadFile(fileToUpload);
        const confirmResponse = await apiClient.post<any>(`/files/confirm-upload?key=${storageKey}`);
        setAttachedFiles((prev) => [...prev, { id: confirmResponse.data.id || confirmResponse.data.size, name: fileToUpload.name }]);
      }
    } catch (error) {
      console.error("Помилка файлу:", error);
    } finally {
      setIsFileUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && attachedFiles.length === 0) || !id || !stompClientRef.current?.connected) return;

    const payload = {
      content: inputText.trim(),
      fileIds: attachedFiles.map(f => f.id)
    };

    stompClientRef.current.publish({
      destination: `/app/chat/order/${id}/send`,
      body: JSON.stringify(payload),
    });

    setInputText("");
    setAttachedFiles([]);
  };

  const allHistoryFiles = messages.flatMap(msg => 
    (msg.files || []).map((f: any) => ({ ...f, author: msg.authorName, date: msg.createdAt }))
  );
  const imageFiles = allHistoryFiles.filter(isImageFile);
  const documentFiles = allHistoryFiles.filter(f => !isImageFile(f));

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F9FAFB]">
        <Loader2 className="w-10 h-10 animate-spin text-[#FF6B9E]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      
      <div className="shrink-0 z-50">
        <Header />
      </div>
      
      <div className="bg-white border-b border-[#E5E7EB] shrink-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/chats')} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-gray-600">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[18px] font-bold text-[#111827] line-clamp-1">{order?.title || `Проєкт #${id}`}</h1>
              <p className="text-[13px] text-gray-500 font-medium mt-0.5">
                Бюджет: <span className="text-[#10B981] font-bold">₴{order?.price?.toLocaleString('uk-UA')}</span>
              </p>
            </div>
          </div>
          <div className="bg-pink-50 text-[#FF6B9E] border border-pink-100 px-3 py-1 rounded-full text-[12px] font-bold hidden sm:block shadow-sm">
            {order?.status === 'IN_PROGRESS' ? 'В процесі' : order?.status === 'READY' ? 'Очікує перевірки' : order?.status}
          </div>
        </div>

        <div className="border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-6">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`py-3 text-[14px] font-bold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'chat' ? 'border-[#FF6B9E] text-[#FF6B9E]' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> Повідомлення
            </button>
            <button 
              onClick={() => setActiveTab('files')}
              className={`py-3 text-[14px] font-bold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'files' ? 'border-[#FF6B9E] text-[#FF6B9E]' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <FolderArchive className="w-4 h-4" /> Всі файли 
              <span className="bg-gray-100 text-gray-600 text-[11px] px-2 py-0.5 rounded-full">{allHistoryFiles.length}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 relative min-h-0 flex flex-col bg-[#F9FAFB]">
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.18)_1.5px,rgba(255,107,158,0.1)_1.5px,transparent_2px)] [background-size:24px_24px] pointer-events-none z-0" />

        <div className="flex-1 overflow-y-auto relative z-10 min-h-0">
          <div className="max-w-5xl mx-auto w-full h-full">
            
            {activeTab === 'chat' ? (
              <div className="px-4 sm:px-6 py-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-400 py-12 text-[14px] bg-white rounded-2xl border border-gray-100 max-w-md mx-auto shadow-sm mt-8">
                    Тут поки немає повідомлень. Напишіть щось першим!
                  </div>
                ) : (
                  messages.map((msg, msgIndex) => {
                    
                  
                    const isMe = (() => {
                      if (!authData) return false;

                      const myId = authData.id ? String(authData.id) : null;
                      const mySub = authData.sub ? authData.sub.toLowerCase() : null;
                      const myName = authData.name ? authData.name.toLowerCase() : null;

                   
                      const msgBackendId = msg.userId || msg.senderId || msg.authorId || 
                                           msg.sender?.id || msg.author?.id || msg.user?.id || msg.sender?.userId;
                      
                    
                      const authorClean = msg.authorName?.trim() || msg.sender?.username || msg.author?.username || '';
                      const authorLower = authorClean.toLowerCase();

                  
                      if (myId && msgBackendId && String(msgBackendId) === myId) return true;

                    
                      if (mySub && (authorLower === mySub || authorLower.includes(mySub))) return true;
                      if (myName && (authorLower === myName || authorLower.includes(myName))) return true;


                      if (myId && authorClean.includes(`#${myId}`)) return true;

                     
                      const amIFreelancer = myId && order?.freelancerId && String(order.freelancerId) === myId;
                      const amICustomer = myId && order?.customerId && String(order.customerId) === myId;

                      if (amIFreelancer) {
                        if (authorLower.includes('freelancer')) return true;
                        if (order?.freelancerName && authorClean === order.freelancerName) return true;
                      }
                      if (amICustomer) {
                        if (authorLower.includes('customer') || authorLower.includes('client')) return true;
                        if (order?.customerName && authorClean === order.customerName) return true;
                      }

                    
                      const myRoleLower = String(authData.role || '').toLowerCase();
                      if (authorLower.includes('freelancer') && myRoleLower.includes('freelancer')) return true;
                      if ((authorLower.includes('customer') || authorLower.includes('client')) && (myRoleLower.includes('customer') || myRoleLower.includes('client'))) return true;

                      return false;
                    })();

                    const msgImages = msg.files?.filter(isImageFile) || [];
                    const msgDocs = msg.files?.filter((f: any) => !isImageFile(f)) || [];

                    return (
                      <div key={msg.id || `msg-${msgIndex}`} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                          
                          <div className="flex items-center gap-2 mb-1 text-[11px] text-gray-400 px-1">
                            <span className="font-bold text-gray-600">{msg.authorName || msg.sender?.username || 'Користувач'}</span>
                            <span>•</span>
                            <span>{new Date(msg.createdAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>

                          <div className={`p-4 rounded-[20px] text-[14px] leading-relaxed shadow-sm w-full ${
                            isMe 
                              ? 'bg-[#111827] text-white rounded-tr-none' 
                              : 'bg-white text-[#111827] border border-[#E5E7EB] rounded-tl-none'
                          }`}>
                            {msg.content && <p className="whitespace-pre-wrap break-words">{msg.content}</p>}

                            {msgImages.length > 0 && (
                              <div className={`grid gap-2 mt-3 ${msgImages.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} max-w-[400px]`}>
                                {msgImages.map((img: any, idx: number) => (
                                  <img 
                                    key={img.id || `img-${idx}`} 
                                    src={img.url} 
                                    alt="Вкладення" 
                                    onClick={() => setLightboxImage(img.url)}
                                    className={`w-full object-cover rounded-xl cursor-zoom-in hover:opacity-90 transition-opacity bg-white/10 border ${isMe ? 'border-gray-700' : 'border-gray-200'} ${msgImages.length === 1 ? 'max-h-[250px]' : 'aspect-square'}`}
                                  />
                                ))}
                              </div>
                            )}

                            {msgDocs.length > 0 && (
                              <div className="space-y-2 mt-3 w-full">
                                {msgDocs.map((file: any, index: number) => (
                                  <a 
                                    key={file.id || `doc-${index}`} 
                                    href={file.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className={`flex items-center justify-between gap-3 p-3 rounded-xl text-[12px] transition-colors border ${
                                      isMe ? 'bg-gray-800 hover:bg-gray-700 text-white border-gray-700' : 'bg-gray-50 hover:bg-gray-100 text-[#111827] border-gray-200'
                                    }`}
                                  >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                      <div className={`p-2 rounded-lg ${isMe ? 'bg-gray-700' : 'bg-white shadow-sm'}`}>
                                        <FileText className="w-4 h-4 shrink-0" />
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="truncate font-semibold max-w-[160px]">{file.originalName || file.key.split('_').slice(1).join('_') || 'Файл'}</span>
                                        {file.size && <span className={`text-[10px] mt-0.5 ${isMe ? 'text-gray-400' : 'text-gray-500'}`}>{formatBytes(file.size)}</span>}
                                      </div>
                                    </div>
                                    <Download className="w-4 h-4 shrink-0 opacity-70" />
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            ) : (
              <div className="p-6 sm:p-8 min-h-full">
                {allHistoryFiles.length === 0 ? (
                  <div className="text-center text-gray-400 py-12 bg-white rounded-2xl border border-gray-100 shadow-sm max-w-lg mx-auto">
                    У цьому замовленні ще не було надіслано жодного файлу.
                  </div>
                ) : (
                  <div className="space-y-10">
                    {imageFiles.length > 0 && (
                      <section>
                        <h3 className="text-[16px] font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <ImageIcon className="w-5 h-5 text-[#FF6B9E]" /> Зображення ({imageFiles.length})
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                          {imageFiles.map((img: any, idx) => (
                            <div key={img.id || `all-img-${idx}`} className="relative group aspect-square rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm cursor-zoom-in" onClick={() => setLightboxImage(img.url)}>
                              <img src={img.url} alt="Media" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                <span className="text-white text-[11px] font-medium truncate">{img.originalName || 'image.png'}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {documentFiles.length > 0 && (
                      <section>
                        <h3 className="text-[16px] font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-500" /> Документи ({documentFiles.length})
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {documentFiles.map((doc: any, idx) => (
                            <a key={doc.id || `all-doc-${idx}`} href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-2xl border border-gray-200 bg-white hover:border-[#FF6B9E] hover:shadow-md transition-all group">
                              <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl group-hover:bg-pink-50 group-hover:border-pink-100 transition-colors">
                                <FileText className="w-6 h-6 text-gray-400 group-hover:text-[#FF6B9E]" />
                              </div>
                              <div className="flex flex-col overflow-hidden w-full">
                                <span className="text-[14px] font-bold text-gray-900 truncate">{doc.originalName || doc.key.split('_').slice(1).join('_')}</span>
                                <div className="flex items-center gap-2 text-[12px] text-gray-500 mt-1">
                                  <span className="bg-gray-100 px-2 py-0.5 rounded-md font-medium">{formatBytes(doc.size)}</span>
                                  <span>•</span>
                                  <span className="truncate">{doc.author}</span>
                                </div>
                              </div>
                            </a>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {activeTab === 'chat' && (
          <div className="bg-white border-t border-[#E5E7EB] p-4 sm:p-6 shrink-0 relative z-20">
            <form onSubmit={handleSendMessage} className="max-w-5xl mx-auto flex flex-col gap-3">
              
              {attachedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 px-1">
                  {attachedFiles.map((file) => (
                    <div key={file.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 text-[#111827] px-3.5 py-2 rounded-xl text-[13px] font-semibold shadow-sm animate-fade-in">
                      {/\.(jpg|jpeg|png|gif)$/i.test(file.name) ? <ImageIcon className="w-4 h-4 text-pink-500" /> : <FileText className="w-4 h-4 text-blue-500" />}
                      <span className="max-w-[150px] truncate">{file.name}</span>
                      <button type="button" onClick={() => setAttachedFiles(prev => prev.filter(f => f.id !== file.id))} className="ml-1 text-gray-400 hover:text-red-500 transition-colors bg-white rounded-full p-0.5">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative flex items-center gap-3">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" />
                
                <button type="button" disabled={isFileUploading} onClick={() => fileInputRef.current?.click()} className="w-[52px] h-[52px] flex items-center justify-center bg-gray-50 border border-gray-200 text-gray-500 hover:text-[#FF6B9E] hover:border-[#FF6B9E] hover:bg-pink-50 rounded-2xl transition-all shrink-0 shadow-sm">
                  {isFileUploading ? <Loader2 className="w-5 h-5 animate-spin text-[#FF6B9E]" /> : <Paperclip className="w-5 h-5" />}
                </button>
                
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={isFileUploading ? "Завантаження файлів..." : "Напишіть повідомлення..."} 
                  disabled={isFileUploading}
                  className="w-full h-[52px] px-5 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#FF6B9E] focus:bg-white focus:ring-4 focus:ring-pink-50 transition-all text-[14px] text-[#111827] shadow-inner"
                />
                
                <button type="submit" disabled={(!inputText.trim() && attachedFiles.length === 0) || isFileUploading} className="w-[52px] h-[52px] flex items-center justify-center bg-[#111827] text-white hover:bg-gray-800 rounded-2xl transition-all shrink-0 disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {lightboxImage && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md cursor-zoom-out animate-fade-in" onClick={() => setLightboxImage(null)}>
          <button className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all" onClick={() => setLightboxImage(null)}>
            <X className="w-6 h-6" />
          </button>
          <img src={lightboxImage} alt="Повний екран" className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};

export default WorkspaceChatPage;