<template>
  <div class="px-4 py-6">
    <UChatMessages v-if="messages.length > 0">
      <UChatMessage
        v-for="message in messages"
        :key="message.id"
        :user="message.user"
        :role="message.role"
        :parts="message.parts"
        :side="message.role === 'user' ? 'right' : 'left'"
        :variant="message.role === 'user' ? 'solid' : 'soft'"
        :icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-users'"
      />
    </UChatMessages>
    <div v-else class="flex flex-col items-center justify-center py-20 text-gray-500 italic">
      <UIcon name="i-lucide-message-circle-off" class="w-12 h-12 mb-2 opacity-20" />
      <p>No messages yet in this room...</p>
    </div>
  </div>
</template>

<script lang="ts" setup>

import { v4 as uuid, type UUIDTypes } from 'uuid';
interface message {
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
defineProps<{
  messages: message[]

}>()

</script>

<style></style>