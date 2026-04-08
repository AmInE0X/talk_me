import { createClient } from '@supabase/supabase-js'

export default defineNuxtPlugin((nuxtApp) => {
    const config = useRuntimeConfig()
    const supabase = createClient(config.public.supabaseUrl, config.public.supabaseKey)

    // Sync auth state to cookie for middleware/SSR support
    supabase.auth.onAuthStateChange((event, session) => {
        const sessionCookie = useCookie('sb-session', {
            maxAge: 60 * 60 * 24 * 7, // 7 days
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        })
        
        if (session) {
            sessionCookie.value = JSON.stringify(session)
        } else {
            sessionCookie.value = null
        }
    })

    return { 
        provide: {
            supabase: supabase
        }
    }
})
