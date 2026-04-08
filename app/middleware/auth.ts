export default defineNuxtRouteMiddleware(async (to) => {
  const { $supabase } = useNuxtApp()
  
  const { data: { user } } = await $supabase.auth.getUser()

  // If user is not logged in and trying to access a protected page
  if (!user && to.path !== '/login') {
    return navigateTo('/login')
  }

  // If user is logged in and trying to access the login page
  if (user && to.path === '/login') {
    return navigateTo('/room')
  }
})
