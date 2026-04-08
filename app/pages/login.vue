<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent, AuthFormField } from '@nuxt/ui'

const { $supabase } = useNuxtApp()
const toast = useToast()
const loading = ref(false)
const isSignUp = ref(false)

const fields: AuthFormField[] = [{
  name: 'email',
  type: 'email',
  label: 'Email',
  placeholder: 'Enter your email',
  required: true
}, {
  name: 'password',
  label: 'Password',
  type: 'password',
  placeholder: 'Enter your password',
  required: true
}]

const providers = [{
  label: 'Google',
  icon: 'i-simple-icons-google',
  onClick: () => handleProviderLogin('google')
}, {
  label: 'GitHub',
  icon: 'i-simple-icons-github',
  onClick: () => handleProviderLogin('github')
}]

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Must be at least 8 characters')
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  loading.value = true
  try {
    if (isSignUp.value) {
      const { error } = await $supabase.auth.signUp({
        email: payload.data.email,
        password: payload.data.password
      })
      if (error) throw error
      toast.add({ 
        title: 'Registration Successful', 
        description: 'Please check your email to confirm your account.',
        color: 'success'
      })
    } else {
      const { error } = await $supabase.auth.signInWithPassword({
        email: payload.data.email,
        password: payload.data.password
      })
      if (error) throw error
      toast.add({ title: 'Success', description: 'Welcome back!', color: 'success' })
      navigateTo('/room')
    }
  } catch (error: any) {
    toast.add({ 
      title: 'Authentication Error', 
      description: error.message, 
      color: 'error' 
    })
  } finally {
    loading.value = false
  }
}

async function handleProviderLogin(provider: 'google' | 'github') {
  try {
    const { error } = await $supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin + '/room'
      }
    })
    if (error) throw error
  } catch (error: any) {
    toast.add({ 
      title: 'OAuth Error', 
      description: error.message, 
      color: 'error' 
    })
  }
}

const toggleMode = () => {
  isSignUp.value = !isSignUp.value
}
</script>

<template>
  <div class="relative min-h-[calc(100vh-var(--header-height,0px))] flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-950 overflow-hidden">
    <!-- Background Decoration -->
    <div class="absolute inset-0 z-0 pointer-events-none">
      <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[120px]" />
      <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
    </div>

    <UPageCard class="w-full max-w-md relative z-10 shadow-xl border border-gray-200 dark:border-gray-800 backdrop-blur-sm bg-white/80 dark:bg-gray-900/80">
      <UAuthForm
        :schema="schema"
        :title="isSignUp ? 'Create an account' : 'Welcome back'"
        :description="isSignUp ? 'Join our community and start chatting.' : 'Enter your credentials to access your account.'"
        icon="i-lucide-lock"
        :fields="fields"
        :providers="providers"
        :loading="loading"
        :submit-label="isSignUp ? 'Sign up' : 'Login'"
        @submit="onSubmit"
      >
        <template #footer>
          <div class="text-sm text-center text-gray-500 dark:text-gray-400">
            {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
            <UButton 
              variant="link" 
              color="primary" 
              class="p-0 font-semibold"
              @click="toggleMode"
            >
              {{ isSignUp ? 'Login here' : 'Sign up now' }}
            </UButton>
          </div>
        </template>
      </UAuthForm>
    </UPageCard>
  </div>
</template>

