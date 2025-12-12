import { IoTLog } from '../types';

export const parseCSV = (csvText: string): IoTLog[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  // Remove potential carriage returns and split headers
  const headers = lines[0].replace('\r', '').split(',').map(h => h.trim());
  
  const data: IoTLog[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].replace('\r', '');
    if (!line) continue;
    
    const values = line.split(',').map(v => v.trim());
    
    // Safety check for malformed lines
    if (values.length !== headers.length) continue;

    const row: any = {};
    headers.forEach((header, index) => {
      let value: any = values[index];
      
      // Type casting based on known numeric fields
      if (['Trust_Score', 'Request_Frequency', 'Previous_Failures'].includes(header)) {
        value = parseFloat(value);
        if (isNaN(value)) value = 0;
      }
      
      row[header] = value;
    });

    data.push(row as IoTLog);
  }

  return data;
};

// Generate sample data for initial view or testing
export const generateSampleData = (): IoTLog[] => {
  const devices = ['SmartCamera', 'Thermostat', 'SmartLock', 'IndustrialSensor', 'Gateway'];
  const risks: ('High' | 'Medium' | 'Low')[] = ['Low', 'Low', 'Low', 'Medium', 'High'];
  const decisions = {'Low': 'Granted', 'Medium': 'Flagged', 'High': 'Denied'};
  
  return Array.from({ length: 50 }, (_, i) => {
    const risk = risks[Math.floor(Math.random() * risks.length)];
    const trust = risk === 'High' ? Math.random() * 40 : risk === 'Medium' ? 40 + Math.random() * 30 : 70 + Math.random() * 30;
    
    return {
      Timestamp: new Date(Date.now() - (50 - i) * 60000).toISOString(),
      Device_ID: `DEV-${1000 + Math.floor(Math.random() * 9000)}`,
      Device_Type: devices[Math.floor(Math.random() * devices.length)],
      Location: `Zone-${Math.ceil(Math.random() * 5)}`,
      Trust_Score: parseFloat(trust.toFixed(1)),
      Request_Frequency: Math.floor(Math.random() * 100),
      Previous_Failures: risk === 'High' ? Math.floor(Math.random() * 10) : 0,
      Risk_Level: risk,
      Access_Decision: decisions[risk] as any
    };
  });
};