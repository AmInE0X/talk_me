<template>
  <div>
    <UContainer>
      

<div class="absolute top-3/4 left-1/2 -translate-x-1/2 w-[300px]">
  <USelect v-model="value" :items="items" size="lg" class="w-full mb-2" color="primary" variant="soft" />
  <div class="flex justify-center">
    <UButton label="Join" color="primary" variant="solid" size="xl" class="w-1/2" @click="goToRoom" />
  </div>
</div>

    </UContainer>

   
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const items = ref<any[]>([])

const { $supabase } = useNuxtApp();
const getRooms = async () => {

let { data: rooms, error } = await $supabase
  .from('rooms')
  .select('*').order("created_at", { ascending: false })
          
  if (rooms) {
    items.value = rooms.map((room) => {
      return {
        label: room.name,
        value: room.id
      
    }

  })
  }
}

onMounted(()=>getRooms()
)

const goToRoom = () => {
  navigateTo(`/rooms/${value.value}`)
}

const value = ref('')
</script>