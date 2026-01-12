import { goons, tools as staticTools } from "@/data";

const API_BASE_URL = "http://localhost:1337";
const API_BEARER_TOKEN =
  "f730aed7188c3e86c36335841cd231c89bcc58154b89b1ef5b6975965ab8f1980fcb200e253ff90e655cf53492e928b8e35f7d1b15d2fff9753dbf5986f507da08c46351227ccbd12b9273e6c4d4e0dcc47afe1f63959e1680395ecc249d7debda3121d8324551a88ad1ee5b12032bb11d6bcf9a9ff92e605daf7fd98b04740c";

interface StrapiItem {
  id: number;
  documentId: string;
  name: string;
}

async function fetchCollection(collectionName: string): Promise<StrapiItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/${collectionName}`, {
      headers: {
        Authorization: `Bearer ${API_BEARER_TOKEN}`,
      },
    });
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    return [];
  }
}

export async function seedGoonsToStrapi() {
  console.log("Starting seed process...");

  // 1. Fetch existing specialties and tools from Strapi
  const strapiSpecialties = await fetchCollection("specialties");
  const strapiTools = await fetchCollection("tools");

  console.log(
    `Fetched ${strapiSpecialties.length} specialties and ${strapiTools.length} tools from Strapi.`
  );

  // 2. Iterate through static goons and map data
  for (const goon of goons) {
    console.log(`Processing goon: ${goon.name}`);

    // Map Specialty
    // In static data, specialty is a string name (e.g. "Heckling")
    // We need to find the matching Strapi specialty ID
    const matchingSpecialty = strapiSpecialties.find(
      (s) => s.name === goon.specialty
    );

    // Map Tools
    // In static data, tools is array of IDs (e.g. ["1", "3"])
    // We need to find the tool name from static tools, then find matching Strapi tool ID
    const mappedTools = goon.tools
      .map((toolId) => {
        const staticTool = staticTools.find((t) => t.id === toolId);
        if (!staticTool) return null;
        const matchingStrapiTool = strapiTools.find(
          (t) => t.name === staticTool.name
        );
        return matchingStrapiTool ? matchingStrapiTool.documentId : null;
      })
      .filter((id) => id !== null);

    // Construct payload
    const payload = {
      name: goon.name,
      rating: goon.rating,
      price: goon.price,
      gender: goon.gender,
      bodyType: goon.bodyType,
      bio: goon.bio,
      socialMediaUrl: goon.socialMediaUrl,
      specialty: matchingSpecialty ? matchingSpecialty.documentId : null,
      tools: mappedTools,
      publishedAt: new Date().toISOString(), // Publish immediately
      // reviews: goon.reviews.map((r) => ({
      //   author: r.author,
      //   rating: r.rating,
      //   comment: r.comment,
      //   date: r.date,
      // })),
      // previousWorks: goon.previousWorks.map((pw) => ({
      //   title: pw.title,
      //   description: pw.description,
      // })),
    };

    console.log(`Payload for ${goon.name}:`, JSON.stringify(payload, null, 2));

    // 3. Create Goon in Strapi
    await createGoon(payload);
  }

  console.log("Seed process completed.");
}

async function createGoon(goonData: any) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/goons`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_BEARER_TOKEN}`,
      },
      body: JSON.stringify({ data: goonData }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error(
        `Failed to create goon ${goonData.name}:`,
        JSON.stringify(errorData, null, 2)
      );
      return null;
    }

    const data = await response.json();
    console.log(`Created goon: ${data.data.name}`);
    return data.data;
  } catch (error) {
    console.error("Error creating goon:", error);
  }
}
