// Imports
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Send, Image as ImageIcon, Paperclip, MoreVertical, ArrowLeft, FileText, X, Download, Loader2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import TopNavBar from '../components/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { getUsers, getConversations, getMessages, sendMessage, createConversation, updateConversation, getFollowers, getFollowing, updateMessage, deleteMessage } from '../services/api';
import { confirmAction } from '../utils/toastUtils';

export default function Messages() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const targetUserId = searchParams.get('userId');

    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeChat, setActiveChat] = useState(null); // Conversation ID
    const [activeUser, setActiveUser] = useState(null); // User object of the person chatting with
    const [messageText, setMessageText] = useState('');
    const [usersMap, setUsersMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [attachment, setAttachment] = useState(null); // { file, type, url, name, size }
    const [uploading, setUploading] = useState(false);
    const [editingMessage, setEditingMessage] = useState(null);
    const [activeMessageOptions, setActiveMessageOptions] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const imageInputRef = useRef(null);

    // Initial Data Fetch
    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const initializeChat = async () => {
            try {
                // Fetch all users to map IDs to Names/Avatars
                const usersRes = await getUsers();
                const uMap = {};
                usersRes.data.forEach(u => uMap[u.id] = u);
                setUsersMap(uMap);

                // Fetch conversations for current user
                const convRes = await getConversations(user.id);
                let loadedConvs = convRes.data;

                // Deduplicate conversations (Take most recent if multiple exist for same user pair)
                const uniqueConvsMap = new Map();
                loadedConvs.forEach(conv => {
                    const otherId = conv.participantIds.find(id => String(id) !== String(user.id));
                    if (!otherId) return;
                    
                    if (!uniqueConvsMap.has(otherId)) {
                        uniqueConvsMap.set(otherId, conv);
                    }
                });

                let filteredConvs = Array.from(uniqueConvsMap.values());

                // Handle targetUserId from URL - This user should ALWAYS be visible if they are the direct target
                if (targetUserId && targetUserId !== String(user.id)) {
                    const tIdNum = Number(targetUserId);
                    let existing = filteredConvs.find(c => c.participantIds.includes(tIdNum));

                    if (!existing) {
                        // Check if it exists in the raw unsorted list but was filtered out (e.g. not followed)
                        const rawExisting = loadedConvs.find(c => c.participantIds.includes(tIdNum));
                        if (rawExisting) {
                            filteredConvs = [rawExisting, ...filteredConvs];
                            setActiveChat(rawExisting.id);
                        } else {
                            // Create a new empty conversation visually
                            const newConv = await createConversation({
                                participantIds: [user.id, tIdNum],
                                lastMessage: "Start a conversation",
                                lastTimestamp: new Date().toISOString()
                            });
                            filteredConvs = [newConv.data, ...filteredConvs];
                            setActiveChat(newConv.data.id);
                        }
                    } else {
                        setActiveChat(existing.id);
                    }
                    setActiveUser(uMap[tIdNum]);
                } else if (filteredConvs.length > 0) {
                    setActiveChat(filteredConvs[0].id);
                    const otherId = filteredConvs[0].participantIds.find(id => id !== user.id);
                    setActiveUser(uMap[otherId]);
                    // Update URL to match initial selection if none provided
                    navigate(`/messages?userId=${otherId}`, { replace: true });
                }

                setConversations(filteredConvs);
            } catch (err) {
                console.error("Failed to load chat data", err);
            } finally {
                setLoading(false);
            }
        };

        initializeChat();
    }, [user, navigate, targetUserId]);

    // Fetch messages for active chat & Poll
    useEffect(() => {
        if (!activeChat || !user) return;

        const fetchChatMessages = async () => {
            try {
                // Fetch new messages
                const msgsRes = await getMessages(activeChat);
                setMessages(msgsRes.data);

                // Fetch new conversations to ensure list order updates dynamically
                const convRes = await getConversations(user.id);
                setConversations(prevConvs => {
                    // Update the existing conversations while preserving filter logic
                    // If a conversation exists in the new fetch, update its details
                    const updatedConvs = prevConvs.map(oldConv => {
                        const newConv = convRes.data.find(c => c.id === oldConv.id);
                        return newConv || oldConv;
                    });
                    
                    // Sort them fresh by lastTimestamp
                    return updatedConvs.sort((a, b) => new Date(b.lastTimestamp || 0) - new Date(a.lastTimestamp || 0));
                });

            } catch (err) {
                console.error("Failed to load real-time chat data", err);
            }
        };

        fetchChatMessages();
        const interval = setInterval(fetchChatMessages, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, [activeChat, user]);

    // Auto scroll bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleFileSelect = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        // Limit size to ~5MB for Base64 mock storage
        if (file.size > 5 * 1024 * 1024) {
            toast.error("File size exceeds 5MB limit");
            return;
        }

        setUploading(true);
        const reader = new FileReader();
        reader.onloadend = () => {
            setAttachment({
                file,
                type: type === 'image' ? 'image' : 'file',
                url: reader.result,
                name: file.name,
                size: (file.size / 1024).toFixed(1) + ' KB'
            });
            setUploading(false);
        };
        reader.onerror = () => {
            toast.error("Failed to read file");
            setUploading(false);
        };
        reader.readAsDataURL(file);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!messageText.trim() && !attachment) || !activeChat || !activeUser || uploading) return;

        try {
            if (editingMessage) {
                // Handle Edit
                await updateMessage(editingMessage.id, { content: messageText });
                
                // Update local state instanly
                setMessages(prev => prev.map(m => m.id === editingMessage.id ? { ...m, content: messageText } : m));
                
                // Check if we need to update conversation lastMessage
                const currentConv = conversations.find(c => c.id === activeChat);
                if (currentConv && currentConv.lastTimestamp === editingMessage.timestamp) {
                    await updateConversation(activeChat, { lastMessage: messageText });
                }

                setEditingMessage(null);
                setMessageText('');
                toast.success("Message updated");
                return;
            }

            const newMsg = {
                conversationId: activeChat,
                senderId: user.id,
                receiverId: activeUser.id,
                content: messageText,
                attachment: attachment ? {
                    type: attachment.type,
                    url: attachment.url,
                    name: attachment.name,
                    size: attachment.size
                } : null
            };

            const tempAttachment = attachment;
            
            setMessageText(''); // optimistic UI clear
            setAttachment(null);
            
            await sendMessage(newMsg);

            // Update conversation's last message
            let lastDisplay = newMsg.content;
            if (!lastDisplay && tempAttachment) {
                lastDisplay = tempAttachment.type === 'image' ? "🖼️ Image" : "📎 Attachment";
            }
            
            await updateConversation(activeChat, {
                lastMessage: lastDisplay
            });

            // Update local state instantly
            setMessages(prev => [...prev, { ...newMsg, id: Date.now(), timestamp: new Date().toISOString(), read: false }]);

            // Re-fetch conversations to update order/last message
            const convRes = await getConversations(user.id);
            setConversations(convRes.data);

        } catch (err) {
            console.error("Failed to send message", err);
            toast.error("Failed to send message");
        }
    };

    const handleDeleteMessage = async (msgId) => {
        const confirmed = await confirmAction("Delete this message?");
        if (!confirmed) return;
        try {
            await deleteMessage(msgId);
            const remaining = messages.filter(m => m.id !== msgId);
            setMessages(remaining);
            
            // Update conversation last message if needed
            if (remaining.length > 0) {
                const last = remaining[remaining.length - 1];
                await updateConversation(activeChat, { 
                    lastMessage: last.content || (last.attachment?.type === 'image' ? '🖼️ Image' : '📎 Attachment'),
                    lastTimestamp: last.timestamp
                });
            } else {
                await updateConversation(activeChat, { lastMessage: "Start a conversation" });
            }
            
            toast.success("Message deleted");
        } catch (err) {
            toast.error("Failed to delete message");
        }
        setActiveMessageOptions(null);
    };

    const handleChatSelect = (convId, otherUserId) => {
        setActiveChat(convId);
        setActiveUser(usersMap[otherUserId]);
        navigate(`/messages?userId=${otherUserId}`);
    };

    if (loading) return <div className="min-h-screen bg-theme-bg flex items-center justify-center"><div className="w-8 h-8 rounded-full border-4 border-lavender border-t-transparent animate-spin"></div></div>;

    return (
        <div className="h-screen bg-theme-bg text-theme-text font-inter flex flex-col overflow-hidden transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1400px] w-full mx-auto px-4 pt-24 pb-6 flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                {/* Left Side: Chat List */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`w-full md:w-[350px] flex-shrink-0 glass-effect rounded-2xl border border-theme-border flex flex-col overflow-hidden h-full ${activeChat ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b border-theme-border">
                        <h2 className="text-xl font-bold font-poppins mb-3">Messages</h2>
                        <div className="relative z-50">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                            <input 
                                type="text" 
                                placeholder="Search all creators..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-theme-surface border border-theme-border rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-lavender text-theme-text" 
                            />
                            
                            {/* Global Search Dropdown */}
                            {searchQuery.trim() && (
                                <div className="absolute top-full mt-1 w-full bg-theme-surface border border-theme-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                    {Object.values(usersMap)
                                        .filter(u => u.id !== user.id && (
                                            u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                            u.username?.toLowerCase().includes(searchQuery.toLowerCase())
                                        ))
                                        .map(u => (
                                            <div 
                                                key={u.id} 
                                                onClick={async () => {
                                                    setSearchQuery('');
                                                    // Check if conv exists
                                                    let existingConv = conversations.find(c => c.participantIds.includes(u.id) || c.participantIds.includes(Number(u.id)));
                                                    if (existingConv) {
                                                        handleChatSelect(existingConv.id, u.id);
                                                    } else {
                                                        // Create new conversation on the fly
                                                        try {
                                                            const newConv = await createConversation({
                                                                participantIds: [String(user.id), String(u.id)],
                                                                lastMessage: "Start a conversation",
                                                                lastTimestamp: new Date().toISOString()
                                                            });
                                                            setConversations([newConv.data, ...conversations]);
                                                            handleChatSelect(newConv.data.id, u.id);
                                                        } catch (err) {
                                                            toast.error("Failed to start conversation");
                                                        }
                                                    }
                                                }}
                                                className="flex items-center gap-3 p-3 hover:bg-theme-surface-hover cursor-pointer border-b border-theme-border last:border-0"
                                            >
                                                <img src={u.profileImage || `https://ui-avatars.com/api/?name=${u.name}&background=random`} alt={u.name} className="w-8 h-8 rounded-full" />
                                                <div>
                                                    <p className="font-bold text-sm text-theme-text">{u.name}</p>
                                                    <p className="text-xs text-lavender font-semibold uppercase">{u.role}</p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {conversations.length === 0 ? (
                            <div className="p-6 text-center text-sm text-theme-muted">No conversations yet. Connect with creators to start chatting.</div>
                        ) : (
                            conversations.map(conv => {
                                const otherId = conv.participantIds.find(id => id !== user?.id);
                                const otherPerson = usersMap[otherId];
                                if (!otherPerson) return null;

                                return (
                                    <div
                                        key={conv.id}
                                        onClick={() => handleChatSelect(conv.id, otherId)}
                                        className={`flex items-center gap-3 p-4 border-b border-theme-border cursor-pointer hover:bg-theme-surface-hover transition-colors ${activeChat === conv.id ? 'bg-theme-surface-hover' : ''}`}
                                    >
                                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-theme-border">
                                            <img src={otherPerson.profileImage || `https://ui-avatars.com/api/?name=${otherPerson.firstName}+${otherPerson.lastName}&background=random`} alt={otherPerson.firstName} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center mb-1">
                                                <h3 className="font-bold text-theme-text text-sm truncate">
                                                    {otherPerson.name || `${otherPerson.firstName} ${otherPerson.lastName}`}
                                                </h3>
                                                <span className="text-xs text-theme-muted">
                                                    {conv.lastTimestamp ? new Date(conv.lastTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                                </span>
                                            </div>
                                            <p className="text-xs text-theme-muted truncate">{conv.lastMessage || 'New Conversation'}</p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </motion.div>

                {/* Right Side: Active Chat Window */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`flex-1 glass-effect rounded-2xl border border-theme-border flex flex-col overflow-hidden relative ${!activeChat ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
                    {!activeChat ? (
                        <div className="text-theme-muted text-center p-6">
                            <h3 className="text-xl font-bold mb-2">Select a conversation</h3>
                            <p>Choose a chat from the left or start a new interaction from a profile.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-theme-border flex items-center justify-between bg-theme-surface z-10">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setActiveChat(null)} className="md:hidden mr-2 p-2 hover:bg-theme-surface rounded-full"><ArrowLeft className="w-5 h-5" /></button>
                                    <div className="w-10 h-10 rounded-full overflow-hidden border border-theme-border cursor-pointer" onClick={() => navigate(`/profile/${activeUser?.id}`)}>
                                        <img src={activeUser?.profileImage || `https://ui-avatars.com/api/?name=${activeUser?.firstName}&background=random`} alt="Avatar" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-theme-text text-md leading-tight cursor-pointer hover:underline" onClick={() => navigate(`/profile/${activeUser?.id}`)}>
                                            {activeUser?.name || `${activeUser?.firstName} ${activeUser?.lastName}`}
                                        </h3>
                                        <p className="text-lavender text-xs font-medium">{activeUser?.role}</p>
                                    </div>
                                </div>
                                <button className="text-theme-muted hover:text-theme-text transition-colors">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Messages Body */}
                            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 flex flex-col">
                                {messages.map((msg, idx) => {
                                    const isMe = msg.senderId === user?.id;
                                    const showAvatar = idx === 0 || messages[idx - 1].senderId !== msg.senderId;

                                    return (
                                        <div key={msg.id || idx} className={`flex items-start gap-3 w-full max-w-2xl ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                                            <div className="w-8 h-8 rounded-full shrink-0 flex items-end">
                                                {!isMe && showAvatar && (
                                                    <img src={activeUser?.profileImage || `https://ui-avatars.com/api/?name=${activeUser?.firstName}&background=random`} alt="Avatar" className="w-full h-full rounded-full object-cover border border-theme-border" />
                                                )}
                                            </div>
                                            <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm flex flex-col gap-2 relative group ${isMe ? 'bg-lavender text-white rounded-tr-sm' : 'bg-theme-surface border border-theme-border text-theme-text rounded-tl-sm'}`}>
                                                {isMe && (
                                                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 z-10">
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setActiveMessageOptions(activeMessageOptions === msg.id ? null : msg.id);
                                                            }}
                                                            className="p-1 hover:bg-white/20 rounded-full bg-black/10"
                                                        >
                                                            <MoreVertical size={12} />
                                                        </button>
                                                        
                                                        {activeMessageOptions === msg.id && (
                                                            <div className="absolute right-0 top-6 bg-theme-surface border border-theme-border rounded-lg shadow-xl py-1 z-50 min-w-[100px]">
                                                                {!msg.attachment && (
                                                                    <button 
                                                                        onClick={() => {
                                                                            setEditingMessage(msg);
                                                                            setMessageText(msg.content);
                                                                            setActiveMessageOptions(null);
                                                                        }}
                                                                        className="w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-theme-secondary text-theme-text"
                                                                    >
                                                                        <Pencil size={12} /> Edit
                                                                    </button>
                                                                )}
                                                                <button 
                                                                    onClick={() => handleDeleteMessage(msg.id)}
                                                                    className="w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-theme-secondary text-red-500"
                                                                >
                                                                    <Trash2 size={12} /> Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                {msg.attachment && (
                                                    <div className="mb-1">
                                                        {msg.attachment.type === 'image' ? (
                                                            <div className="rounded-lg overflow-hidden border border-white/10 shadow-lg">
                                                                <img src={msg.attachment.url} alt="Shared content" className="max-w-full max-h-80 object-contain block cursor-pointer hover:opacity-90 transition-opacity" onClick={() => window.open(msg.attachment.url, '_blank')} />
                                                            </div>
                                                        ) : (
                                                            <a href={msg.attachment.url} download={msg.attachment.name} className={`flex items-center gap-3 p-3 rounded-xl border ${isMe ? 'bg-white/10 border-white/20' : 'bg-black/5 border-theme-border'} hover:bg-white/5 transition-colors group`}>
                                                                <div className={`p-2 rounded-lg ${isMe ? 'bg-white/20' : 'bg-lavender/20 text-lavender'}`}>
                                                                    <FileText className="w-5 h-5" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="font-medium text-xs truncate">{msg.attachment.name}</p>
                                                                    <p className="text-[10px] opacity-60 uppercase tracking-tighter">{msg.attachment.size}</p>
                                                                </div>
                                                                <Download className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                                {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                                                <span className={`text-[10px] text-right font-medium opacity-60`}>
                                                    {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sending...'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleSendMessage} className="p-4 border-t border-theme-border bg-theme-surface shrink-0">
                                {/* Attachment Preview */}
                                {attachment && (
                                    <div className="mb-3 flex items-center gap-3 p-2 bg-theme-surface border border-theme-border rounded-xl animate-in fade-in slide-in-from-bottom-2">
                                        <div className="w-12 h-12 rounded-lg bg-black/20 flex items-center justify-center overflow-hidden border border-theme-border">
                                            {attachment.type === 'image' ? (
                                                <img src={attachment.url} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <FileText className="w-6 h-6 text-lavender" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold truncate">{attachment.name}</p>
                                            <p className="text-[10px] text-theme-muted uppercase tracking-tighter">{attachment.size}</p>
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={() => setAttachment(null)}
                                            className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-full transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                {editingMessage && (
                                    <div className="mb-3 flex items-center gap-3 p-2 bg-lavender/10 border-l-4 border-lavender rounded-r-xl animate-in fade-in slide-in-from-bottom-2">
                                        <div className="p-2 rounded-lg bg-lavender/20">
                                            <Pencil className="w-4 h-4 text-lavender" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[10px] text-lavender font-bold uppercase tracking-wider">Editing Message</p>
                                            <p className="text-xs text-theme-text truncate">{editingMessage.content}</p>
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={() => { setEditingMessage(null); setMessageText(''); }}
                                            className="p-1.5 hover:bg-theme-border rounded-full transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                <div className="relative flex items-center bg-black/10 dark:bg-black/20 border border-theme-border rounded-xl px-2">
                                    <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileSelect(e, 'file')} />
                                    <input type="file" ref={imageInputRef} accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e, 'image')} />
                                    
                                    <button 
                                        type="button" 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 text-theme-muted hover:text-lavender transition-colors disabled:opacity-50"
                                        disabled={uploading || !!attachment}
                                    >
                                        <Paperclip className="w-5 h-5" />
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => imageInputRef.current?.click()}
                                        className="p-2 text-theme-muted hover:text-lavender transition-colors disabled:opacity-50"
                                        disabled={uploading || !!attachment}
                                    >
                                        <ImageIcon className="w-5 h-5" />
                                    </button>
                                    <input
                                        type="text"
                                        placeholder={uploading ? "Reading file..." : "Type your message..."}
                                        value={messageText}
                                        onChange={(e) => setMessageText(e.target.value)}
                                        disabled={uploading}
                                        className="flex-1 bg-transparent border-none py-3 px-2 text-sm text-theme-text focus:outline-none focus:ring-0"
                                    />
                                    <button 
                                        type="submit" 
                                        disabled={uploading || (!messageText.trim() && !attachment)} 
                                        className={`${(messageText.trim() || attachment) ? 'bg-lavender text-white hover:bg-lavender-dark' : 'bg-theme-border text-theme-muted'} p-2 rounded-lg transition-colors mr-1 shadow-sm flex items-center justify-center min-w-[36px] min-h-[36px]`}
                                    >
                                        {uploading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4" />}
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </motion.div>
            </main>
        </div>
    );
}
