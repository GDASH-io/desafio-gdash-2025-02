export type EldenBoss = {
  id: string;
  name: string;
  image?: string;
  region?: string;
  location?: string;
  description?: string;
  drops?: string[];
  healthPoints?: string;
};

export type EldenBossApiResponse = {
  success?: boolean;
  count: number;
  total: number;
  data: EldenBoss[];
  totalPages: number;
};