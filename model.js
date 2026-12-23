// Smart classroom model: pure functions, so they can be tested without a browser.
(function (root) {
  // One application message over a lossy link. Returns packets used, copies delivered, and whether it was lost.
  function send(qos, loss, rnd) {
    const lost = () => rnd() < loss;
    let packets = 0, copies = 0;
    if (qos === 0) {
      packets = 1;
      copies = lost() ? 0 : 1;
      return { packets, copies, lost: copies === 0 };
    }
    // QoS 1 and 2: resend until acknowledged. Receiver removes repeats only for QoS 2.
    for (let i = 0; i < 1000; i++) {
      packets++;
      if (lost()) continue;
      copies++;
      packets++;
      if (!lost()) break;
    }
    if (qos === 2) {
      copies = copies > 0 ? 1 : 0;
      for (let i = 0; i < 1000; i++) {
        packets++;
        if (lost()) continue;
        packets++;
        if (!lost()) break;
      }
    }
    return { packets, copies, lost: copies === 0 };
  }
  // Fan switches on at or above the threshold and off at or below threshold minus gap.
  function fan(on, temp, threshold, gap) {
    if (!on && temp >= threshold) return true;
    if (on && temp <= threshold - gap && temp < threshold) return false;
    return on;
  }
  // Room temperature moves towards a target: warmer without the fan, cooler with it, plus sensor noise.
  function room(temp, on) {
    return temp + ((on ? 26 : 34) - temp) * 0.04;
  }
  const api = { send, fan, room };
  if (typeof module !== 'undefined') module.exports = api; else root.Model = api;
})(typeof window !== 'undefined' ? window : globalThis);
