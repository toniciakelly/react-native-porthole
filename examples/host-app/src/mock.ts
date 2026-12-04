// All data in myDay is mocked. Nothing here calls a real service.
export const weather = {
  city: 'Atlanta',
  temperature: 68,
  condition: 'Partly cloudy',
  high: 72,
  low: 55,
  hourly: [
    { time: '9 AM', temp: 61 },
    { time: '12 PM', temp: 68 },
    { time: '3 PM', temp: 72 },
    { time: '6 PM', temp: 66 },
  ],
};

export const latestEmail = {
  from: 'Jordan Lee',
  subject: 'Notes from this morning and next steps',
  receivedAt: '8:42 AM',
  unread: 3,
};

// Made-up companies and prices.
export const stocks = [
  { symbol: 'ACME', price: 142.3 },
  { symbol: 'GLOBX', price: 58.12 },
  { symbol: 'INIT', price: 310.75 },
  { symbol: 'UMBR', price: 23.4 },
];
