export interface Review {
  id: string;
  date: string;
  user: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
  comment: string;
  rating: number;
}

export interface ReviewData {
  comment: string;
  rating: number;
}

export interface ReviewSendingData extends ReviewData {
  offerId: string;
}
