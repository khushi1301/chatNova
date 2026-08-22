import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import AddCommentRoundedIcon from "@mui/icons-material/AddCommentRounded";
import SearchBar from "./SearchBar";
import ChatListItem from "./ChatListItem";
import NewChatDialog from "./NewChatDialog";
import SidebarSkeleton from "./SidebarSkeleton";
import PresenceAvatar from "../common/PresenceAvatar";
import {
  setActiveConversation,
  toggleConversationPin,
  toggleConversationMute,
  selectTotalUnreadCount,
} from "../../store/slices/chatSlice";
import { logout } from "../../store/slices/authSlice";

export default function Sidebar() {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);

  const conversations = useSelector((s) => s.chat.conversations);
  const chatStatus = useSelector((s) => s.chat.status);
  const activeConversationId = useSelector((s) => s.chat.activeConversationId);
  const typingByConversation = useSelector((s) => s.chat.typingByConversation);
  const user = useSelector((s) => s.auth.user);
  const totalUnread = useSelector(selectTotalUnreadCount);

  // Live unread badge in the browser tab title, so someone with the app
  // backgrounded still gets a signal that something new arrived.
  useEffect(() => {
    document.title = totalUnread > 0 ? `(${totalUnread}) ChatNova` : "ChatNova";
    return () => {
      document.title = "ChatNova";
    };
  }, [totalUnread]);

  const rows = useMemo(() => {
    // Server already returns conversations pinned-first / recency-sorted
    // (see chatSlice's sortConversations) — just filter here, don't re-sort.
    return conversations
      .map((c) => {
        const contact = c.isGroup
          ? { name: c.groupName || "Group", avatarColor: "#7B61FF", status: undefined }
          : c.participants.find((p) => p.id !== user?.id);
        return { ...c, contact };
      })
      .filter((c) => c.contact?.name?.toLowerCase().includes(query.toLowerCase()));
  }, [conversations, query, user?.id]);

  const isInitialLoading = chatStatus === "loading" && conversations.length === 0;

  return (
    <Box
      sx={{
        width: 320,
        flexShrink: 0,
        bgcolor: "var(--ink)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2.5,
          py: 2.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box className="waveform">
            <span />
            <span />
            <span />
          </Box>
          <Typography
            sx={{
              color: "var(--text-inverse)",
              fontFamily: "Sora, sans-serif",
              fontWeight: 700,
              fontSize: 19,
            }}
          >
            ChatNova
          </Typography>
        </Box>
        <IconButton size="small" onClick={() => setNewChatOpen(true)} title="Start a new chat">
          <AddCommentRoundedIcon sx={{ color: "var(--text-inverse-muted)", fontSize: 20 }} />
        </IconButton>
      </Box>

      <SearchBar value={query} onChange={setQuery} />

      <Box sx={{ flex: 1, overflowY: "auto", mt: 1 }} className="scroll-thin">
        {isInitialLoading ? (
          <SidebarSkeleton />
        ) : (
          <>
            {rows.map((row) => (
              <ChatListItem
                key={row.id}
                contact={row.contact}
                lastMessage={row.lastMessage?.text}
                lastMessageAt={row.lastMessageAt}
                unreadCount={row.unreadCount}
                isActive={row.id === activeConversationId}
                isTyping={typingByConversation[row.id] === row.contact?.id}
                isPinned={row.isPinned}
                isMuted={row.isMuted}
                query={query}
                onClick={() => dispatch(setActiveConversation(row.id))}
                onTogglePin={() => dispatch(toggleConversationPin(row.id))}
                onToggleMute={() => dispatch(toggleConversationMute(row.id))}
              />
            ))}
            {rows.length === 0 && (
              <Typography
                sx={{
                  color: "var(--text-inverse-muted)",
                  textAlign: "center",
                  mt: 4,
                  fontSize: 13,
                  px: 2,
                }}
              >
                {query ? `No conversations match "${query}"` : "No conversations yet — start one!"}
              </Typography>
            )}
          </>
        )}
      </Box>

      {/* Current user footer */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          px: 2.5,
          py: 2,
          borderTop: "1px solid var(--ink-border)",
        }}
      >
        <PresenceAvatar
          name={user?.name}
          color={user?.avatarColor}
          status="online"
          size={38}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ color: "var(--text-inverse)", fontWeight: 600, fontSize: 14 }}
          >
            {user?.name}
          </Typography>
          <Typography sx={{ color: "var(--mint)", fontSize: 12 }}>
            Online
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={() => dispatch(logout())}
          title="Log out"
        >
          <LogoutRoundedIcon
            sx={{ color: "var(--text-inverse-muted)", fontSize: 20 }}
          />
        </IconButton>
      </Box>

      <NewChatDialog open={newChatOpen} onClose={() => setNewChatOpen(false)} />
    </Box>
  );
}
