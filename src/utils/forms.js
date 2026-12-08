const numeric = (key, label, value, min, max, unit = "") => ({
  key,
  label,
  value,
  min,
  max,
  unit,
});
const choice = (key, label, value, options) => ({ key, label, value, options });
const yesNo = (key, label) => choice(key, label, "yes", ["yes", "no"]);
export const carSections = [
  {
    title: "Specifications & drivetrain",
    description: "The details that define the drive.",
    fields: [
      numeric("mileage", "Mileage", 18, 15, 25, "km/l"),
      numeric("engine", "Engine capacity", 1000, 800, 1500, "cc"),
      numeric("max_power", "Maximum power", 60, 35, 108, "hp"),
      numeric("torque", "Torque", 100, 60, 250, "Nm"),
      choice("fuel", "Fuel type", "Petrol", ["Petrol", "Diesel", "LPG", "CNG"]),
      choice("transmission", "Transmission", "Automatic", [
        "Automatic",
        "Manual",
      ]),
    ],
  },
  {
    title: "Condition & ownership",
    description: "A little history brings a better perspective.",
    fields: [
      numeric(
        "km_driven_per_year",
        "Distance driven per year",
        8000,
        5500,
        13000,
        "km/year",
      ),
      numeric("car_age", "Car age", 15, 10, 30, "years"),
      choice("owner", "Previous owners", "First Owner", [
        "First Owner",
        "Second Owner",
        "Third Owner",
        "Fourth & Above Owner",
      ]),
    ],
  },
];
export const houseSections = [
  {
    title: "Size & structure",
    description: "Start with the fundamentals of your property.",
    fields: [
      numeric("area", "Living area", 1500, 300, 10000, "sq ft"),
      choice("bedrooms", "Bedrooms", 3, [1, 2, 3, 4, 5, 6, 7]),
      choice("bathrooms", "Bathrooms", 3, [1, 2, 3, 4, 5, 6, 7]),
      choice("stories", "Stories", 3, [0, 1, 2, 3, 4, 5, 6, 7]),
      choice("parking", "Parking spaces", 3, [0, 1, 2, 3, 4, 5, 6, 7]),
    ],
  },
  {
    title: "Amenities & furnishing",
    description: "The features that make a house a home.",
    fields: [
      yesNo("guestroom", "Guest room"),
      yesNo("airconditioning", "Air conditioning"),
      yesNo("hotwaterheating", "Hot water heating"),
      yesNo("basement", "Basement"),
      choice("furnishingstatus", "Furnishing status", "yes", [
        { value: "yes", label: "Furnished" },
        { value: "no", label: "Semi-furnished" },
      ]),
    ],
  },
  {
    title: "Location context",
    description: "Access and preferred-area designation.",
    fields: [
      yesNo("mainroad", "Main road access"),
      yesNo("prefarea", "Preferred area"),
    ],
  },
];
export const defaults = (sections) =>
  Object.fromEntries(
    sections.flatMap((s) => s.fields.map((f) => [f.key, f.value])),
  );
