const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

/** '1010000' -> ['MON','WED']. Unknown input gives [] (never "daily"). */
export function runDays(bits) {
  if (!/^[01]{7}$/.test(bits || '')) return [];
  return DAYS.filter((_, i) => bits[i] === '1');
}

const num = (v) => (v === undefined || v === null || v === '' || Number.isNaN(parseFloat(v)) ? null : parseFloat(v));

export function toSchedule({ trainInfo = {}, route = [] }) {
  return {
    trainNumber: trainInfo.train_no,
    trainName: trainInfo.train_name,
    travelTime: trainInfo.travel_time || null,
    runDays: runDays(trainInfo.running_days),
    stations: route.map((s) => ({
      code: s.stnCode,
      name: s.stnName,
      arrival: s.arrival || null,
      departure: s.departure || null,
      halt: s.halt || null,
      distance: num(s.distance),
      day: num(s.day),
      platform: s.platform || null,
    })),
  };
}

export function toLive(d) {
  return {
    trainNumber: d.trainNo,
    trainName: d.trainName,
    note: d.statusNote || null,
    lastUpdate: d.lastUpdate || null,
    currentCode: d.currentStationCode || null,
    percent: num(d.progress?.percent),
    stops: (d.timeline || [])
      .filter((p) => p.type === 'stoppage')
      .map((p) => ({
        code: p.stationCode,
        name: p.stationName,
        state: p.status,
        platform: p.platform || null,
        arrival: p.arrival || {},
        departure: p.departure || {},
      })),
  };
}

export function toTrain(t) {
  return {
    trainNumber: t.train_no,
    trainName: t.train_name,
    from: t.from_stn_code,
    to: t.to_stn_code,
    departure: t.from_time,
    arrival: t.to_time,
    duration: t.travel_time || null,
    runDays: runDays(t.running_days),
  };
}

export function toPnr(d) {
  const j = d.journey || {};
  return {
    trainNumber: d.train?.number || null,
    trainName: d.train?.name || null,
    date: j.dateOfJourney || null,
    travelClass: j.class || null,
    quota: j.quota || null,
    from: j.source || null,
    to: j.destination || null,
    boarding: j.boardingPoint || null,
    chart: d.chart?.status || null,
    passengers: (d.passengers || []).map((p) => ({
      booking: p.booking?.details || p.booking?.status || null,
      current: p.current?.details || p.current?.status || null,
    })),
  };
}
