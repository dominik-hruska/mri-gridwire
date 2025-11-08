export type CarImageKey =
  | "bmwM2"
  | "porscheGt3Rs"
  | "audiR8"
  | "amgGtBlack";

export interface CarDefinition {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  facts: string[];
  price: string;
  imageKey: CarImageKey;
}

export type CarCard = CarDefinition & { image: string };
