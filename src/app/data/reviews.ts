/**
 * Genuine customer content only. Copy a review word for word, with the reviewer's permission,
 * and use photos the customer has agreed to share. The sections stay hidden while these are empty.
 */
export type GoogleReview = { author: string; rating: 1 | 2 | 3 | 4 | 5; date: string; text: string; url: string };
export type CustomerPhoto = { src: string; alt: string; credit: string };

/** Link to the business profile on Google, shown under the reviews. */
export const googleProfileUrl = "";
export const googleReviews: GoogleReview[] = [];
export const customerPhotos: CustomerPhoto[] = [];
