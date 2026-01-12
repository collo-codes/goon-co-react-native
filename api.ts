import { ApiGoon, ApiResponse } from "./data";

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const API_BEARER_TOKEN = process.env.EXPO_PUBLIC_API_BEARER_TOKEN;

export interface GoonFilters {
  gender?: "Male" | "Female" | "Other";
  bodyType?: "Slim" | "Athletic" | "Heavy" | "Average";
  specialty?: string;
  tools?: string[];
  search?: string;
}

/**
 * Fetches all goons from the Strapi API
 * @returns Promise with array of goons or throws error
 */
export async function fetchGoons(): Promise<ApiGoon[]> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    // Add bearer token if available
    if (API_BEARER_TOKEN) {
      headers["Authorization"] = `Bearer ${API_BEARER_TOKEN}`;
    }

    console.log(API_BASE_URL);
    const response = await fetch(`${API_BASE_URL}/api/goons?populate=*`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: ApiResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching goons:", error);
    throw error;
  }
}

/**
 * Fetches goons from the Strapi API with server-side filtering
 * @param filters - Object containing filter criteria
 * @returns Promise with array of filtered goons or throws error
 */
export async function fetchGoonsWithFilters(
  filters: GoonFilters = {}
): Promise<ApiGoon[]> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    // Add bearer token if available
    if (API_BEARER_TOKEN) {
      headers["Authorization"] = `Bearer ${API_BEARER_TOKEN}`;
    }

    // Build query parameters
    const params = new URLSearchParams();
    params.append("populate", "*");

    // Build Strapi filters
    const strapiFilters: any = {};

    if (filters.gender) {
      strapiFilters.gender = { $eq: filters.gender };
    }

    if (filters.bodyType) {
      strapiFilters.bodyType = { $eq: filters.bodyType };
    }

    if (filters.specialty) {
      strapiFilters.specialty = { name: { $eq: filters.specialty } };
    }

    if (filters.tools && filters.tools.length > 0) {
      strapiFilters.tools = {
        documentId: { $in: filters.tools },
      };
    }

    if (filters.search) {
      strapiFilters.name = { $containsi: filters.search };
    }

    // Add filters to params if any exist
    if (Object.keys(strapiFilters).length > 0) {
      params.append("filters", JSON.stringify(strapiFilters));
    }

    const url = `${API_BASE_URL}/api/goons?${params.toString()}`;
    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: ApiResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching goons with filters:", error);
    throw error;
  }
}

/**
 * Fetches all specialties from the Strapi API
 * @returns Promise with array of specialties or throws error
 */
export async function fetchSpecialties(): Promise<
  import("./data").Specialty[]
> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (API_BEARER_TOKEN) {
      headers["Authorization"] = `Bearer ${API_BEARER_TOKEN}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/specialties`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: import("./data").ApiSpecialtyResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching specialties:", error);
    throw error;
  }
}

/**
 * Fetches all tools from the Strapi API
 * @returns Promise with array of tools or throws error
 */
export async function fetchTools(): Promise<import("./data").Tool[]> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (API_BEARER_TOKEN) {
      headers["Authorization"] = `Bearer ${API_BEARER_TOKEN}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/tools`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: import("./data").ApiToolResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching tools:", error);
    throw error;
  }
}

/**
 * Gets the full URL for an image from Strapi
 * @param url - The relative URL from the API response
 * @returns Full URL to the image
 */
export function getImageUrl(url: string): string {
  if (url.startsWith("http")) {
    return url;
  }
  return `${API_BASE_URL}${url}`;
}
