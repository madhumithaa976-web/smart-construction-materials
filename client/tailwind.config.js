export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#ea580c', // The bright orange from the image
          yellow: '#f59e0b', // The yellow "BuildMart" text
          dark: '#1c1917',   // The deep charcoal background
          card: '#292524',   // Dark card background
        },
      },
    },
  },
  plugins: [],
};