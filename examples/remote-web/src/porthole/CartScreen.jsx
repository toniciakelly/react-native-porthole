import { AppProviders } from '../AppProviders.jsx';
import { Cart } from '../Cart.jsx';

// The wrapper file. It gives the screen the providers it normally gets from
// the web app, and turns callbacks into events for the mobile app.
// `host` is supplied by the Porthole shell.
export default function CartScreen({ host, ...props }) {
  return (
    <AppProviders>
      <Cart {...props} onCheckout={(detail) => host.emit('checkout', detail)} />
    </AppProviders>
  );
}
