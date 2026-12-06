export type Tally = {
  totalHides: number;
  spots: readonly { spotId: string; count: number }[];
};
