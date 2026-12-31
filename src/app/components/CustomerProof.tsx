import { customerPhotos, googleProfileUrl, googleReviews } from "../data/reviews";

/** Real reviews and traveller photos, when the business has supplied them. */
export function CustomerProof() {
  if (!googleReviews.length && !customerPhotos.length) return null;
  return (
    <section className="wrap py-12" aria-labelledby="proof-title">
      <h2 id="proof-title" className="mb-6 font-serif text-3xl text-forest">From our travellers</h2>
      {googleReviews.length > 0 && (
        <ul className="grid list-none gap-4 p-0 md:grid-cols-3">
          {googleReviews.map((review) => (
            <li key={review.url + review.author} className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="font-semibold">{review.author} · {review.rating} out of 5</p>
              <p className="text-sm text-gray-600">{review.date}</p>
              <blockquote className="my-3">{review.text}</blockquote>
              <a className="underline" href={review.url} target="_blank" rel="noopener noreferrer">Read on Google</a>
            </li>
          ))}
        </ul>
      )}
      {googleProfileUrl && <a className="mt-4 inline-block underline" href={googleProfileUrl} target="_blank" rel="noopener noreferrer">All reviews on Google</a>}
      {customerPhotos.length > 0 && (
        <ul className="mt-6 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
          {customerPhotos.map((photo) => (
            <li key={photo.src}>
              <figure>
                <img className="aspect-square w-full rounded-xl object-cover" src={photo.src} alt={photo.alt} loading="lazy" />
                <figcaption className="text-sm text-gray-600">{photo.credit}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
