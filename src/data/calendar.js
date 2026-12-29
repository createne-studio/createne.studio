// Dates for 2027. Singapore: Ministry of Manpower, 18 June 2026. Malaysia: Prime Minister's Department list, August 2026.
// Raya follows the moon, so it can still move by a day.
export const dates = [
  { id: 'cny', name: 'chinese new year', on: '2027-02-06', path: 'cny' },
  { id: 'raya', name: 'hari raya', on: '2027-03-10', path: 'raya', moon: true },
  { id: 'deepavali', name: 'deepavali', on: '2027-10-28', path: 'deepavali' },
  { id: 'tuesday', name: 'tuesday', on: null, path: 'tuesday' },
];

// Every national public holiday, for the calendar guide. moon: the date can still move.
export const holidays = [
  { on: '2027-01-01', name: "New Year's Day", my: 'most states', sg: true },
  { on: '2027-02-06', name: 'Chinese New Year', my: true, sg: true, big: true },
  { on: '2027-02-07', name: 'Chinese New Year, day 2', my: true, sg: 'holiday on Mon 8 Feb' },
  { on: '2027-03-10', name: 'Hari Raya Aidilfitri', my: true, sg: true, moon: true, big: true },
  { on: '2027-03-11', name: 'Hari Raya Aidilfitri, day 2', my: true, moon: true },
  { on: '2027-03-26', name: 'Good Friday', sg: true, my: 'Sabah and Sarawak' },
  { on: '2027-05-01', name: 'Labour Day', my: true, sg: true },
  { on: '2027-05-17', name: 'Hari Raya Haji', my: true, sg: true, moon: true, big: true },
  { on: '2027-05-20', name: 'Vesak Day', my: true, sg: true },
  { on: '2027-06-06', name: 'Awal Muharram', my: true },
  { on: '2027-06-07', name: "Agong's Birthday", my: true },
  { on: '2027-08-09', name: 'National Day, Singapore', sg: true, big: true },
  { on: '2027-08-15', name: "Prophet Muhammad's Birthday", my: true },
  { on: '2027-08-31', name: 'Merdeka', my: true, big: true },
  { on: '2027-09-16', name: 'Malaysia Day', my: true, big: true },
  { on: '2027-10-28', name: 'Deepavali', my: 'all but Sarawak', sg: true, moon: true, big: true },
  { on: '2027-12-25', name: 'Christmas', my: true, sg: true, big: true },
];
