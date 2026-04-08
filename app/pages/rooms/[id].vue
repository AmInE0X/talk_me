<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})
interface DBMessage {
  id: string;
  content: string;
  room_id: string;
  user_id: string;
  created_at: string;
}

interface DisplayMessage {
  id: string;
  role: string;
  user?: {
    name: string;
    avatar?: string;
  };
  parts: {
    type: string;
    text: string;
  }[];
}

const { $supabase } = useNuxtApp();
const route = useRoute();

const roomId = route.params.id as string;

const value = ref("");
const messages = ref<DisplayMessage[]>([]);
const currentUserEmail = ref<string | undefined>();
const isLoading = ref(true);
const isSending = ref(false);
let channel: any = null;


const mapMessage = (msg: any, currentUserId?: string, userEmail?: string): DisplayMessage => ({
  id: msg.id,
  role: msg.user_id === currentUserId ? 'user' : 'assistant',
  user: {
    name: msg.user_id === currentUserId 
      ? (userEmail || 'You') 
      : (msg.user_id ? `User (${msg.user_id.split('-')[0]})` : 'Unknown User'),
  },
  parts: [
    {
      type: 'text',
      text: msg.content
    }
  ]
});

onMounted(async () => {
  const { data: { user }, error: userError } = await $supabase.auth.getUser();
  if (userError) console.error("User fetch error:", userError);
  
  const currentUserId = user?.id;
  currentUserEmail.value = user?.email;
  
  console.log("Current Room ID:", roomId);
  console.log("Current User ID:", currentUserId);

  isLoading.value = true;

  // Auto-join room to satisfy RLS constraints
  if (currentUserId) {
    const { error: joinError } = await $supabase
      .from('room_members')
      .insert({ room_id: roomId, user_id: currentUserId });
      
    // Ignore duplicate key errors (code 23505), as it just means they are already a member
    if (joinError && joinError.code !== '23505') {
       console.error("Failed to automatically join room:", joinError);
    }
  }

  // Load history
  const { data, error: dbError } = await $supabase
    .from("messages")
    .select("*")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });

  if (dbError) console.error("Database fetch error:", dbError);
  console.log("Fetched messages raw data:", data);

  if (data) {
    messages.value = data.map(msg => mapMessage(msg, currentUserId, currentUserEmail.value));
    console.log("Mapped messages:", messages.value);
    nextTick(scrollToBottom);
  }
  
  isLoading.value = false;

  // 🔥 Realtime subscription
  // Remove existing channel if any
  const existingChannel = $supabase.getChannels().find(c => c.topic === `realtime:room-${roomId}`);
  if (existingChannel) {
    $supabase.removeChannel(existingChannel);
  }

  channel = $supabase.channel(`room-${roomId}`);
  channel.on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `room_id=eq.${roomId}`,
    },
    (payload: any) => {
      messages.value.push(mapMessage(payload.new, currentUserId, currentUserEmail.value));
      nextTick(scrollToBottom);
    }
  ).subscribe((status: string) => {
    console.log("Realtime subscription status:", status);
  });
});

onUnmounted(() => {
  if (channel) {
    $supabase.removeChannel(channel);
  }
});

const scrollContainer = ref<HTMLElement | null>(null);
const scrollToBottom = () => {
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight;
  }
};

const sendMessage = async () => {
  if (!value.value.trim() || isSending.value) return;
  
  isSending.value = true;
  const { data: { user } } = await $supabase.auth.getUser();

  const { error } = await $supabase.from("messages").insert({
    content: value.value,
    room_id: roomId,
    user_id: user?.id
  });

  if (error) {
    console.error("Error sending message:", error);
  }

  isSending.value = false;
  value.value = "";
};
</script>

<template>
  <div class="flex-1 flex flex-col min-h-0 pt-4">
    <!-- Message Area - Scrollable -->
    <div ref="scrollContainer" class="flex-1 overflow-y-auto">
      <UContainer>
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 text-primary">
          <UIcon name="i-lucide-loader-2" class="w-10 h-10 animate-spin mb-4" />
          <p class="font-medium animate-pulse">Loading messages...</p>
        </div>
        <messgelist v-else :messages="messages" />
      </UContainer>
    </div>

    <!-- Input Area - Sticky at Bottom -->
    <div class="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 sticky bottom-0">
      <UContainer>
        <UInput
          v-model="value"
          placeholder="Type a message..."
          size="xl"
          class="w-full"
          :disabled="isLoading || isSending"
          @keydown.enter="sendMessage"
        >
          <template #trailing>
            <div class="flex items-center">
              <UIcon v-if="isSending" name="i-lucide-loader-2" class="w-5 h-5 mr-3 text-primary animate-spin" />
              <UButton
                v-else
                color="primary"
                variant="ghost"
                icon="i-lucide-send"
                :disabled="!value.trim() || isSending"
                class="mr-1"
                @click="sendMessage"
              />
            </div>
          </template>
        </UInput>
      </UContainer>
    </div>
  </div>
</template>
