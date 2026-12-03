import { useState, version } from 'react';
import { useTheme } from './AppProviders.jsx';

// An existing web screen. It is NOT rewritten for mobile.
export function Cart({ cartId, onCheckout }) {
  const theme = useTheme();
  const [count, setCount] = useState(1);
  return (
    <div className="cart">
      <h1>Cart {cartId}</h1>
      <p data-testid="react-version">React {version}</p>
      <p data-testid="count">Items: {count}</p>
      <button style={{ background: theme.accent }} onClick={() => setCount((c) => c + 1)}>Add item</button>{' '}
      <button style={{ background: '#1a7f37' }} onClick={() => onCheckout?.({ cartId, count })}>Checkout</button>
    </div>
  );
}
