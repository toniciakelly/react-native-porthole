import { createRoot } from 'react-dom/client';
import { AppProviders } from './AppProviders.jsx';
import { Cart } from './Cart.jsx';

// The normal web app: site header + the screen.
createRoot(document.getElementById('root')).render(
  <AppProviders>
    <header className="site-header">Shop website header</header>
    <Cart cartId="web-1" />
  </AppProviders>,
);
