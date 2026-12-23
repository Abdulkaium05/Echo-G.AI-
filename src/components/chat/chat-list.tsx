
// src/components/chat/chat-list.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatItem, type ChatItemProps } from './chat-item';
import { Search, Users, MessageCircle, Plus, Loader2, AlertCircle, Edit, Leaf, Bot as BotIcon } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { AddContactDialog } from './add-contact-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getUserChats, mapChatToChatItem, type Chat, getUserProfile, type UserProfile, BOT_UID } from '@/services/firestore';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useBlockUser } from '@/context/block-user-context';
import { useTrash } from '@/context/trash-context'; 
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserProfileDialog } from '../profile/user-profile-dialog';
import { useVIP } from '@/context/vip-context';

interface ChatListProps {
  currentChatId?: string;
  currentUserId: string | null | undefined;
}

type AIPersona = 'blue-bird' | 'green-leaf' | 'echo-bot';

export function ChatList({ currentChatId, currentUserId }: ChatListProps) {
  const { userProfile, isUserProfileLoading } = useAuth();
  const { toast } = useToast();
  const { addBlockedUser, unblockUser, isUserBlocked } = useBlockUser();
  const { trashChat, isChatTrashed } = useTrash();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [chats, setChats] = useState<ChatItemProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    type: 'block' | 'delete' | 'unblock' | null;
    userId?: string;
    chatId?: string;
    userName?: string;
    chatItem?: ChatItemProps;
  }>({ isOpen: false, type: null });

  const [profileDialogState, setProfileDialogState] = useState<{
    isOpen: boolean;
    profile: UserProfile | null;
  }>({ isOpen: false, profile: null });
  
  const [aiPersona, setAiPersona] = useState<AIPersona>('blue-bird');

  useEffect(() => {
    // This effect ensures the component re-renders when the persona is toggled.
    if (typeof window === 'undefined') return;

    const checkGlobalPersona = () => {
        const savedPersona = localStorage.getItem('ai_persona') as AIPersona | null;
        setAiPersona(savedPersona || 'blue-bird');
    };
    checkGlobalPersona();

    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === 'ai_persona') {
            checkGlobalPersona();
        }
    };
    window.addEventListener('storage', handleStorageChange);


    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  
  useEffect(() => {
    if (!currentUserId || isUserProfileLoading || !userProfile) {
        setLoading(true); // Keep showing loading until profile and user ID are ready
        return;
    }

    setLoading(true);
    setError(null);
    
    console.log("ChatList: Subscribing to chats for user:", currentUserId);
    
    // The subscription function that will handle updates
    const handleChatUpdates = async (fetchedChats: Chat[]) => {
        console.log(`ChatList: Received ${fetchedChats.length} chats for user ${currentUserId}`);
        const chatItemsPromises = fetchedChats.map(chat => mapChatToChatItem(
            chat, 
            currentUserId,
        ));
        const chatItems = await Promise.all(chatItemsPromises);
        setChats(chatItems);
        setLoading(false);
    };

    // The error handler for the subscription
    const handleSubscriptionError = (err: Error) => {
        console.error("ChatList: Error fetching chats:", err);
        setError(err.message || "Failed to load chats.");
        setLoading(false);
    };

    // Establish the subscription
    const unsubscribe = getUserChats(
        currentUserId,
        handleChatUpdates,
        handleSubscriptionError
    );

    // Cleanup function to unsubscribe when the component unmounts or dependencies change
    return () => {
        console.log("ChatList: Unsubscribing from chats for user:", currentUserId);
        if (unsubscribe) unsubscribe();
    };
  }, [currentUserId, userProfile, isUserProfileLoading]);


  const handleBlockUser = (userId: string, userName: string) => {
    setDialogState({ isOpen: true, type: 'block', userId, userName });
  };

  const handleUnblockUser = (userId: string, userName: string) => {
    setDialogState({ isOpen: true, type: 'unblock', userId, userName });
  };

  const handleDeleteChat = (chatItem: ChatItemProps) => {
    setDialogState({ isOpen: true, type: 'delete', chatId: chatItem.id, userName: chatItem.name, chatItem });
  };
  
  const handleViewProfile = async (userId: string) => {
    const profile = await getUserProfile(userId);
    if (profile) {
      setProfileDialogState({ isOpen: true, profile });
    } else {
      toast({ title: 'Error', description: 'Could not load user profile.', variant: 'destructive'});
    }
  };

  const confirmBlockUser = () => {
    if (dialogState.userId) {
      addBlockedUser(dialogState.userId);
      toast({
        title: `User Blocked`,
        description: `You have blocked ${dialogState.userName}. You can unblock them from the chat list context menu.`,
        variant: "destructive"
      });
    }
    setDialogState({ isOpen: false, type: null });
  };

  const confirmUnblockUser = () => {
    if (dialogState.userId) {
      unblockUser(dialogState.userId);
      toast({
        title: `User Unblocked`,
        description: `You can now chat with ${dialogState.userName} again.`,
      });
    }
    setDialogState({ isOpen: false, type: null });
  };

  const confirmDeleteChat = () => {
    if (dialogState.chatItem) {
      trashChat(dialogState.chatItem);
      toast({
        title: `Chat with ${dialogState.userName} moved to Trash`,
        description: "You can restore it from Settings.",
        variant: "destructive"
      });
    }
    setDialogState({ isOpen: false, type: null });
  };

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const allMatchingChats = chats.filter(chat => {
    if (isChatTrashed(chat.id)) return false;
    if (!normalizedQuery) return true;
    return (
      chat.name.toLowerCase().includes(normalizedQuery) ||
      (chat.lastMessage || '').toLowerCase().includes(normalizedQuery)
    );
  });

  // Sort chats by timestamp, but handle BOT_UID to always be at the top
  const sortedChats = allMatchingChats.sort((a, b) => {
      if (a.contactUserId === BOT_UID) return -1;
      if (b.contactUserId === BOT_UID) return 1;
      return b.lastMessageTimestampValue - a.lastMessageTimestampValue;
  });
  
    if (loading) {
        return (
            <div className="flex flex-col flex-1 h-full bg-background items-center justify-center p-4">
                 <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
                 <p className="text-sm text-muted-foreground">Loading Chats...</p>
            </div>
        );
    }

     if (error) {
         return (
             <div className="flex flex-col flex-1 h-full bg-background items-center justify-center p-4 text-center">
                  <AlertCircle className="h-8 w-8 text-destructive mb-2" />
                  <p className="text-sm font-medium text-destructive">Error Loading Chats</p>
                  <p className="text-xs text-muted-foreground mt-1">{error}</p>
             </div>
         );
     }

     if (!currentUserId && !loading) {
         return (
             <div className="flex flex-col flex-1 h-full bg-background items-center justify-center p-4 text-center">
                  <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Please log in to view chats.</p>
             </div>
         );
     }

     const renderChatItems = (chatItems: ChatItemProps[]) => {
        return chatItems.map((chat) => {
            const isBotChat = chat.contactUserId === BOT_UID;
            
            const itemProps = { ...chat };
            if (isBotChat) {
                if (aiPersona === 'green-leaf') {
                    itemProps.name = 'Green Leaf';
                    itemProps.iconIdentifier = 'green-leaf-icon';
                } else if (aiPersona === 'echo-bot') {
                    itemProps.name = 'Echo Bot';
                    itemProps.iconIdentifier = 'echo-bot-icon';
                } else {
                    itemProps.name = 'Blue Bird (AI Assistant)';
                    itemProps.iconIdentifier = 'outline-bird-avatar';
                }
            }

            return (
                <ChatItem 
                    key={itemProps.id} 
                    {...itemProps} 
                    isActive={itemProps.contactUserId === currentChatId}
                    isBlocked={isUserBlocked(itemProps.contactUserId)}
                    onBlockUser={handleBlockUser}
                    onUnblockUser={handleUnblockUser}
                    onDeleteChat={handleDeleteChat}
                    onViewProfile={handleViewProfile}
                />
            );
        });
     }

  return (
    <>
    <TooltipProvider>
      <div className="relative flex flex-col flex-1 h-full min-h-0 bg-background overflow-hidden">
        <div className="px-4 pt-2 pb-3 shrink-0 bg-background">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Search chats or keywords..."
              className="h-12 w-full rounded-full pl-12 pr-4 text-[15px] bg-muted border border-input shadow-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-0"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-2.5 shrink-0 bg-background">
          <span className="text-xs font-bold tracking-[0.06em] uppercase text-muted-foreground truncate">
            Recent Chats
          </span>
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0 transition-opacity"
          >
            Reset Filter
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
           {sortedChats.length > 0 ? (
                <div className="pb-24 w-full min-w-0">
                  <div className="divide-y divide-border border-b border-border w-full min-w-0">
                      {renderChatItems(sortedChats)}
                  </div>
                </div>
            ) : (
                <p className="px-4 py-10 pb-24 text-center text-sm text-muted-foreground">
                    {searchTerm ? `No chats found for "${searchTerm}"` : "No chats found. Add a contact to start messaging!"}
                </p>
            )}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="icon"
              onClick={() => setIsAddContactOpen(true)}
              disabled={!currentUserId}
              aria-label="Add Contact"
              className="absolute bottom-5 right-5 z-20 h-14 w-14 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 active:scale-95 transition-transform"
            >
              <Plus className="h-7 w-7 stroke-[2.25]" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left"><p>Add Contact by User ID</p></TooltipContent>
        </Tooltip>

        {currentUserId && (
            <AddContactDialog
                isOpen={isAddContactOpen}
                onOpenChange={setIsAddContactOpen}
                currentUserId={currentUserId}
            />
        )}
      </div>
    </TooltipProvider>

      <AlertDialog open={dialogState.isOpen} onOpenChange={() => setDialogState({ isOpen: false, type: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialogState.type === 'block' ? `Block ${dialogState.userName}?` :
               dialogState.type === 'unblock' ? `Unblock ${dialogState.userName}?` :
               `Delete Chat with ${dialogState.userName}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dialogState.type === 'block'
                ? `You will not be able to send or receive messages from this user until you unblock them.`
                : dialogState.type === 'unblock'
                ? `You will be able to send and receive messages with this user again.`
                : `This will move the chat to the Trash. You can restore it later from Settings.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: (dialogState.type === 'block' || dialogState.type === 'delete') ? "destructive" : "default" })}
              onClick={() => {
                if (dialogState.type === 'block') {
                  confirmBlockUser();
                } else if (dialogState.type === 'unblock') {
                  confirmUnblockUser();
                } else if (dialogState.type === 'delete') {
                  confirmDeleteChat();
                }
              }}
            >
              {dialogState.type === 'block' ? 'Block' : dialogState.type === 'unblock' ? 'Unblock' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <UserProfileDialog 
        isOpen={profileDialogState.isOpen}
        onOpenChange={(open) => setProfileDialogState({ isOpen: open, profile: open ? profileDialogState.profile : null })}
        profile={profileDialogState.profile}
      />
    </>
  );
}
