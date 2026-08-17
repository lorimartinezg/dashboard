import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          background: '#121212',
          surface: '#1E1E2E',
          primary: '#7C4DFF',
          secondary: '#03DAC6',
          error: '#CF6679',
          info: '#82B1FF',
          success: '#00E676',
          warning: '#FFC107',
        },
      },
    },
  },
})
