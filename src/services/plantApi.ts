const WEBHOOK_URL = "https://malzer.app.n8n.cloud/webhook/plant-management";

export interface PlantData {
  name: string;
  species?: string;
  common_name?: string;
  room?: string;
  light_condition?: "low" | "medium" | "bright" | "direct";
  wateringFreq?: number;
  fertilizingFreq?: number;
  repottingFreq?: number;
  health_status?: "healthy" | "warning" | "sick";
  notes?: string;
  photo_url?: string;
  description?: string;
  last_watering?: string;
  last_fertilizing?: string;
  last_repotting?: string;
}

async function callWebhook(payload: Record<string, unknown>) {
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `HTTP ${res.status}`);
    }
    
    return res.json().catch(() => ({}));
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error("Impossible de joindre le serveur. Réessayez.");
    }
    throw error;
  }
}

export async function createPlant(userId: string, plantData: PlantData) {
  return callWebhook({ 
    action: "create", 
    userId, 
    plantData 
  });
}

export async function updatePlant(userId: string, plantId: string, plantData: Partial<PlantData>) {
  return callWebhook({ 
    action: "update", 
    userId, 
    plantId, 
    plantData 
  });
}

export async function deletePlant(userId: string, plantId: string) {
  return callWebhook({ 
    action: "delete", 
    userId, 
    plantId 
  });
}

// Helper functions for quick actions
export function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function markWateredToday(userId: string, plantId: string) {
  return updatePlant(userId, plantId, { last_watering: getTodayDate() });
}

export async function markFertilizedToday(userId: string, plantId: string) {
  return updatePlant(userId, plantId, { last_fertilizing: getTodayDate() });
}

export async function markRepottedToday(userId: string, plantId: string) {
  return updatePlant(userId, plantId, { last_repotting: getTodayDate() });
}

// Helper to extract plant ID from webhook response
export function extractPlantId(response: unknown): string | null {
  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>;
    if (obj.id && typeof obj.id === 'string') return obj.id;
    if (obj.plantId && typeof obj.plantId === 'string') return obj.plantId;
    if (Array.isArray(obj.data) && obj.data[0] && typeof obj.data[0] === 'object') {
      const first = obj.data[0] as Record<string, unknown>;
      if (first.id && typeof first.id === 'string') return first.id;
    }
  }
  return null;
}