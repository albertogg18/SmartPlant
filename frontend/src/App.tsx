import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'

import { History } from './pages/History/History'
import { Layout } from './components/Layout/Layout'
import { Charts } from './pages/Charts/Charts'
import { Watering } from './pages/Watering/Watering'

const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#f4f7f4',
    },
    primary: {
      main: '#10b981',
    },
    secondary: {
      main: '#0ea5e9',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '1rem', 
        },
      },
    },
  },
})

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline /> 
      <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/history" replace />} />
            <Route path="/history" element={<History />} />
            <Route path="/charts" element={<Charts />} />
            <Route path="/watering" element={<Watering />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App