// API Response Types
export interface ImageFormat {
  name: string;
  hash: string;
  ext: string;
  mime: string;
  path: string | null;
  width: number;
  height: number;
  size: number;
  sizeInBytes: number;
  url: string;
}

export interface GoonImage {
  id: number;
  documentId: string;
  name: string;
  alternativeText: string | null;
  caption: string | null;
  width: number;
  height: number;
  formats: {
    thumbnail?: ImageFormat;
    small?: ImageFormat;
    medium?: ImageFormat;
    large?: ImageFormat;
  };
  hash: string;
  ext: string;
  mime: string;
  size: number;
  url: string;
  previewUrl: string | null;
  provider: string;
  provider_metadata: any;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface Specialty {
  id: number;
  documentId: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface Tool {
  id: number;
  documentId: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface Review {
  id: number;
  documentId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface PreviousWork {
  id: number;
  documentId: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

// API Goon type (from Strapi)
export interface ApiGoon {
  id: number;
  documentId: string;
  name: string;
  rating: number;
  price: number;
  gender: "Male" | "Female" | "Other";
  bodyType: "Slim" | "Athletic" | "Heavy" | "Average";
  socialMediaUrl?: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  image: GoonImage;
  tools: Tool[];
  reviews: Review[];
  previousWorks: PreviousWork[];
  specialty: Specialty;
}

export interface ApiResponse {
  data: ApiGoon[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface ApiSpecialtyResponse {
  data: Specialty[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface ApiToolResponse {
  data: Tool[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// Legacy Goon type (for backwards compatibility with static data)
export interface Goon {
  id: string;
  name: string;
  specialty: string; // e.g., "Heckling", "Trolling"
  rating: number;
  price: number; // Price to hire
  image?: string;
  gender: "Male" | "Female" | "Other";
  bodyType: "Slim" | "Athletic" | "Heavy" | "Average";
  tools: string[]; // IDs of tools equipped
  socialMediaUrl?: string;
  bio: string;
  reviews: LegacyReview[];
  previousWorks: LegacyPreviousWork[];
}

// Legacy types for static data (using string IDs)
export interface LegacySpecialty {
  id: string;
  name: string;
  icon: string;
}

export interface LegacyTool {
  id: string;
  name: string;
  icon: string;
}

export interface LegacyReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface LegacyPreviousWork {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface UserProfile {
  name: string;
  greeting: string;
  location: string;
  image?: string;
}

export const specialties: LegacySpecialty[] = [
  { id: "1", name: "Heckling", icon: "mic" },
  { id: "2", name: "Trolling", icon: "message-circle" },
  { id: "3", name: "Menacing", icon: "eye" },
  { id: "4", name: "Fanatic", icon: "heart" },
];

export const tools: LegacyTool[] = [
  { id: "1", name: "X (Twitter)", icon: "twitter" },
  { id: "2", name: "Poop", icon: "frown" }, // Using frown as a placeholder for poop
  { id: "3", name: "Bling", icon: "dollar-sign" },
  { id: "4", name: "Beret", icon: "disc" }, // Using disc as a placeholder for beret
  { id: "5", name: "Jaba", icon: "coffee" }, // Using coffee as a placeholder
  { id: "6", name: "Mic", icon: "mic" },
];

export const goons: Goon[] = [
  {
    id: "1",
    name: "Laura Mbatha",
    specialty: "Heckling",
    rating: 4.9,
    price: 5000,
    gender: "Female",
    bodyType: "Slim",
    tools: ["6"],
    socialMediaUrl: "https://www.tiktok.com/@laurambatha",
    bio: "Kingwai nasunda kwa ngotha.",
    image:
      "https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/0e1e2ba1213e7a53648e30fc7f8ac26c~tplv-tiktokx-cropcenter:1080:1080.jpeg?dr=14579&refresh_token=d2002c62&x-expires=1767916800&x-signature=W5qll%2F%2FJuoDHb1gqSgZbzhrj7oQ%3D&t=4d5b0474&ps=13740610&shp=a5d48078&shcp=81f88b70&idc=my",
    reviews: [
      {
        id: "1",
        author: "Kevo",
        rating: 5,
        comment: "Alimaliza huyo msee kabisa!",
        date: "2023-10-12",
      },
      {
        id: "2",
        author: "Shiro",
        rating: 4,
        comment: "Kali sana.",
        date: "2023-11-05",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Wedding Crash",
        description:
          "Disrupted a wedding for a client whose ex was getting married.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqwE60QdLq4wn-PFwhBCZJWKS0l9M6LfsTzA&s",
      },
      {
        id: "2",
        title: "Twitter War",
        description: "Handled a twitter beef for a local celebrity.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeqDcYjG9cY6734hQ2Klxtm1hJ2KqRcUDOCw&s",
      },
    ],
  },
  {
    id: "2",
    name: "Nathalie Githinji",
    specialty: "Heckling",
    rating: 4.8,
    price: 4500,
    gender: "Female",
    bodyType: "Slim",
    tools: ["1"],
    socialMediaUrl: "https://www.tiktok.com/@nataliegithinji",
    bio: "Kwenda huko madam, jasho ya kesho unanuka leo.",
    image:
      "https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/f729c8522631efa928a1ee4d5cdc9025~tplv-tiktokx-cropcenter:1080:1080.jpeg?dr=14579&refresh_token=3a3ecc97&x-expires=1767916800&x-signature=g%2FKFk4lhhP4EeyHRFBoX8lNUoaA%3D&t=4d5b0474&ps=13740610&shp=a5d48078&shcp=81f88b70&idc=my",
    reviews: [
      {
        id: "1",
        author: "Brayo",
        rating: 5,
        comment: "She roasted my landlord until he lowered the rent.",
        date: "2023-12-01",
      },
      {
        id: "2",
        author: "Cynthia",
        rating: 4.5,
        comment: "Very professional heckler.",
        date: "2023-12-15",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Landlord Roast",
        description: "Publicly shamed a landlord for poor maintenance.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_c5a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p&s",
      },
    ],
  },
  {
    id: "3",
    name: "Dj Shiti",
    specialty: "Heckling",
    rating: 5.0,
    price: 8000,
    gender: "Male",
    bodyType: "Average",
    tools: ["3"],
    socialMediaUrl: "https://www.tiktok.com/@djshiticomedian",
    bio: "Shetani akulambe uso usiku ukilala.",
    image:
      "https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/36c19be54c85483cd635f2978d1103be~tplv-tiktokx-cropcenter:1080:1080.jpeg?dr=14579&refresh_token=3eb83101&x-expires=1767888000&x-signature=9IbCRjSZAaLn5e0YawWfTnBS3OE%3D&t=4d5b0474&ps=13740610&shp=a5d48078&shcp=81f88b70&idc=my",
    reviews: [
      {
        id: "1",
        author: "Njoro",
        rating: 5,
        comment: "Huyu jamaa ni wazimu! Best money I ever spent.",
        date: "2023-11-20",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Club Appearance",
        description: "Hyped up a dead club in Westlands.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j&s",
      },
    ],
  },
  {
    id: "4",
    name: "Majembe",
    specialty: "Videvu",
    rating: 4.7,
    price: 7000,
    gender: "Male",
    bodyType: "Slim",
    tools: ["3", "4"],
    socialMediaUrl: "https://www.tiktok.com/@majembemajembe7",
    bio: "Utakula majembe nduguu!",
    image:
      "https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/6d0fe37ddae03c66880d31ca1c3749c8~tplv-tiktokx-cropcenter:1080:1080.jpeg?dr=14579&refresh_token=e3a52bbf&x-expires=1767891600&x-signature=Wrw%2BkiySVBrR2c%2FQNlnh2CpvgR4%3D&t=4d5b0474&ps=13740610&shp=a5d48078&shcp=81f88b70&idc=my",
    reviews: [
      {
        id: "1",
        author: "Otis",
        rating: 5,
        comment: "Alitembeza viding' kaa fakin.",
        date: "2023-10-30",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Alfayo Siwo",
        description: "Created a viral skit for a local brand.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1R2S3T4U5V6W7X8Y9Z0a1b2c3d4e5f6g7h&s",
      },
    ],
  },
  {
    id: "5",
    name: "Muyu",
    specialty: "Fanatic",
    rating: 4.6,
    price: 6000,
    gender: "Female",
    bodyType: "Average",
    tools: ["3"],
    socialMediaUrl: "https://www.tiktok.com/@stable.genius.444",
    bio: "Nakuangalianga hivi nashangaa kama uko na akili.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpvac95jsbTQJSgODhFHIzwcywfoqKAv-nQQ&shttps://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqwE60QdLq4wn-PFwhBCZJWKS0l9M6LfsTzA&s",
    reviews: [
      {
        id: "1",
        author: "Zawadi",
        rating: 5,
        comment: "Help.",
        date: "2023-11-10",
      },
    ],
    previousWorks: [],
  },
  {
    id: "6",
    name: "Kartelo",
    specialty: "Fanatic",
    rating: 4.5,
    price: 5500,
    gender: "Male",
    bodyType: "Slim",
    tools: ["3", "1"],
    socialMediaUrl: "https://www.tiktok.com/@officialkartelo",
    bio: "Sikia umbwa.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeqDcYjG9cY6734hQ2Klxtm1hJ2KqRcUDOCw&s",
    reviews: [],
    previousWorks: [
      {
        id: "1",
        title: "Patois Class",
        description:
          "Taught a group of expats how to understand Patois to understand dancehall music.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j&s",
      },
    ],
  },
  {
    id: "7",
    name: "Lenny (Master)",
    specialty: "PhoneXpress",
    rating: 4.5,
    price: 5500,
    gender: "Male",
    bodyType: "Average",
    tools: ["3", "1"],
    socialMediaUrl: "https://www.tiktok.com/@janjezcreations",
    bio: "Usijali nani. Nitakupostia tu.",
    image:
      "https://i.ytimg.com/vi/Ri5tT46xz7Y/oardefault.jpg?sqp=-oaymwEYCJYDENAFSFqQAgHyq4qpAwcIARUAAIhC&rs=AOn4CLD7pXReKQoUqs8CtquDlePb-KZXPQ",
    reviews: [
      {
        id: "1",
        author: "Victim 1",
        rating: 5,
        comment: "I paid him to stop posting me. It worked.",
        date: "2023-11-25",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Noise Complaint",
        description:
          "Kuna hii ngoma ya Wakailo ilikuwa inanikatsia nikamtuma anyamazishe msanii. Very effective.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_c5a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p&s",
      },
    ],
  },
  {
    id: "8",
    name: "Risasi Moja",
    specialty: "Fanatic",
    rating: 4.5,
    price: 5500,
    gender: "Male",
    bodyType: "Average",
    tools: ["3", "1"],
    socialMediaUrl: "https://www.tiktok.com/@janjezcreations",
    bio: "Risasi imabaki moja.",
    image:
      "https://pbs.twimg.com/ext_tw_video_thumb/1305486675246747650/pu/img/3RFA1TSUUOM3trYI.jpg",
    reviews: [
      {
        id: "1",
        author: "General",
        rating: 5,
        comment: "Loyal soldier.",
        date: "2023-10-15",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Rally Security",
        description: "Provided security for a political rally.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1R2S3T4U5V6W7X8Y9Z0a1b2c3d4e5f6g7h&s",
      },
    ],
  },
  {
    id: "9",
    name: "Leonard Omusula",
    specialty: "Heckling",
    rating: 4.5,
    price: 5500,
    gender: "Male",
    bodyType: "Average",
    tools: ["3", "1"],
    socialMediaUrl: "https://www.tiktok.com/@janjezcreations",
    bio: "I have a wanandred bob. Nataka nikunywe 40 shillings; 60 shillings ni fa- fare.",
    image: "https://i.ytimg.com/vi/jm4Lz7fcLTY/maxresdefault.jpg",
    reviews: [
      {
        id: "1",
        author: "Bartender",
        rating: 4,
        comment: "He actually paid the 40 bob.",
        date: "2023-11-01",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Budget Planning",
        description: "Helped a client budget their last 100 bob.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1U2V3W4X5Y6Z7a8b9c0d1e2f3g4h5i6j7k&s",
      },
    ],
  },
  {
    id: "10",
    name: "Mustafa",
    specialty: "PhoneXpress",
    rating: 4.5,
    price: 5500,
    gender: "Male",
    bodyType: "Average",
    tools: ["3", "1"],
    socialMediaUrl: "https://www.instagram.com/@stil_mufasa",
    bio: "Hii mkia yako ni ya macho utat.",
    image:
      "https://scontent.cdninstagram.com/v/t51.82787-15/609554588_17845929174657830_3161095738808074854_n.webp?_nc_cat=106&ig_cache_key=Mzc5OTU1MjE4MjAxNDUwNjU1MA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6InhwaWRzLjEwODB4MTQ0MC5zZHIuQzMifQ%3D%3D&_nc_ohc=WNMyYZZCNrsQ7kNvwEI8Fp2&_nc_oc=AdnqkjSe1BhGoVgyuYPpPCbC0yMgBgyKgGh9eYfxoTVvpOwPAuLWZK1F5WJf4syJ7B4&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent.cdninstagram.com&_nc_gid=X56eZB3R5dQlwsJPOzaOyQ&oh=00_AfrkBFYuK78SzCLtTr4kV_vJijy6a0Oc9PDHpHO6VHd_gA&oe=6963BE67",
    reviews: [
      {
        id: "1",
        author: "Artist",
        rating: 3,
        comment: "Too harsh man.",
        date: "2023-12-10",
      },
    ],
    previousWorks: [
      {
        id: "1",
        title: "Art Critique",
        description: "Critiqued a local art exhibition.",
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j&s",
      },
    ],
  },
];

export const userProfile: UserProfile = {
  name: "Chief Goon",
  greeting: "Wagwan",
  location: "Nairobi, KE",
};
