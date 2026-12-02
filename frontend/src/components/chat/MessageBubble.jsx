import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DoneRoundedIcon from '@mui/icons-material/DoneRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import InsertEmoticonRoundedIcon from '@mui/icons-material/InsertEmoticonRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { formatMessageTime } from '../../utils/formatTime';
import EmojiPickerPopover from './EmojiPickerPopover';

const STATUS_ICON = {
  sending: <AccessTimeRoundedIcon sx={{ fontSize: 13, opacity: 0.7 }} />,
  sent: <DoneRoundedIcon sx={{ fontSize: 14 }} />,
  delivered: <DoneAllRoundedIcon sx={{ fontSize: 14 }} />,
  read: <DoneAllRoundedIcon sx={{ fontSize: 14, color: 'var(--mint)' }} />,
  failed: <ErrorOutlineRoundedIcon sx={{ fontSize: 14, color: 'var(--coral)' }} />,
};

function isImageAttachment(attachment) {
  return attachment?.mimeType?.startsWith('image/');
}

function AttachmentPreview({ attachment, apiOrigin }) {
  if (!attachment || !attachment.url) return null;
  const fullUrl = attachment.url?.startsWith('http') ? attachment.url : `${apiOrigin}${attachment.url}`;

  if (isImageAttachment(attachment)) {
    return (
      <Box
        component="img"
        src={fullUrl}
        alt={attachment.fileName}
        sx={{ maxWidth: '100%', maxHeight: 240, borderRadius: '10px', display: 'block', mb: 0.75, cursor: 'pointer' }}
        onClick={() => window.open(fullUrl, '_blank')}
      />
    );
  }

  return (
    <Box
      component="a"
      href={fullUrl}
      target="_blank"
      rel="noreferrer"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 1,
        mb: 0.75,
        borderRadius: '10px',
        bgcolor: 'rgba(0,0,0,0.06)',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <InsertDriveFileRoundedIcon sx={{ fontSize: 20, opacity: 0.8 }} />
      <Typography sx={{ fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {attachment.fileName}
      </Typography>
      <DownloadRoundedIcon sx={{ fontSize: 16, opacity: 0.6 }} />
    </Box>
  );
}

export default function MessageBubble({
  message,
  isOwn,
  currentUserId,
  replySenderName,
  onReply,
  onToggleReaction,
  onEdit,
  onDelete,
  onRetry,
}) {
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.text);

  const isDeleted = Boolean(message.deletedAt);
  const apiOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api$/, '');

  const reactionGroups = message.reactions.reduce((acc, r) => {
    acc[r.emoji] = acc[r.emoji] || [];
    acc[r.emoji].push(r.userId);
    return acc;
  }, {});

  const handleSubmitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== message.text) onEdit(message.id, trimmed);
    setEditing(false);
  };

  return (
    <Box
      className="bubble-in"
      sx={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', mb: 1.25 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: isOwn ? 'row-reverse' : 'row' }}>
        {/* Hover action bar */}
        {!isDeleted && !editing && (
          <Box
            className="bubble-actions"
            sx={{
              display: 'flex',
              gap: 0.25,
              opacity: 0,
              transition: 'opacity 0.15s',
              '.bubble-in:hover &, &:hover': { opacity: 1 },
            }}
          >
            <Tooltip title="Reply">
              <IconButton size="small" onClick={() => onReply(message)}>
                <ReplyRoundedIcon sx={{ fontSize: 16, color: 'var(--text-muted)' }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="React">
              <IconButton size="small" onClick={(e) => setEmojiAnchor(e.currentTarget)}>
                <InsertEmoticonRoundedIcon sx={{ fontSize: 16, color: 'var(--text-muted)' }} />
              </IconButton>
            </Tooltip>
            {isOwn && (
              <>
                <Tooltip title="Edit">
                  <IconButton size="small" onClick={() => setEditing(true)}>
                    <EditRoundedIcon sx={{ fontSize: 16, color: 'var(--text-muted)' }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" onClick={() => onDelete(message.id)}>
                    <DeleteOutlineRoundedIcon sx={{ fontSize: 16, color: 'var(--coral)' }} />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Box>
        )}

        <Box
          sx={{
            maxWidth: '68vw',
            width: 'fit-content',
            minWidth: 90,
          }}
        >
          <Box
            sx={{
              px: 1.75,
              py: 1,
              borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              bgcolor: isOwn ? 'var(--accent)' : 'var(--paper-card)',
              color: isOwn ? '#fff' : 'var(--text-dark)',
              boxShadow: 'var(--shadow-card)',
              fontStyle: isDeleted ? 'italic' : 'normal',
            }}
          >
            {message.replyTo && !isDeleted && (
              <Box
                sx={{
                  borderLeft: `3px solid ${isOwn ? 'rgba(255,255,255,0.6)' : 'var(--accent)'}`,
                  pl: 1,
                  mb: 0.75,
                  opacity: 0.8,
                }}
              >
                <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>
                  {replySenderName || 'Message'}
                </Typography>
                <Typography sx={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {message.replyTo.text}
                </Typography>
              </Box>
            )}

            {isDeleted ? (
              <Typography sx={{ fontSize: 14, opacity: 0.7 }}>This message was deleted</Typography>
            ) : (
              <>
                <AttachmentPreview attachment={message.attachment} apiOrigin={apiOrigin} />

                {editing ? (
                  <Box
                    component="input"
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmitEdit();
                      if (e.key === 'Escape') setEditing(false);
                    }}
                    onBlur={handleSubmitEdit}
                    sx={{
                      font: 'inherit',
                      fontSize: 14.5,
                      width: '100%',
                      bgcolor: 'rgba(255,255,255,0.15)',
                      border: 'none',
                      borderRadius: '6px',
                      px: 0.5,
                      color: 'inherit',
                      outline: 'none',
                    }}
                  />
                ) : (
                  message.text && (
                    <Typography sx={{ fontSize: 14.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {message.text}
                    </Typography>
                  )
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                  {message.editedAt && (
                    <Typography sx={{ fontSize: 10, opacity: 0.65, fontStyle: 'italic' }}>edited</Typography>
                  )}
                  <Typography className="mono" sx={{ fontSize: 10.5, opacity: 0.75 }}>
                    {formatMessageTime(message.createdAt)}
                  </Typography>
                  {isOwn && (STATUS_ICON[message.status] || STATUS_ICON.sent)}
                </Box>
              </>
            )}
          </Box>

          {/* Reactions row */}
          {Object.keys(reactionGroups).length > 0 && (
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                mt: 0.5,
                flexWrap: 'wrap',
                justifyContent: isOwn ? 'flex-end' : 'flex-start',
              }}
            >
              {Object.entries(reactionGroups).map(([emoji, userIds]) => {
                const own = userIds.includes(currentUserId);
                return (
                  <Box
                    key={emoji}
                    className="reaction-pop"
                    onClick={() => onToggleReaction(message.id, emoji)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.4,
                      fontSize: 12,
                      px: 0.75,
                      py: 0.2,
                      borderRadius: '999px',
                      cursor: 'pointer',
                      bgcolor: own ? 'var(--accent-soft)' : 'var(--paper-dim)',
                      border: own ? '1px solid var(--accent)' : '1px solid transparent',
                    }}
                  >
                    <span>{emoji}</span>
                    <span>{userIds.length}</span>
                  </Box>
                );
              })}
            </Box>
          )}

          {message.status === 'failed' && isOwn && (
            <Box
              onClick={() => onRetry(message)}
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 0.5,
                mt: 0.25,
                cursor: 'pointer',
              }}
            >
              <Typography sx={{ fontSize: 11, color: 'var(--coral)', fontWeight: 600 }}>
                Failed to send · tap to retry
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <EmojiPickerPopover
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        onSelect={(emoji) => {
          onToggleReaction(message.id, emoji);
          setEmojiAnchor(null);
        }}
      />
    </Box>
  );
}
