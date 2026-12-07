export const SAMPLE = {
  driver: {
    id: 1042,
    name: 'Ravi Kumar',
    rating: 4.87,
    online: true,
    vehicle: { type: 'Sedan', plate: 'MH12 AB 4521' },
  },
  trips: [
    { id: 'T-901', fare: 245.5, status: 'completed', distanceKm: 8.2 },
    { id: 'T-902', fare: 118, status: 'cancelled', distanceKm: 3.1 },
    { id: 'T-903', fare: 399.75, status: 'completed', distanceKm: 14.6 },
  ],
  promo: null,
}
