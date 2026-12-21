import { Routes, Route } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { CharactersPage } from './pages/CharactersPage';
import { CharacterDetails } from './pages/CharacterDetails';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<CharactersPage />}>
          <Route path="character/:id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
