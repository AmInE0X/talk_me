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
  const { data: { user } } = await $supabase.auth.getUser();
  const currentUserId = user?.id;
  currentUserEmail.value = user?.email;

  // Load history
  const { data } = await $supabase
    .from("messages")
    .select("*")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });

  if (data) {
    messages.value = data.map(msg => mapMessage(msg, currentUserId, currentUserEmail.value));
    nextTick(scrollToBottom);
  }

  // 🔥 Realtime subscription
  $supabase
    .channel("room-" + roomId)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        messages.value.push(mapMessage(payload.new, currentUserId, currentUserEmail.value));
        nextTick(scrollToBottom);
      }
    )
    .subscribe();
});

const scrollContainer = ref<HTMLElement | null>(null);
const scrollToBottom = () => {
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight;
  }
};

const sendMessage = async () => {
  if (!value.value.trim()) return;

  const { data: { user } } = await $supabase.auth.getUser();

  await $supabase.from("messages").insert({
    content: value.value,
    room_id: roomId,
    user_id: user?.id
  });

  value.value = "";
};
</script>

<template>
  <div class="h-[calc(100vh-var(--header-height,0px))] flex flex-col bg-gray-50 dark:bg-gray-950">
    <!-- Header -->
    <header class="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex items-center gap-4">
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        @click="navigateTo('/room')"
      />
      <div class="flex-1">
        <h1 class="font-semibold text-gray-900 dark:text-white">Room: {{ roomId }}</h1>
      </div>
    </header>

    <!-- Message Area - Scrollable -->
    <div ref="scrollContainer" class="flex-1 overflow-y-auto">
      <UContainer>
        <messgelist :messages="messages" />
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
          @keydown.enter="sendMessage"
        >
          <template #trailing>
            <UButton
              color="primary"
              variant="ghost"
              icon="i-lucide-send"
              :disabled="!value.trim()"
              class="mr-1"
              @click="sendMessage"
            />
          </template>
        </UInput>
      </UContainer>
    </div>
  </div>
</template>
