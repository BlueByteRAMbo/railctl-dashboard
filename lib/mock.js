// Local development only: sample answers shaped like RailKit's documented
// responses, so pages can be worked on without spending API requests.
// Enabled with RAILKIT_MOCK=1 and never in production (see lib/rail.js).

const stops = [
  ['NDLS', 'NEW DELHI', 0, null, '16:55', '16'], ['CNB', 'KANPUR CENTRAL', 440, '21:25', '21:30', '1'],
  ['PRYJ', 'PRAYAGRAJ JN', 634, '23:50', '23:52', '6'], ['DDU', 'PT DD UPADHYAYA JN', 787, '02:05', '02:15', '3'],
  ['DHN', 'DHANBAD JN', 1145, '06:55', '07:00', '2'], ['ASN', 'ASANSOL JN', 1203, '07:43', '07:45', '5'],
  ['HWH', 'HOWRAH JN', 1451, '10:05', null, '9'],
];
const between = {
  CNB: ['GZB', 'ALJN', 'TDL', 'ETW', 'PHD'], PRYJ: ['FTP', 'KHGA', 'SRO'], DDU: ['MZP', 'CAR'],
  DHN: ['SSM', 'GAYA', 'KQR', 'GMO'], ASN: ['KLT', 'BRR'], HWH: ['DGR', 'BWN', 'BDC'],
};

function track() {
  const timeline = [];
  stops.forEach(([code, name, km, arr, dep, pf], i) => {
    (between[code] || []).forEach((c, j, a) => timeline.push({
      type: 'intermediate', stationCode: c, stationName: `${c} STATION`,
      distanceKm: String(Math.round(stops[i - 1][2] + ((km - stops[i - 1][2]) * (j + 1)) / (a.length + 1))),
      arrival: { scheduled: '—' }, departure: { scheduled: '—' },
    }));
    const delay = i === 0 ? '00:02' : `00:${String(10 + i * 3).padStart(2, '0')}`;
    timeline.push({
      type: 'stoppage', stationCode: code, stationName: name, platform: pf, distanceKm: String(km),
      arrival: { scheduled: arr || 'SRC', actual: arr ? arr : 'SRC', delay: arr ? delay : '' },
      departure: { scheduled: dep || 'DSTN', actual: dep || 'DSTN', delay: dep ? delay : '' },
    });
  });
  const cur = timeline.findIndex((p) => p.stationCode === 'KQR');
  timeline.forEach((p, i) => { p.status = i < cur ? 'passed' : i === cur ? 'current' : 'upcoming'; });
  return {
    trainNo: '12301', trainName: 'HOWRAH RAJDHANI (SAMPLE)', date: '11-Dec-2026',
    statusNote: 'Departed from KODARMA (KQR)', lastUpdate: '12-Dec-2026 05:41',
    totalStations: timeline.length, totalStoppageStations: stops.length, currentStationCode: 'KQR',
    totalDistanceKm: 1451, averageSpeedKmph: 88.4,
    progress: { journeyStatus: 'running', percent: 71.2, currentDistanceKm: 1033, distanceRemainingKm: 418 },
    timeline,
    coachPosition: ['ENG', 'SLR', 'H1', 'A1', 'A2', 'A3', 'PC', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'EOG']
      .map((n, i) => ({ type: n, number: n, position: String(i) })),
  };
}

export function mockAnswer(key) {
  const kind = key.split(':')[0];
  if (kind === 'live') return track();
  if (kind === 'info') return {
    trainInfo: { train_no: '12301', train_name: 'HOWRAH RAJDHANI (SAMPLE)', from_stn_code: 'NDLS', from_stn_name: 'NEW DELHI', to_stn_code: 'HWH', to_stn_name: 'HOWRAH JN', from_time: '16:55', to_time: '10:05', travel_time: '17:10 hrs', running_days: '1111111', type: 'RAJDHANI' },
    route: stops.map(([c, n, km, a, d], i) => ({ stnCode: c, stnName: n, arrival: a || '--', departure: d || '--', halt: a && d ? '5 min' : '--', distance: String(km), day: i < 3 ? '1' : '2' })),
  };
  if (kind === 'between') return [
    { train_no: '12301', train_name: 'HOWRAH RAJDHANI', from_stn_code: 'NDLS', from_stn_name: 'NEW DELHI', to_stn_code: 'HWH', to_stn_name: 'HOWRAH JN', from_time: '16:55', to_time: '10:05', travel_time: '17:10 hrs', running_days: '1111111', distance: '1451', halts: 6 },
    { train_no: '12313', train_name: 'SEALDAH RAJDHANI', from_stn_code: 'NDLS', from_stn_name: 'NEW DELHI', to_stn_code: 'SDAH', to_stn_name: 'SEALDAH', from_time: '16:50', to_time: '10:35', travel_time: '17:45 hrs', running_days: '1111111', distance: '1453', halts: 8 },
    { train_no: '12382', train_name: 'POORVA EXPRESS', from_stn_code: 'NDLS', from_stn_name: 'NEW DELHI', to_stn_code: 'HWH', to_stn_name: 'HOWRAH JN', from_time: '17:40', to_time: '16:50', travel_time: '23:10 hrs', running_days: '0001001', distance: '1531', halts: 22 },
    { train_no: '12274', train_name: 'HWH DURONTO', from_stn_code: 'NDLS', from_stn_name: 'NEW DELHI', to_stn_code: 'HWH', to_stn_name: 'HOWRAH JN', from_time: '12:40', to_time: '05:15', travel_time: '16:35 hrs', running_days: '0100100', distance: '1451', halts: 3 },
  ];
  if (kind === 'board') return {
    summary: '3 Trains departing from/arriving at NDLS - NEW DELHI. in next 2 Hrs. (sample)', totalTrains: 3,
    trains: [
      { trainNo: '12987', trainName: 'SAMPURN K RAJDHANI', source: 'JP', sourceName: 'JAIPUR JN', dest: 'NDLS', destName: 'NEW DELHI', trainType: 'Rajdhani', classes: '1A, 2A, 3A', platform: '9', cancelled: false, arrival: { actual: '10:18', scheduled: '10:20', delay: 0 }, departure: { actual: '10:25', scheduled: '10:25', delay: 0 } },
      { trainNo: '12309', trainName: 'RAJDHANI EXPRESS', source: 'HWH', sourceName: 'HOWRAH JN', dest: 'NDLS', destName: 'NEW DELHI', trainType: 'Rajdhani', classes: '1A, 2A, 3A', platform: '3', cancelled: false, arrival: { actual: '11:05', scheduled: '11:00', delay: 5 }, departure: { actual: '11:12', scheduled: '11:10', delay: 2 } },
      { trainNo: '12002', trainName: 'BHOPAL SHATABDI', source: 'NDLS', sourceName: 'NEW DELHI', dest: 'RKMP', destName: 'RANI KAMLAPATI', trainType: 'Shatabdi', classes: 'CC, EC', platform: '1', cancelled: true, arrival: {}, departure: { scheduled: '06:00' } },
    ],
  };
  if (kind === 'fare') return {
    train: { trainNo: '12301', trainName: 'HOWRAH RAJDHANI', fromStnCode: 'NDLS', fromStationName: 'NEW DELHI', toStnCode: 'HWH', toStationName: 'HOWRAH JN' },
    fare: { baseFare: 2410, reservationCharge: 40, superfastCharge: 45, totalFare: 3135 },
    availability: [
      { date: '20-12-2026', availabilityText: 'AVAILABLE-0042', prediction: '' },
      { date: '21-12-2026', availabilityText: 'RAC 12', prediction: '' },
      { date: '22-12-2026', availabilityText: 'GNWL23/WL15', prediction: '64% chance' },
      { date: '23-12-2026', availabilityText: 'REGRET/WL', prediction: '' },
    ],
  };
  if (kind === 'pnr') return {
    train: { number: '12987', name: 'SAMPURN K RAJDHANI' },
    journey: { dateOfJourney: '22 Aug 2026, 04:35:00 pm', class: '2A', quota: 'GN', source: { code: 'JP', name: 'JAIPUR JN' }, destination: { code: 'NDLS', name: 'NEW DELHI' }, boardingPoint: { code: 'JP', name: 'JAIPUR JN' }, distance: 471 },
    chart: { status: 'Chart Not Prepared' }, booking: { fare: 2510 },
    passengers: [
      { booking: { status: 'CNF', coach: 'A1', berthNo: 45, berthCode: 'LB', details: 'CNF/A1/45/LB' }, current: { status: 'CNF', coach: 'A1', berthNo: 45, berthCode: 'LB' } },
      { booking: { status: 'RAC', berthNo: 3, details: 'RAC/3' }, current: { status: 'RAC', coach: 'A1', berthNo: 53, berthCode: 'SL' } },
      { booking: { status: 'GNWL', berthNo: 9, details: 'GNWL/9' }, current: { status: 'CNF', coach: 'A2', berthNo: 12, berthCode: 'SU' } },
    ],
  };
  return null;
}
