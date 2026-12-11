const latitude = String(import.meta.env.VITE_PROPERTY_LATITUDE || "").trim();
const longitude = String(import.meta.env.VITE_PROPERTY_LONGITUDE || "").trim();
const address = String(import.meta.env.VITE_PROPERTY_ADDRESS || "").trim();
const latitudeValue = Number(latitude);
const longitudeValue = Number(longitude);
const hasCoordinates =
  latitude !== "" &&
  longitude !== "" &&
  Number.isFinite(latitudeValue) &&
  Number.isFinite(longitudeValue) &&
  latitudeValue >= -90 &&
  latitudeValue <= 90 &&
  longitudeValue >= -180 &&
  longitudeValue <= 180;

export const PROPERTY = {
  name: "Shri Pada Rajyam Homestays",
  address,
  locationLabel: "Pithapuram, Andhra Pradesh, India",
  mapsUrl: hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${latitudeValue},${longitudeValue}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        address
          ? `Shri Pada Rajyam Homestays, ${address}`
          : "Shri Pada Rajyam Homestays, Pithapuram, Andhra Pradesh, India"
      )}`,
  phone: String(import.meta.env.VITE_CONTACT_PHONE || "").replace(/\D/g, ""),
  phoneLabel: "Call for room enquiries",
};

export const WHATSAPP_NUMBER = String(
  import.meta.env.VITE_WHATSAPP_NUMBER || ""
).replace(/\D/g, "");

export const rooms = [
  {
    id: "single-stay",
    number: "01",
    name: "Single Stay",
    category: "Single Stay",
    label: "PRIVATE COMFORT",
    tone: "mint",
    icon: "snowflake",
    capacity: "1–2 guests",
    short:
      "Private accommodation for individuals or couples, with AC and Non-AC options.",
    options: ["AC", "Non-AC"],
    image: "/images/singlestay.webp",
    alt: "Bedroom for a single stay",
    message:
      "Hello Shri Pada Rajyam Homestays, I would like to enquire about Single Stay for 1–2 guests. Please share AC and Non-AC prices and availability.",
  },
  {
    id: "group-stay",
    number: "02",
    name: "Group Stay",
    category: "Group Stay",
    label: "STAY TOGETHER",
    tone: "citron",
    icon: "users",
    capacity: "4–5 guests",
    short:
      "A group accommodation option for families and friends, with AC and Non-AC options.",
    options: ["AC", "Non-AC"],
    image: "/images/groupstay.webp",
    alt: "Shared accommodation for a small group",
    message:
      "Hello Shri Pada Rajyam Homestays, I would like to enquire about Group Stay for 4–5 guests. Please share AC and Non-AC prices and availability.",
  },
  {
    id: "large-group-stay",
    number: "03",
    name: "Large Group Stay",
    category: "Large Group Stay",
    label: "LARGE GROUP ACCOMMODATION",
    tone: "mint",
    icon: "users",
    capacity: "Up to 30 guests",
    short:
      "Accommodation for larger groups, with room arrangements based on group size and availability.",
    options: [],
    image: "/images/largegroupstay.webp",
    alt: "Accommodation for a large group",
    message:
      "Hello Shri Pada Rajyam Homestays, I would like to enquire about Large Group Stay for up to 30 guests. Please share the available arrangements, prices and availability.",
  },
].map((room) => ({
  ...room,
}));

export const reviews = [];