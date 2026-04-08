export default defineNuxtRouteMiddleware(async (to) => {
  const { $supabase } = useNuxtApp()
  const sessionCookie = useCookie('sb-session')
  
  // Check both the cookie and the client state for robustness
  const { data: { user } } = await $supabase.auth.getUser()
  const hasSession = !!sessionCookie.value

  // If user is not logged in and trying to access a protected page
  if (!user && !hasSession && to.path !== '/login') {
    return navigateTo('/login')
  }

  // If user is logged in (or has a session cookie) and trying to access the login page
  if ((user || hasSession) && to.path === '/login') {
    return navigateTo('/room')
  }
})
