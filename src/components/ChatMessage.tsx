import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bot, User, AlertCircle } from "lucide-react";
import { ChatMessage as ChatMessageType } from "@/hooks/useChatAI";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';

  return (
    <div className={cn(
      "flex gap-3 p-4",
      isUser && "flex-row-reverse",
      isSystem && "justify-center"
    )}>
      {!isSystem && (
        <Avatar className="w-8 h-8">
          <AvatarFallback className={cn(
            isUser ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
          )}>
            {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "max-w-[80%] space-y-2",
        isUser && "flex flex-col items-end",
        isSystem && "flex flex-col items-center"
      )}>
        <div className={cn(
          "rounded-lg px-4 py-2",
          isUser && "bg-primary text-primary-foreground",
          message.type === 'ai' && "bg-muted",
          isSystem && "bg-destructive/10 text-destructive"
        )}>
          {isSystem && <AlertCircle className="w-4 h-4 inline mr-2" />}
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {message.actions && message.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.actions.map((action) => (
              <Badge key={action.id} variant="secondary" className="text-xs">
                {action.description}
              </Badge>
            ))}
          </div>
        )}
        
        <span className="text-xs text-muted-foreground">
          {message.timestamp.toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
};