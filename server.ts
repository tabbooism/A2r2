import express from "express";
import { createServer as createViteServer } from "vite";
import net from "net";
import dns from "dns/promises";
import path from "path";

const app = express();
const PORT = 3000;

// Helper to check if a port is open
function checkPort(host: string, port: number, timeout = 1500): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeout);
    
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.connect(port, host);
  });
}

// API Routes
app.get("/api/scan", async (req, res) => {
  const target = req.query.target as string;
  if (!target) {
    return res.status(400).json({ error: "Target required" });
  }

  // Common ports to scan
  const commonPorts = [21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 3306, 8080, 8443];
  const openPorts: number[] = [];

  // Scan ports in parallel
  const portPromises = commonPorts.map(async (port) => {
    const isOpen = await checkPort(target, port);
    if (isOpen) {
      openPorts.push(port);
    }
  });

  // DNS Resolution
  const dnsRecords: Record<string, any> = {};
  let originDomains: string[] = [];

  const dnsPromises = [
    dns.resolve4(target).then(ips => dnsRecords.A = ips).catch(() => {}),
    dns.resolve6(target).then(ips => dnsRecords.AAAA = ips).catch(() => {}),
    dns.resolveMx(target).then(mx => dnsRecords.MX = mx).catch(() => {}),
    dns.resolveTxt(target).then(txt => dnsRecords.TXT = txt).catch(() => {})
  ];

  await Promise.all([...portPromises, ...dnsPromises]);

  // Reverse DNS (Origin Verification)
  try {
    if (net.isIP(target)) {
      originDomains = await dns.reverse(target);
    } else if (dnsRecords.A && dnsRecords.A.length > 0) {
      originDomains = await dns.reverse(dnsRecords.A[0]);
    }
  } catch (e) {
    // Reverse DNS might fail or not exist
  }

  // Calculate Vulnerability Index (Heuristic based on open ports)
  let vulnScore = 15; // Base score
  if (openPorts.includes(21)) vulnScore += 25; // FTP is insecure
  if (openPorts.includes(23)) vulnScore += 30; // Telnet is highly insecure
  if (openPorts.includes(22)) vulnScore += 10; // SSH exposed
  if (openPorts.includes(80) && !openPorts.includes(443)) vulnScore += 20; // HTTP without HTTPS
  if (openPorts.includes(3306)) vulnScore += 15; // Database exposed
  
  // Ensure score is between 0 and 100
  vulnScore = Math.min(100, Math.max(0, vulnScore));

  res.json({
    target,
    openPorts: openPorts.sort((a, b) => a - b),
    dnsRecords,
    originDomains,
    vulnerabilityIndex: vulnScore,
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
