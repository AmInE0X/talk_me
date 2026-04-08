<script setup lang="ts">
const { $supabase } = useNuxtApp()
const sessionCookie = useCookie('sb-session')
const user = ref()

// Reactive check for session
const hasSession = computed(() => !!sessionCookie.value)

onMounted(async () => {
  const { data } = await $supabase.auth.getUser()
  user.value = data.user
})

async function logout() {
  await $supabase.auth.signOut()
  // supabase plugin will handle clearing the cookie via onAuthStateChange
  navigateTo('/login')
}
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
    <header 
      v-if="hasSession" 
      class="h-16 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50"
    >
      <UContainer class="h-full flex items-center justify-between">
        <div class="flex items-center gap-2 cursor-pointer" @click="navigateTo('/room')">
          <UIcon name="i-lucide-message-square" class="w-6 h-6 text-primary" />
          <span class="font-bold text-xl tracking-tight text-gray-900 dark:text-white">ChatApp</span>
        </div>
        
        <div class="flex items-center gap-4">
          <UButton
            icon="i-lucide-log-out"
            color="neutral"
            variant="ghost"
            label="Logout"
            @click="logout"
          />
        </div>
      </UContainer>
    </header>

    <main class="flex-1 flex flex-col overflow-hidden">
      <slot />
    </main>
  </div>
</template>

<style scoped>
:root {
  --header-height: 64px;
}
</style>
