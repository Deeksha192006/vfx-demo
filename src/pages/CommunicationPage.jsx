import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Hash,
  ImagePlus,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/imageHelpers';
import { timeAgo } from '../utils/formatters';
import { AvailabilityBadge, UserAvatar } from '../components/Badges';

export function CommunicationPage({ initialChatId = null }) {
  const {
    state,
    currentUser,
    getUserById,
    sendChatMessage,
    markChatAsRead,
    openOrCreateDM,
    createGroupChat,
    simulateIncomingMessage,
  } = useApp();

  const [viewMode, setViewMode] = useState('chats'); // 'chats' | 'directory'
  const [selectedChatId, setSelectedChatId] = useState(
    initialChatId || state.chats[0]?.id || null
  );
  const [messageText, setMessageText] = useState('');
  const [attachedImage, setAttachedImage] = useState(null);
  const [dirSearch, setDirSearch] = useState('');
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  const imageInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (initialChatId) {
      setSelectedChatId(initialChatId);
      setViewMode('chats');
      markChatAsRead(initialChatId);
    }
  }, [initialChatId]);

  const userChats = useMemo(
    () => state.chats.filter((c) => c.members.includes(currentUser.id)),
    [state.chats, currentUser.id]
  );

  const activeChat =
    userChats.find((c) => c.id === selectedChatId) || userChats[0] || null;

  useEffect(() => {
    if (activeChat && (activeChat.unreadBy?.[currentUser.id] || 0) > 0) {
      markChatAsRead(activeChat.id);
    }
  }, [activeChat?.id, currentUser.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages?.length]);

  const getChatDisplayInfo = (chat) => {
    if (chat.type === 'group') {
      return {
        title: chat.name,
        subtitle: `${chat.members.length} members`,
        otherUser: null,
      };
    }
    const otherId = chat.members.find((m) => m !== currentUser.id) || currentUser.id;
    const other = getUserById(otherId);
    return {
      title: other?.name || 'Direct Message',
      subtitle: other?.specialty || other?.title || other?.role || '',
      otherUser: other,
    };
  };

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    markChatAsRead(chatId);
    setViewMode('chats');
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 720, 0.75);
      setAttachedImage(compressed);
    } catch {
      // ignore invalid
    }
    e.target.value = '';
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!activeChat) return;
    if (!messageText.trim() && !attachedImage) return;
    sendChatMessage(activeChat.id, messageText, attachedImage);
    setMessageText('');
    setAttachedImage(null);
  };

  const handleStartDM = (userId) => {
    const chatId = openOrCreateDM(userId);
    setSelectedChatId(chatId);
    setViewMode('chats');
  };

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!groupName.trim() || selectedMembers.length === 0) return;
    const newId = createGroupChat(groupName, selectedMembers);
    setSelectedChatId(newId);
    setShowGroupModal(false);
    setGroupName('');
    setSelectedMembers([]);
    setViewMode('chats');
  };

  const filteredDirectory = state.users.filter((u) => {
    if (!dirSearch.trim()) return true;
    const q = dirSearch.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      (u.specialty || '').toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employee Communication</h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Studio employee directory, direct messages, and employee-created group channels with
            image sharing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={simulateIncomingMessage}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Simulate Incoming Msg
          </button>
          <button
            type="button"
            onClick={() => setShowGroupModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Group Chat
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setViewMode('chats')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            viewMode === 'chats'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Messages &amp; Groups ({userChats.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode('directory')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            viewMode === 'directory'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Employee Directory ({state.users.length})
        </button>
      </div>

      {viewMode === 'directory' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={dirSearch}
              onChange={(e) => setDirSearch(e.target.value)}
              placeholder="Search by name, department, or specialty..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDirectory.map((person) => (
              <div
                key={person.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={person} size="md" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{person.name}</p>
                        <p className="text-xs text-slate-500">
                          {person.specialty || person.title}
                        </p>
                      </div>
                    </div>
                    <AvailabilityBadge availability={person.availability} />
                  </div>

                  <div className="space-y-1 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-700">Role:</span> {person.role}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-700">Dept:</span>{' '}
                      {person.department}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Phone className="h-3 w-3 text-blue-600" />
                      {person.phone}
                    </p>
                    <p className="inline-flex items-center gap-1.5 truncate w-full">
                      <Mail className="h-3 w-3 shrink-0 text-blue-600" />
                      <span className="truncate">{person.email}</span>
                    </p>
                  </div>
                </div>

                {person.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => handleStartDM(person.id)}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Send Direct Message
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid min-h-[540px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:grid-cols-3">
          {/* Chat Sidebar */}
          <div className="border-b border-slate-200 bg-slate-50/70 lg:border-r lg:border-b-0">
            <div className="border-b border-slate-200 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Channels &amp; Direct Messages
              </p>
            </div>
            <div className="max-h-60 divide-y divide-slate-100 overflow-y-auto lg:max-h-[500px]">
              {userChats.map((chat) => {
                const info = getChatDisplayInfo(chat);
                const unread = chat.unreadBy?.[currentUser.id] || 0;
                const lastMsg = chat.messages[chat.messages.length - 1];
                const isSelected = activeChat?.id === chat.id;

                return (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => handleSelectChat(chat.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                      isSelected
                        ? 'bg-blue-50 border-l-4 border-l-blue-600'
                        : 'hover:bg-white'
                    }`}
                  >
                    {chat.type === 'group' ? (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                        <Hash className="h-4 w-4" />
                      </div>
                    ) : (
                      <UserAvatar user={info.otherUser} size="md" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {info.title}
                        </p>
                        {unread > 0 && (
                          <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {lastMsg
                          ? lastMsg.text || 'Sent an image'
                          : info.subtitle || 'Start conversation'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat Area */}
          <div className="flex h-[520px] flex-col lg:col-span-2 lg:h-[560px]">
            {activeChat ? (
              <>
                {/* Chat Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    {activeChat.type === 'group' ? (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <Hash className="h-4 w-4" />
                      </div>
                    ) : (
                      <UserAvatar user={getChatDisplayInfo(activeChat).otherUser} size="md" />
                    )}
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {getChatDisplayInfo(activeChat).title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {getChatDisplayInfo(activeChat).subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="hidden -space-x-2 sm:flex">
                    {activeChat.members.slice(0, 5).map((mid) => (
                      <UserAvatar key={mid} user={getUserById(mid)} size="xs" />
                    ))}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/50 p-4">
                  {activeChat.messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No messages yet. Say hello to start the thread!
                    </div>
                  ) : (
                    activeChat.messages.map((msg) => {
                      const sender = getUserById(msg.senderId);
                      const isMe = msg.senderId === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          {!isMe && <UserAvatar user={sender} size="sm" />}
                          <div
                            className={`max-w-[78%] space-y-1.5 rounded-2xl px-3.5 py-2.5 shadow-2xs ${
                              isMe
                                ? 'bg-blue-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 text-[10px] opacity-80">
                              <span className="font-semibold">
                                {isMe ? 'You' : sender?.name || 'User'}
                              </span>
                              <span>{timeAgo(msg.createdAt)}</span>
                            </div>
                            {msg.text && <p className="text-xs leading-relaxed">{msg.text}</p>}
                            {msg.image && (
                              <img
                                src={msg.image}
                                alt="Chat attachment"
                                className="max-h-48 w-full rounded-xl object-cover border border-white/20"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Composer */}
                <form
                  onSubmit={handleSend}
                  className="border-t border-slate-200 bg-white p-3 space-y-2"
                >
                  {attachedImage && (
                    <div className="relative inline-block">
                      <img
                        src={attachedImage}
                        alt="Pending attachment"
                        className="h-20 rounded-xl border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setAttachedImage(null)}
                        className="absolute -top-2 -right-2 rounded-full bg-slate-900 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                      title="Attach photo"
                    >
                      <ImagePlus className="h-4 w-4" />
                    </button>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImagePick}
                      className="hidden"
                    />
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write a message to team..."
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                Select a conversation or create a group chat.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateGroup}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Create Group Chat</h3>
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Group Name *
              </label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g., Floor 3 Color Grading Support"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Select Members ({selectedMembers.length} chosen)
              </label>
              <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
                {state.users
                  .filter((u) => u.id !== currentUser.id)
                  .map((user) => {
                    const checked = selectedMembers.includes(user.id);
                    return (
                      <label
                        key={user.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedMembers((p) => [...p, user.id]);
                              } else {
                                setSelectedMembers((p) => p.filter((id) => id !== user.id));
                              }
                            }}
                            className="accent-blue-600"
                          />
                          <UserAvatar user={user} size="xs" />
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{user.name}</p>
                            <p className="text-[10px] text-slate-500">
                              {user.specialty || user.role}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={selectedMembers.length === 0}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Create Group
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
