import { supabase } from '../../config/supabase';

/**
 * Initializes a realtime chat subscription for a specific room.
 * @param {string} roomId - Usually the student ID (since chat is student <-> guru/industri)
 * @param {function} onMessageReceived - Callback when a new message arrives
 */
export const initChatChannel = (roomId, onMessageReceived) => {
  const channel = supabase.channel(\`chat_room_\${roomId}\`)
    .on('broadcast', { event: 'new_message' }, (payload) => {
      onMessageReceived(payload.payload);
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(\`Connected to chat room: \${roomId}\`);
      }
    });
    
  return channel;
};

/**
 * Sends a message to a specific room
 */
export const sendMessage = async (channel, senderData, text) => {
  if (!channel || !text.trim()) return false;
  
  const messagePayload = {
    sender_id: senderData.id,
    sender_name: senderData.name,
    sender_role: senderData.role,
    text: text,
    timestamp: new Date().toISOString()
  };

  // Broadcast to other users in the room
  await channel.send({
    type: 'broadcast',
    event: 'new_message',
    payload: messagePayload
  });
  
  // Ideally, also save to a 'messages' table in Supabase so chat history is persisted.
  // await supabase.from('messages').insert([{ room_id: channel.topic, ...messagePayload }]);

  return messagePayload;
};

/**
 * Cleanup channel when leaving
 */
export const leaveChatChannel = (channel) => {
  if (channel) {
    supabase.removeChannel(channel);
  }
};
