import { IoTLog } from '../types';

export const generateRemediation = (log: IoTLog) => {
  // Logic to determine the best remediation strategy based on telemetry
  if (log.Request_Frequency > 80) {
    return {
      title: 'DDoS Mitigation Strategy',
      description: `Abnormal request frequency detected (${log.Request_Frequency}/min). Immediate traffic shaping required.`,
      language: 'bash',
      code: `# Block IP at firewall level\niptables -A INPUT -s ${log.Location.replace('Zone-', '192.168.1.')} -j DROP\n\n# Rate limit specific interface\niptables -A INPUT -p tcp --dport 80 -m limit --limit 25/minute --limit-burst 100 -j ACCEPT`
    };
  }
  if (log.Previous_Failures > 5) {
     return {
      title: 'Identity Protection Protocol',
      description: `Repeated authentication failures (${log.Previous_Failures}) detected. Possible brute-force attempt.`,
      language: 'python',
      code: `def enforce_security_policy(device_id):\n    print(f"Initiating lockout for {device_id}")\n    # Revoke current session token\n    auth_provider.revoke_token(device_id)\n    # Trigger admin alert\n    send_alert(f"Brute force pattern: {device_id}")\n    return "LOCKED"`
    };
  }

  // Robust ID parsing: fallback to '01' if no hyphen found or format differs
  const idParts = log.Device_ID.split('-');
  const interfaceSuffix = (idParts.length > 1 && idParts[1]) ? idParts[1].slice(0, 2) : '01';

  return {
    title: 'Zero-Trust Quarantine',
    description: `Trust score critical (${log.Trust_Score}). Device behavior deviates from baseline models.`,
    language: 'bash',
    code: `# Isolate device to VLAN 999 (Quarantine)\nswitchcli configure terminal\ninterface ethernet 1/${interfaceSuffix}\nswitchport access vlan 999\nexit`
  };
}

export const generateReasoning = (log: IoTLog): string => {
  const reasons = [];
  if (log.Trust_Score < 50) reasons.push(`Trust Score (${log.Trust_Score}) below safe threshold`);
  if (log.Request_Frequency > 60) reasons.push(`Volumetric anomaly (${log.Request_Frequency} req/min)`);
  if (log.Previous_Failures > 2) reasons.push(`History of ${log.Previous_Failures} auth failures`);
  
  return `Target ${log.Device_ID} flagged: ${reasons.join(' AND ')}. Recommendation: Remediation.`;
}

export const queryAI = (query: string, data: IoTLog[]): string => {
  const lowerQ = query.toLowerCase();
  
  // Specific device query logic
  const deviceMatch = query.match(/DEV-\d+/i);
  if (deviceMatch) {
    const id = deviceMatch[0].toUpperCase();
    const device = data.find(d => d.Device_ID === id);
    if (device) {
      return `ANALYSIS FOR ${id}:\nStatus: ${device.Risk_Level.toUpperCase()}\nTrust Index: ${device.Trust_Score}\nReasoning: ${generateReasoning(device)}`;
    }
    return `ERR: Device ${id} not found in current telemetry sector.`;
  }

  // General queries
  if (lowerQ.includes('highest') || lowerQ.includes('risk') || lowerQ.includes('worst')) {
    const worst = [...data].sort((a,b) => a.Trust_Score - b.Trust_Score)[0];
    if (worst) return `CRITICAL THREAT: ${worst.Device_ID} exhibits lowest system trust (${worst.Trust_Score}). Location: ${worst.Location}. Immediate investigation advised.`;
  }

  if (lowerQ.includes('why')) {
    return "I analyze behavioral patterns including request frequency, previous failures, and location context to calculate a dynamic Trust Score. Low scores trigger remediation protocols.";
  }

  if (lowerQ.includes('summary') || lowerQ.includes('status')) {
    const high = data.filter(d => d.Risk_Level === 'High').length;
    return `SYSTEM STATUS: ${data.length} endpoints monitored. ${high} active threats detected. Perimeter integrity nominal.`;
  }

  if (lowerQ.includes('hello') || lowerQ.includes('hi')) {
    return "Greetings, Operator. I am your Agentic Security Assistant. Ready to analyze threats.";
  }

  return "INPUT UNRECOGNIZED. Please specify a Device ID (e.g., 'DEV-1024') or ask for a 'status summary'.";
}

// NEW: Policy Optimization Logic
export const generatePolicyRecommendation = (data: IoTLog[]) => {
  const highRiskCount = data.filter(d => d.Risk_Level === 'High').length;
  const ratio = data.length > 0 ? highRiskCount / data.length : 0;

  if (ratio > 0.15) {
    return {
      action: 'TIGHTEN',
      color: 'text-red-400',
      current: { trustThreshold: 40, maxFreq: 120, authFailures: 5 },
      proposed: { trustThreshold: 60, maxFreq: 90, authFailures: 3 },
      reason: `Elevated threat vectors detected (${(ratio*100).toFixed(1)}% High Risk). Recommended hardening of Zero-Trust thresholds to reduce attack surface.`
    };
  } else if (ratio < 0.05 && data.length > 10) {
    return {
      action: 'RELAX',
      color: 'text-green-400',
      current: { trustThreshold: 40, maxFreq: 120, authFailures: 5 },
      proposed: { trustThreshold: 30, maxFreq: 150, authFailures: 8 },
      reason: `System stability high. Opportunity to improve operational throughput by relaxing frequency caps without compromising core integrity.`
    };
  } else {
    return {
      action: 'MAINTAIN',
      color: 'text-cyan-400',
      current: { trustThreshold: 40, maxFreq: 120, authFailures: 5 },
      proposed: { trustThreshold: 40, maxFreq: 120, authFailures: 5 },
      reason: `Risk profile nominal. Current security posture is optimal for operational requirements. No policy adjustments required.`
    };
  }
}

// NEW: Executive Report Generator
export const generateExecutiveSummary = (data: IoTLog[]) => {
  const total = data.length;
  const high = data.filter(d => d.Risk_Level === 'High').length;
  const med = data.filter(d => d.Risk_Level === 'Medium').length;
  const avgTrust = data.reduce((acc, c) => acc + c.Trust_Score, 0) / (total || 1);
  const ratio = total > 0 ? high / total : 0;

  const status = ratio > 0.1 ? "CRITICAL" : ratio > 0.05 ? "DEGRADED" : "STABLE";
  
  // Dynamic Recommendations
  const recs = [];
  if (ratio > 0.1) {
    recs.push("Immediate implementation of stricter Rate Limiting across all Edge zones.");
    recs.push("Force rotation of API tokens for all devices with Trust Score < 50.");
    recs.push("Initiate Level 3 Audit of authentication logs for 'SmartLock' vector.");
  } else {
    recs.push("Maintain current Zero-Trust posture while monitoring outliers.");
    recs.push("Schedule routine penetration testing for 'Gateway' nodes.");
    recs.push("Optimize data retention policies for low-risk telemetry.");
  }

  return {
    date: new Date().toLocaleDateString(),
    status,
    stats: { total, high, med, avgTrust: avgTrust.toFixed(1) },
    summaryText: `The IoT fleet is currently operating in a ${status} state. with ${high} active high-priority threats detected among ${total} monitored endpoints. The aggregate Trust Score stands at ${avgTrust.toFixed(1)}/100. ${ratio > 0.1 ? 'Operational risk is elevated due to volumetric anomalies.' : 'Network integrity remains within acceptable variance limits.'}`,
    recommendations: recs
  };
}