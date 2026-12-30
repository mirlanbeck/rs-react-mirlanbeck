/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { Routes, Route } from 'react-router';
import { ProductList } from './features/products/ProductList';
import { ProductPage } from './features/products/ProductPage';
import { Layout } from './app/Layout';
import { ThemeProvider } from './features/theme/ThemeProvider';

export function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="*" element={<p>Page not found</p>} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
