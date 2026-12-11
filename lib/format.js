// Turns RailKit responses into the shapes the pages use.
// Only values RailKit returns are passed on; anything missing becomes null.

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

/** '1010000' -> ['MON','WED']. Unknown input gives [] (never "daily"). */
export function runDays(bits) {
  if (!/^[01]{7}$/.test(bits || '')) return [];
  return DAYS.filter((_, i) => bits[i] === '1');
}

const num = (v) => (v === undefined || v === null || v === '' || Number.isNaN(parseFloat(v)) ? null : parseFloat(v));
const str = (v) => (v === undefined || v === null || v === '' || v === '--' || v === '-' ? null : String(v));

/** '00:45' or '1:05' -> minutes; numbers pass through; anything else -> null. */
export function delayMinutes(v) {
  if (typeof v === 'number') return v;
  const m = /^(-?)(\d{1,2}):(\d{2})$/.exec(String(v || '').trim());
  if (!m) return null;
  const mins = Number(m[2]) * 60 + Number(m[3]);
  return m[1] ? -mins : mins;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** '16:50 11-Dec' -> minutes since 1 Jan (year ignored), '16:50' -> minutes of the day. */
function stamp(v) {
  const m = /^(\d{1,2}):(\d{2})(?:\s+(\d{1,2})-([A-Za-z]{3}))?$/.exec(String(v || '').trim());
  if (!m) return null;
  const mon = m[4] ? MONTHS.indexOf(m[4].toUpperCase()) : -1;
  const day = m[3] && mon >= 0 ? Date.UTC(2001, mon, Number(m[3])) / 60000 : 0;
  return day + Number(m[1]) * 60 + Number(m[2]);
}

const time = (t = {}) => {
  let delay = delayMinutes(t.delay);
  // RailKit leaves the delay empty when on time or early: work it out from the times.
  if (delay === null) {
    const a = stamp(t.actual);
    const s = stamp(t.scheduled);
    if (a !== null && s !== null) {
      delay = a - s;
      if (delay > 262800) delay -= 525600; // across New Year
      if (delay < -262800) delay += 525600;
      if (Math.abs(delay) > 2880) delay = null; // not a sensible delay
    }
  }
  return { scheduled: str(t.scheduled), actual: str(t.actual), delay };
};

export function toSchedule({ trainInfo = {}, route = [] }) {
  return {
    trainNumber: trainInfo.train_no,
    trainName: trainInfo.train_name,
    type: str(trainInfo.type),
    from: { code: str(trainInfo.from_stn_code), name: str(trainInfo.from_stn_name), time: str(trainInfo.from_time) },
    to: { code: str(trainInfo.to_stn_code), name: str(trainInfo.to_stn_name), time: str(trainInfo.to_time) },
    travelTime: str(trainInfo.travel_time),
    runDays: runDays(trainInfo.running_days),
    stations: route.map((s) => ({
      code: s.stnCode,
      name: s.stnName,
      arrival: str(s.arrival),
      departure: str(s.departure),
      halt: str(s.halt),
      distance: num(s.distance),
      day: num(s.day),
      platform: str(s.platform),
    })),
  };
}

export function toLive(d) {
  const points = (d.timeline || []).map((p) => ({
    type: p.type === 'stoppage' ? 'stop' : 'pass',
    state: ['passed', 'current', 'upcoming'].includes(p.status) ? p.status : 'upcoming',
    code: p.stationCode,
    name: p.stationName,
    platform: str(p.platform),
    km: num(p.distanceKm),
    arrival: time(p.arrival),
    departure: time(p.departure),
  }));
  const coaches = (d.coachPosition || []).map((c) => ({
    number: str(c.number) || str(c.type),
    type: str(c.type),
    cls: str(c.coachClass),
    position: num(c.position),
  })).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  return {
    trainNumber: d.trainNo,
    trainName: d.trainName,
    date: str(d.date),
    note: str(d.statusNote),
    lastUpdate: str(d.lastUpdate),
    currentCode: str(d.currentStationCode),
    totalKm: num(d.totalDistanceKm),
    avgSpeed: num(d.averageSpeedKmph),
    stopsCount: num(d.totalStoppageStations),
    progress: {
      status: str(d.progress?.journeyStatus),
      percent: num(d.progress?.percent),
      km: num(d.progress?.currentDistanceKm),
      kmLeft: num(d.progress?.distanceRemainingKm),
    },
    points,
    coaches,
  };
}

export function toTrain(t) {
  return {
    trainNumber: t.train_no,
    trainName: t.train_name,
    from: t.from_stn_code,
    fromName: str(t.from_stn_name),
    to: t.to_stn_code,
    toName: str(t.to_stn_name),
    departure: str(t.from_time),
    arrival: str(t.to_time),
    duration: str(t.travel_time),
    distance: num(t.distance),
    halts: num(t.halts),
    runDays: runDays(t.running_days),
  };
}

const seat = (s = {}) => ({
  status: str(s.status),
  coach: str(s.coach),
  berth: num(s.berthNo),
  berthCode: str(s.berthCode),
  details: str(s.details),
});

export function toPnr(d) {
  const j = d.journey || {};
  const stn = (s) => (s && (s.code || s.name) ? { code: str(s.code), name: str(s.name) } : null);
  return {
    trainNumber: str(d.train?.number),
    trainName: str(d.train?.name),
    date: str(j.dateOfJourney),
    arrivalDate: str(j.arrivalDate),
    travelClass: str(j.class),
    quota: str(j.quota),
    distance: num(j.distance),
    from: stn(j.source),
    to: stn(j.destination),
    boarding: stn(j.boardingPoint),
    chart: str(d.chart?.status),
    fare: num(d.booking?.fare),
    passengers: (d.passengers || []).map((p, i) => ({
      label: `Passenger ${i + 1}`,
      coachPosition: num(p.coachPosition) || null,
      booking: seat(p.booking),
      current: seat(p.current),
    })),
  };
}

export function toBoard(d) {
  const t = (x = {}) => {
    let delay = typeof x.delay === 'number' ? x.delay : delayMinutes(x.delay);
    const a = stamp(x.actual);
    const s = stamp(x.scheduled);
    if (delay === null && a !== null && s !== null) {
      delay = a - s;
      if (delay < -720) delay += 1440; // past midnight
      if (delay > 720) delay -= 1440;
    }
    return { actual: str(x.actual), scheduled: str(x.scheduled), delay };
  };
  return {
    summary: str(d.summary),
    trains: (d.trains || []).map((x) => ({
      trainNumber: x.trainNo,
      trainName: x.trainName,
      from: { code: str(x.source), name: str(x.sourceName) },
      to: { code: str(x.dest), name: str(x.destName) },
      type: str(x.trainType),
      classes: str(x.classes),
      runDate: str(x.runDate),
      platform: str(x.platform),
      cancelled: Boolean(x.cancelled),
      arrival: t(x.arrival),
      departure: t(x.departure),
    })),
  };
}

export function toAvailability(d) {
  const tr = d.train || {};
  const f = d.fare || {};
  const fare = {
    base: num(f.baseFare),
    reservation: num(f.reservationCharge),
    superfast: num(f.superfastCharge),
    catering: num(f.cateringCharge),
    gst: num(f.serviceTax ?? f.gst),
    dynamic: num(f.dynamicFare),
    total: num(f.totalFare),
  };
  // RailKit does not itemise every charge; show the rest so the list adds up.
  const listed = ['base', 'reservation', 'superfast', 'catering', 'gst', 'dynamic'].reduce((sum, k) => sum + (fare[k] || 0), 0);
  fare.other = fare.total !== null && fare.total - listed > 0 ? Math.round(fare.total - listed) : null;
  return {
    trainNumber: str(tr.trainNo),
    trainName: str(tr.trainName),
    from: { code: str(tr.fromStnCode), name: str(tr.fromStationName) },
    to: { code: str(tr.toStnCode), name: str(tr.toStationName) },
    fare,
    days: (d.availability || []).map((a) => ({
      date: str(a.date),
      text: str(a.availabilityText),
      prediction: str(a.prediction),
    })),
  };
}
