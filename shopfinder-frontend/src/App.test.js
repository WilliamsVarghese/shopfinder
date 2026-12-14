import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock(
  'react-router-dom',
  () => {
    const React = require('react');
    return {
      BrowserRouter: ({ children }) => <div>{children}</div>,
      Routes: ({ children }) => {
        const arr = React.Children.toArray(children);
        const home = arr.find((c) => c.props && c.props.path === '/') || arr[0];
        return home ? home.props.element : null;
      },
      Route: () => null,
      Link: ({ to, children, ...rest }) => (
        <a href={to} {...rest}>
          {children}
        </a>
      ),
      useNavigate: () => jest.fn(),
      useLocation: () => ({ pathname: '/' }),
      useParams: () => ({}),
      useSearchParams: () => [new URLSearchParams(), jest.fn()],
    };
  },
  { virtual: true }
);

test('renders ShopFinder home page', () => {
  render(<App />);
  const heading = screen.getByText(/compare local supermarket prices/i);
  expect(heading).toBeInTheDocument();
});
