// Prefer physical network interfaces and skip virtual bridges and tunnels.
export function previewHost(interfaces) {
  const candidates = Object.entries(interfaces)
    .filter(([name]) => /^(en\d+|en[ops]\w+|eth\d+|wl\w+|Wi-Fi|Ethernet)$/.test(name))
    .sort(([a], [b]) => a.localeCompare(b))
  for (const [, addresses] of candidates) {
    for (const { family, internal, address } of addresses) {
      if (internal || family !== 'IPv4') continue
      const [a, b] = address.split('.').map(Number)
      if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return address
    }
  }
}
