<template>
  <div class="px-4 py-6">
    <UChatMessages>
      <UChatMessage
        v-for="message in messages"
        :key="message.id"
        :user="message.user"
        :role="message.role"
        :parts="message.parts"
        :side="message.role === 'user' ? 'left' : 'right'"
        :variant="message.role === 'user' ? 'soft' : 'solid'"
        :icon="message.role === 'user' ? 'i-lucide-user' : 'i-lucide-users'"
      />
    </UChatMessages>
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