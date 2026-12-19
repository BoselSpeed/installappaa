import { Routes, Route } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import { HomePage } from './pages/HomePage'
import { SectionsPage } from './pages/SectionsPage'
import { LessonDetailPage } from './pages/LessonDetailPage'
import { BooksPage } from './pages/BooksPage'
import { BookDetailPage } from './pages/BookDetailPage'
import { VolumeReaderPage } from './pages/VolumeReaderPage'
import { SearchPage } from './pages/SearchPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { InboxPage } from './pages/InboxPage'
import { SettingsPage } from './pages/SettingsPage'
import { QuizPage } from './pages/QuizPage'
import { AchievementsPage } from './pages/AchievementsPage'
import { StatisticsPage } from './pages/StatisticsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AppProviders } from './components/AppProviders'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ScrollManager } from './components/ScrollManager'
import { PhoneStage, usePhoneStage } from './components/PhoneStage'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/sections" element={<SectionsPage />} />
        <Route path="/sections/:sectionId" element={<SectionsPage />} />
        <Route path="/section/:sectionId/lesson/:lessonId" element={<LessonDetailPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/:bookId" element={<BookDetailPage />} />
        <Route path="/books/:bookId/volume/:volumeId" element={<VolumeReaderPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/quiz/:lessonId" element={<QuizPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function App() {
  const [framed, exitStage] = usePhoneStage()

  return (
    <ErrorBoundary>
      <AppProviders>
        <ScrollManager />
        {framed ? <PhoneStage onExit={exitStage} /> : <AppRoutes />}
      </AppProviders>
    </ErrorBoundary>
  )
}

export default App
