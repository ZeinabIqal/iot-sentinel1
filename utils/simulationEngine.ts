import { IoTLog } from '../types';

/**
 * Recalculates device metrics based on a global traffic load multiplier.
 * @param data The original dataset
 * @param loadMultiplier Factor to multiply request frequency (e.g., 1.0 to 3.0)
 */
export const runSimulation = (data: IoTLog[], loadMultiplier: number): IoTLog[] => {
  return data.map(device => {
    // 1. Simulate Traffic Spike
    const simulatedFreq = Math.round(device.Request_Frequency * loadMultiplier);
    
    // 2. Adjust Trust Score dynamically
    // If frequency explodes, trust drops.
    let simulatedTrust = device.Trust_Score;
    if (simulatedFreq > 100) {
      simulatedTrust -= 20; // Heavy penalty
    } else if (simulatedFreq > 60) {
      simulatedTrust -= 5;  // Minor penalty
    }
    simulatedTrust = Math.max(0, Math.min(100, simulatedTrust)); // Clamp 0-100

    // 3. Re-evaluate Risk Level
    let newRisk: 'High' | 'Medium' | 'Low' = 'Low';
    
    if (simulatedTrust < 40 || simulatedFreq > 120 || device.Previous_Failures > 5) {
      newRisk = 'High';
    } else if (simulatedTrust < 70 || simulatedFreq > 80) {
      newRisk = 'Medium';
    }

    // 4. Update Access Decision based on new Risk
    let newDecision: 'Granted' | 'Denied' | 'Flagged' = 'Granted';
    if (newRisk === 'High') newDecision = 'Denied';
    else if (newRisk === 'Medium') newDecision = 'Flagged';

    return {
      ...device,
      Request_Frequency: simulatedFreq,
      Trust_Score: simulatedTrust,
      Risk_Level: newRisk,
      Access_Decision: newDecision
    };
  });
};