export type Units = "metric" | "imperial";
export type Status = "idle" | "loading" | "success" | "error";

/** tempC is in the location's units (°F for imperial), as requested from the API. */
export interface Weather {
    tempC: number;
    code: number;
    fetchedAt: number;
}

export interface SavedLocation {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    units: Units;
    weather?: Weather;
    status: Status;
    error?: string;
}
